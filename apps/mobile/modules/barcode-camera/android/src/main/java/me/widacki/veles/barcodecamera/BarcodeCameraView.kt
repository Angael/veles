package me.widacki.veles.barcodecamera

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Matrix
import android.os.SystemClock
import android.util.Log
import android.util.Size
import android.view.ViewGroup.LayoutParams
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.ImageProxy
import androidx.camera.core.resolutionselector.ResolutionSelector
import androidx.camera.core.resolutionselector.ResolutionStrategy
import androidx.camera.mlkit.vision.MlKitAnalyzer
import androidx.camera.view.CameraController
import androidx.camera.view.LifecycleCameraController
import androidx.camera.view.PreviewView
import androidx.lifecycle.LifecycleOwner
import com.google.mlkit.vision.barcode.BarcodeScannerOptions
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import java.util.concurrent.Executors

/**
 * Camera picture that reads food barcodes. `expo-camera` analysed full-size photos and restarted the
 * camera after each read, so the picture froze; here the camera runs until the view goes away.
 */
@SuppressLint("ViewConstructor")
class BarcodeCameraView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  // The camera adds its picture later; React Native alone would leave it at size 0.
  override val shouldUseAndroidLayout = true

  private val onRead by EventDispatcher<Map<String, Any?>>()
  private val executor = Executors.newSingleThreadExecutor()
  private val scanner = BarcodeScanning.getClient(
    BarcodeScannerOptions.Builder().setBarcodeFormats(FORMATS.keys.first(), *FORMATS.keys.drop(1).toIntArray()).build(),
  )
  private val preview = PreviewView(context).apply {
    // A TextureView keeps the rounded corners and moves together with a bottom sheet.
    implementationMode = PreviewView.ImplementationMode.COMPATIBLE
    scaleType = PreviewView.ScaleType.FILL_CENTER
    layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
  }
  private val controller = LifecycleCameraController(context)

  /** Off: the picture stays live, but the phone does no work on it. */
  @Volatile
  var reading = true

  private var wasEmpty = true
  private var lastRead = 0L

  init {
    addView(preview)
    controller.setEnabledUseCases(CameraController.IMAGE_ANALYSIS)
    controller.isPinchToZoomEnabled = true
    controller.imageAnalysisBackpressureStrategy = ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST
    controller.imageAnalysisResolutionSelector = ResolutionSelector.Builder()
      .setResolutionStrategy(
        ResolutionStrategy(ANALYSIS_SIZE, ResolutionStrategy.FALLBACK_RULE_CLOSEST_HIGHER_THEN_LOWER),
      )
      .build()
    val analyzer = MlKitAnalyzer(
      listOf(scanner),
      ImageAnalysis.COORDINATE_SYSTEM_VIEW_REFERENCED,
      executor,
    ) { result -> report(result.getValue(scanner).orEmpty()) }
    // Each method is passed on by hand: Kotlin's `by` skips methods that Java gives a default body.
    controller.setImageAnalysisAnalyzer(executor, object : ImageAnalysis.Analyzer {
      override fun analyze(image: ImageProxy) = if (reading) analyzer.analyze(image) else image.close()
      override fun getDefaultTargetResolution() = analyzer.defaultTargetResolution
      override fun getTargetCoordinateSystem() = analyzer.targetCoordinateSystem
      override fun updateTransform(matrix: Matrix?) = analyzer.updateTransform(matrix)
    })
    preview.controller = controller
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    val owner = appContext.currentActivity as? LifecycleOwner ?: return
    try {
      controller.bindToLifecycle(owner)
    } catch (error: IllegalStateException) {
      Log.w("VelesBarcodeCamera", "The camera could not start", error)
    }
  }

  override fun onDetachedFromWindow() {
    controller.unbind()
    super.onDetachedFromWindow()
  }

  fun setTorch(on: Boolean) {
    controller.enableTorch(on)
  }

  fun release() {
    controller.clearImageAnalysisAnalyzer()
    controller.unbind()
    scanner.close()
    executor.shutdown()
  }

  /** Sends the barcode nearest to the middle, at most 15 times a second, and once when it is gone. */
  private fun report(barcodes: List<Barcode>) {
    if (!reading) return
    val centerX = preview.width / 2
    val centerY = preview.height / 2
    val barcode = barcodes
      .filter { it.rawValue != null }
      .minByOrNull { code ->
        val box = code.boundingBox ?: return@minByOrNull Int.MAX_VALUE
        val x = box.centerX() - centerX
        val y = box.centerY() - centerY
        x * x + y * y
      }
    if (barcode == null) {
      if (!wasEmpty) onRead(mapOf("data" to null))
      wasEmpty = true
      return
    }
    val now = SystemClock.uptimeMillis()
    if (now - lastRead < MIN_INTERVAL_MS) return
    lastRead = now
    wasEmpty = false
    val density = resources.displayMetrics.density
    onRead(
      mapOf(
        "corners" to barcode.cornerPoints.orEmpty().map { mapOf("x" to it.x / density, "y" to it.y / density) },
        "data" to barcode.rawValue,
        "format" to FORMATS[barcode.format],
      ),
    )
  }

  private companion object {
    /** Large enough for a small barcode at arm's length, and still fast to read. */
    val ANALYSIS_SIZE = Size(1600, 1200)
    const val MIN_INTERVAL_MS = 66L

    /** Names of the browser's `BarcodeDetector`, which `getFoodBarcode` knows. */
    val FORMATS = mapOf(
      Barcode.FORMAT_EAN_13 to "ean_13",
      Barcode.FORMAT_EAN_8 to "ean_8",
      Barcode.FORMAT_UPC_A to "upc_a",
      Barcode.FORMAT_UPC_E to "upc_e",
      Barcode.FORMAT_ITF to "itf",
      Barcode.FORMAT_CODE_128 to "code_128",
      Barcode.FORMAT_DATA_MATRIX to "data_matrix",
      Barcode.FORMAT_QR_CODE to "qr_code",
    )
  }
}
