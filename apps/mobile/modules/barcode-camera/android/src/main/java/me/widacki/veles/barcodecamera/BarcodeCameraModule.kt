package me.widacki.veles.barcodecamera

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** JavaScript side: `src/calories/BarcodeCamera.tsx`. */
class BarcodeCameraModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("VelesBarcodeCamera")

    View(BarcodeCameraView::class) {
      Events("onRead")

      Prop("reading") { view: BarcodeCameraView, reading: Boolean -> view.reading = reading }
      Prop("torch") { view: BarcodeCameraView, torch: Boolean -> view.setTorch(torch) }

      OnViewDestroys { view: BarcodeCameraView -> view.release() }
    }
  }
}
