package expo.modules.hariousage

import android.app.AppOpsManager
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Process
import android.provider.Settings
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class HariOSUsageModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("HariOSUsage")

    Function("hasPermission") {
      hasUsageAccess(appContext.reactContext!!)
    }

    AsyncFunction("openSettings") { promise: Promise ->
      try {
        val context = appContext.reactContext!!
        val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK
        context.startActivity(intent)
        promise.resolve(null)
      } catch (e: Exception) {
        promise.reject(CodedException("SETTINGS_ERROR", e.message ?: "Unable to open settings", e))
      }
    }

    AsyncFunction("getUsageTotals") { startMs: Double, endMs: Double, promise: Promise ->
      try {
        val context = appContext.reactContext!!
        if (!hasUsageAccess(context)) {
          promise.resolve(emptyList<Map<String, Any>>())
          return@AsyncFunction
        }

        val usm = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val interval =
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            UsageStatsManager.INTERVAL_BEST
          } else {
            UsageStatsManager.INTERVAL_DAILY
          }

        val stats =
          usm.queryUsageStats(
            interval,
            startMs.toLong(),
            endMs.toLong()
          ) ?: emptyList()

        val pm = context.packageManager
        val merged = LinkedHashMap<String, android.app.usage.UsageStats>()

        for (stat in stats) {
          val existing = merged[stat.packageName]
          if (existing == null || stat.totalTimeInForeground > existing.totalTimeInForeground) {
            merged[stat.packageName] = stat
          }
        }

        val out = merged.values.map { stat ->
          val label =
            try {
              val appInfo = pm.getApplicationInfo(stat.packageName, 0)
              pm.getApplicationLabel(appInfo).toString()
            } catch (_: PackageManager.NameNotFoundException) {
              stat.packageName
            }

          mapOf(
            "packageName" to stat.packageName,
            "label" to label,
            "totalForegroundMs" to stat.totalTimeInForeground,
            "lastTimeUsed" to stat.lastTimeUsed
          )
        }

        promise.resolve(out)
      } catch (e: Exception) {
        promise.reject(CodedException("USAGE_QUERY_ERROR", e.message ?: "Usage query failed", e))
      }
    }
  }

  private fun hasUsageAccess(context: Context): Boolean {
    val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
    val mode =
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        appOps.unsafeCheckOpNoThrow(
          AppOpsManager.OPSTR_GET_USAGE_STATS,
          Process.myUid(),
          context.packageName
        )
      } else {
        @Suppress("DEPRECATION")
        appOps.checkOpNoThrow(
          AppOpsManager.OPSTR_GET_USAGE_STATS,
          Process.myUid(),
          context.packageName
        )
      }
    return mode == AppOpsManager.MODE_ALLOWED
  }
}
