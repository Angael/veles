package me.widacki.veles.resttimer

import android.content.Context
import android.os.Build
import expo.modules.interfaces.permissions.Permissions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

class RestOptions : Record {
  @Field val endsAt: Double = 0.0
  @Field val total: Double = 0.0
  @Field val title: String = ""
  @Field val doneTitle: String = ""
  @Field val body: String = ""
  @Field val skip: String = ""
  @Field val channel: String = ""
  @Field val doneChannel: String = ""
  @Field val url: String = ""
}

/** JavaScript side: `src/workouts/rest/restTimer.ts`. */
class RestTimerModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("VelesRestTimer")
    Events("onChange")

    OnCreate {
      RestTimer.onChange = { sendEvent("onChange") }
    }
    OnDestroy {
      RestTimer.onChange = null
      RestTimer.onScreen = false
    }
    OnActivityEntersForeground { RestTimer.onScreen = true }
    OnActivityEntersBackground { RestTimer.onScreen = false }

    Function("setOnScreen") { onScreen: Boolean -> RestTimer.onScreen = onScreen }

    Function("start") { options: RestOptions ->
      RestTimer.start(
        context,
        Rest(
          endsAt = options.endsAt.toLong(),
          total = options.total.toLong(),
          title = options.title,
          doneTitle = options.doneTitle,
          body = options.body,
          skip = options.skip,
          channel = options.channel,
          doneChannel = options.doneChannel,
          url = options.url,
        ),
      )
    }

    Function("stop") { RestTimer.stop(context) }

    /** Null when no rest runs, e.g. after "Skip" in the notification. */
    Function("get") {
      RestTimer.load(context)?.let {
        mapOf("endsAt" to it.endsAt.toDouble(), "total" to it.total.toDouble())
      }
    }

    Function("canNotify") { RestTimer.canNotify(context) }

    AsyncFunction("askToNotify") { promise: Promise ->
      if (Build.VERSION.SDK_INT < 33) {
        promise.resolve(null)
        return@AsyncFunction
      }
      Permissions.askForPermissionsWithPermissionsManager(
        appContext.permissions,
        promise,
        android.Manifest.permission.POST_NOTIFICATIONS,
      )
    }
  }
}
