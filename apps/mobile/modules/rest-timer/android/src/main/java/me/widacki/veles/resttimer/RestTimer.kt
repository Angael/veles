package me.widacki.veles.resttimer

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import androidx.core.app.NotificationChannelCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.core.content.edit
import org.json.JSONObject

/** One rest. It is saved, because Android can stop the app while the rest continues. */
data class Rest(
  val endsAt: Long,
  /** Whole length in milliseconds, for the progress bar. */
  val total: Long,
  /** Text from the app, already in the user's language. */
  val title: String,
  val doneTitle: String,
  val body: String,
  val skip: String,
  val channel: String,
  val doneChannel: String,
  /** `veles://` link that opens the workout. */
  val url: String,
)

/**
 * Rest countdown outside the app: a live notification with buttons, and an exact alarm that rings and
 * vibrates at the end, also with the screen locked.
 */
object RestTimer {
  const val ACTION_ADJUST = "me.widacki.veles.REST_ADJUST"
  const val ACTION_DONE = "me.widacki.veles.REST_DONE"
  const val ACTION_SKIP = "me.widacki.veles.REST_SKIP"
  const val EXTRA_SECONDS = "seconds"

  private const val COUNTDOWN_ID = 7101
  private const val DONE_ID = 7102
  private const val COUNTDOWN_CHANNEL = "rest-countdown"
  private const val DONE_CHANNEL = "rest-done"
  private const val DONE_VISIBLE_MS = 60_000L
  private val PATTERN = longArrayOf(0, 180, 80, 180)

  /** Tells the open app about a change made with a notification button. */
  var onChange: (() -> Unit)? = null

  /** The app is open: a vibration is enough, the workout screen shows the rest. */
  var onScreen = false

  fun start(context: Context, rest: Rest) {
    val now = System.currentTimeMillis()
    val wasOver = (load(context)?.endsAt ?: 0) <= now
    save(context, rest)
    if (rest.endsAt <= now) {
      // "-15" went past the end. Android would delay an alarm in the past by about 5 seconds.
      alarms(context).cancel(broadcast(context, ACTION_DONE))
      if (!wasOver) finish(context)
      return
    }
    NotificationManagerCompat.from(context).cancel(DONE_ID)
    setAlarm(context, rest.endsAt)
    showCountdown(context, rest)
  }

  fun stop(context: Context) {
    save(context, null)
    alarms(context).cancel(broadcast(context, ACTION_DONE))
    val notifications = NotificationManagerCompat.from(context)
    notifications.cancel(COUNTDOWN_ID)
    notifications.cancel(DONE_ID)
  }

  fun adjust(context: Context, seconds: Int) {
    val rest = load(context) ?: return
    val change = seconds * 1000L
    start(context, rest.copy(endsAt = rest.endsAt + change, total = maxOf(1000L, rest.total + change)))
  }

  /** The rest is over. The saved rest stays, so the app can show how late the next set is. */
  fun finish(context: Context) {
    val rest = load(context) ?: return
    // "+15" can move the end after this alarm was already on its way.
    if (rest.endsAt - System.currentTimeMillis() > 1000) return
    NotificationManagerCompat.from(context).cancel(COUNTDOWN_ID)
    if (onScreen) {
      context.getSystemService(Vibrator::class.java)
        ?.vibrate(VibrationEffect.createWaveform(PATTERN, -1))
      return
    }
    val notification = base(context, rest, DONE_CHANNEL)
      .setContentTitle(rest.doneTitle)
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      .setPriority(NotificationCompat.PRIORITY_HIGH)
      .setDefaults(NotificationCompat.DEFAULT_SOUND)
      .setVibrate(PATTERN)
      .setAutoCancel(true)
      .setTimeoutAfter(DONE_VISIBLE_MS)
      .build()
    post(context, DONE_ID, notification)
  }

  fun load(context: Context): Rest? {
    val json = prefs(context).getString("rest", null)?.let(::JSONObject) ?: return null
    return Rest(
      endsAt = json.getLong("endsAt"),
      total = json.getLong("total"),
      title = json.getString("title"),
      doneTitle = json.getString("doneTitle"),
      body = json.getString("body"),
      skip = json.getString("skip"),
      channel = json.getString("channel"),
      doneChannel = json.getString("doneChannel"),
      url = json.getString("url"),
    )
  }

