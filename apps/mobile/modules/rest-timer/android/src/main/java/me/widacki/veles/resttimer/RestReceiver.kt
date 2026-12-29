package me.widacki.veles.resttimer

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Notification buttons and the alarm at the end of a rest. Works when the app is closed. */
class RestReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    when (intent.action) {
      RestTimer.ACTION_ADJUST ->
        RestTimer.adjust(context, intent.getIntExtra(RestTimer.EXTRA_SECONDS, 0))
      RestTimer.ACTION_DONE -> RestTimer.finish(context)
      RestTimer.ACTION_SKIP -> RestTimer.stop(context)
    }
    RestTimer.onChange?.invoke()
  }
}
