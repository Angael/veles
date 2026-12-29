package me.widacki.veles.appinstaller

import android.app.ActivityManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.IntentSender
import android.content.pm.PackageInstaller
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import androidx.core.content.ContextCompat
import androidx.core.content.IntentCompat
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import kotlin.concurrent.thread

private const val HIDDEN_DELAY_MS = 3000L

/**
 * Installs a downloaded APK over this app. Android checks the signing key, so only an APK from the
 * same author works. Android closes the app when the new version is in place.
 */
class AppInstallerModule : Module() {
  private val context: Context
    get() = requireNotNull(appContext.reactContext).applicationContext

  override fun definition() = ModuleDefinition {
    Name("VelesAppInstaller")

    /** The "Install unknown apps" switch for this app. */
    Function("isAllowed") { context.packageManager.canRequestPackageInstalls() }

    Function("openSettings") {
      val intent = Intent(
        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
        Uri.parse("package:${context.packageName}"),
      )
      appContext.throwingActivity.startActivity(intent)
    }

    AsyncFunction("install") { uri: String, promise: Promise ->
      install(File(requireNotNull(Uri.parse(uri).path)), false, promise)
    }

    /**
     * Installs without any question, or fails. React Native reports "background" also while a system
     * dialog or a link covers the app for a moment, so this waits and looks whether the app is gone.
     */
    AsyncFunction("installWhenHidden") { uri: String, promise: Promise ->
      Handler(Looper.getMainLooper()).postDelayed({
        if (isVisible()) {
          promise.reject(CodedException("ERR_APP_VISIBLE", "The app is on the screen", null))
        } else {
          thread {
            try {
              install(File(requireNotNull(Uri.parse(uri).path)), true, promise)
            } catch (error: Exception) {
              promise.reject(CodedException("ERR_INSTALL_FAILED", error.message, error))
            }
          }
        }
      }, HIDDEN_DELAY_MS)
    }
  }

  private fun isVisible(): Boolean {
    val state = ActivityManager.RunningAppProcessInfo()
    ActivityManager.getMyMemoryState(state)
    return state.importance <= ActivityManager.RunningAppProcessInfo.IMPORTANCE_VISIBLE
  }

  private fun install(apk: File, quiet: Boolean, promise: Promise) {
    val installer = context.packageManager.packageInstaller
    // A failed attempt leaves its copy of the APK behind.
    installer.mySessions.forEach { runCatching { installer.abandonSession(it.sessionId) } }

    val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
    params.setAppPackageName(context.packageName)
    params.setSize(apk.length())
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
    }

    val id = installer.createSession(params)
    installer.openSession(id).use { session ->
      session.openWrite("veles.apk", 0, apk.length()).use { output ->
        apk.inputStream().use { it.copyTo(output, 1 shl 16) }
        session.fsync(output)
      }
      session.commit(resultSender(id, quiet, promise))
    }
  }

  private fun resultSender(id: Int, quiet: Boolean, promise: Promise): IntentSender {
    val action = "${context.packageName}.INSTALL_RESULT.$id"
    val receiver = object : BroadcastReceiver() {
      override fun onReceive(receiverContext: Context, result: Intent) {
        val status = result.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION && !quiet) {
          IntentCompat.getParcelableExtra(result, Intent.EXTRA_INTENT, Intent::class.java)
            ?.let { context.startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
          return
        }
        context.unregisterReceiver(this)
        if (status == PackageInstaller.STATUS_SUCCESS) {
          promise.resolve(null)
          return
        }
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
          runCatching { context.packageManager.packageInstaller.abandonSession(id) }
        }
        val message = result.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)
        val code = when (status) {
          PackageInstaller.STATUS_FAILURE_ABORTED -> "ERR_INSTALL_CANCELLED"
          PackageInstaller.STATUS_PENDING_USER_ACTION -> "ERR_INSTALL_NEEDS_USER"
          else -> "ERR_INSTALL_FAILED"
        }
        promise.reject(CodedException(code, message ?: "Install status $status", null))
      }
    }
    ContextCompat.registerReceiver(
      context,
      receiver,
      IntentFilter(action),
      ContextCompat.RECEIVER_NOT_EXPORTED,
    )
    // The system adds the result to the intent, so it must be mutable.
    val mutable = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) PendingIntent.FLAG_MUTABLE else 0
    val intent = Intent(action).setPackage(context.packageName)
    return PendingIntent.getBroadcast(context, id, intent, mutable or PendingIntent.FLAG_UPDATE_CURRENT)
      .intentSender
  }
}