  private fun save(context: Context, rest: Rest?) {
    prefs(context).edit(commit = true) {
      if (rest == null) {
        remove("rest")
        return@edit
      }
      val json = JSONObject()
        .put("endsAt", rest.endsAt)
        .put("total", rest.total)
        .put("title", rest.title)
        .put("doneTitle", rest.doneTitle)
        .put("body", rest.body)
        .put("skip", rest.skip)
        .put("channel", rest.channel)
        .put("doneChannel", rest.doneChannel)
        .put("url", rest.url)
      putString("rest", json.toString())
    }
  }

  private fun showCountdown(context: Context, rest: Rest) {
    val left = rest.endsAt - System.currentTimeMillis()
    if (left <= 0) return
    val notification = base(context, rest, COUNTDOWN_CHANNEL)
      .setContentTitle(rest.title)
      .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
      .setOngoing(true)
      .setSilent(true)
      .setOnlyAlertOnce(true)
      // Android counts down by itself, so nothing has to run in the background.
      .setWhen(rest.endsAt)
      .setShowWhen(true)
      .setUsesChronometer(true)
      .setChronometerCountDown(true)
      // Android 16 shows it as a live update: on the lock screen and next to the clock.
      .setRequestPromotedOngoing(true)
      .setTimeoutAfter(left + 2000)
      .addAction(0, "−15 s", broadcast(context, ACTION_ADJUST, -15))
      .addAction(0, "+15 s", broadcast(context, ACTION_ADJUST, 15))
      .addAction(0, rest.skip, broadcast(context, ACTION_SKIP))
      .build()
    post(context, COUNTDOWN_ID, notification)
  }

  private fun base(context: Context, rest: Rest, channel: String): NotificationCompat.Builder {
    createChannels(context, rest)
    val open = Intent(Intent.ACTION_VIEW, Uri.parse(rest.url)).setPackage(context.packageName)
    return NotificationCompat.Builder(context, channel)
      .setSmallIcon(R.drawable.veles_rest)
      .setColor(Color.rgb(125, 211, 252))
      .setContentText(rest.body)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setContentIntent(PendingIntent.getActivity(context, 0, open, FLAGS))
  }

  private fun createChannels(context: Context, rest: Rest) {
    NotificationManagerCompat.from(context).createNotificationChannelsCompat(
      listOf(
        NotificationChannelCompat
          .Builder(COUNTDOWN_CHANNEL, NotificationManagerCompat.IMPORTANCE_DEFAULT)
          .setName(rest.channel)
          .setSound(null, null)
          .setVibrationEnabled(false)
          .build(),
        NotificationChannelCompat
          .Builder(DONE_CHANNEL, NotificationManagerCompat.IMPORTANCE_HIGH)
          .setName(rest.doneChannel)
          .setVibrationEnabled(true)
          .setVibrationPattern(PATTERN)
          .build(),
      ),
    )
  }

  @SuppressLint("MissingPermission")
  private fun post(context: Context, id: Int, notification: android.app.Notification) {
    if (canNotify(context)) NotificationManagerCompat.from(context).notify(id, notification)
  }

  fun canNotify(context: Context) =
    NotificationManagerCompat.from(context).areNotificationsEnabled() &&
      (Build.VERSION.SDK_INT < 33 ||
        ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) ==
        PackageManager.PERMISSION_GRANTED)

  private fun setAlarm(context: Context, at: Long) {
    val alarms = alarms(context)
    val intent = broadcast(context, ACTION_DONE)
    if (Build.VERSION.SDK_INT < 31 || alarms.canScheduleExactAlarms()) {
      alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, intent)
    } else {
      alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, intent)
    }
  }

  private fun broadcast(context: Context, action: String, seconds: Int = 0): PendingIntent {
    val intent = Intent(context, RestReceiver::class.java)
      .setAction(action)
      .putExtra(EXTRA_SECONDS, seconds)
      .addFlags(Intent.FLAG_RECEIVER_FOREGROUND)
    // The number keeps "-15" and "+15" apart.
    return PendingIntent.getBroadcast(context, seconds, intent, FLAGS)
  }

  private const val FLAGS = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE

  private fun alarms(context: Context) = context.getSystemService(AlarmManager::class.java)

  private fun prefs(context: Context) =
    context.getSharedPreferences("veles-rest", Context.MODE_PRIVATE)
}
