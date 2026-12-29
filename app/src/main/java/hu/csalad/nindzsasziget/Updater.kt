package hu.csalad.nindzsasziget

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import android.widget.Toast
import androidx.core.content.FileProvider
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import kotlin.concurrent.thread

/** A GitHub-kiadásokból frissít. A repónak nyilvánosnak kell lennie. */
class Updater(private val activity: Activity) {

    private class Info(val code: Int, val name: String, val sha256: String, val notes: String)

    @Volatile
    private var busy = false

    /** Az induláskori keresés csak akkor szól, ha van új verzió. */
    fun check(manual: Boolean) {
        if (BuildConfig.GITHUB_REPO.isEmpty()) return
        run(manual) {
            val info = fetch()
            ui {
                if (info.code > BuildConfig.VERSION_CODE) offer(info)
                else if (manual) toast("Ez a legfrissebb verzió.")
            }
        }
    }

    private fun offer(info: Info) {
        AlertDialog.Builder(activity)
            .setTitle("Új verzió: ${info.name}")
            .setMessage(info.notes)
            .setPositiveButton("Frissítés") { _, _ -> download(info) }
            .setNegativeButton("Később", null)
            .show()
    }

    private fun download(info: Info) {
        toast("Letöltés…")
        run(true) {
            val directory = File(activity.cacheDir, "updates").apply { mkdirs() }
            val apk = File(directory, "nindzsasziget-${info.name}.apk")
            if (!apk.exists() || sha256(apk) != info.sha256) {
                directory.listFiles()?.forEach { it.delete() }
                val connection = open("$RELEASES_URL/download/v${info.name}/nindzsasziget.apk")
                try {
                    connection.inputStream.use { input -> apk.outputStream().use { input.copyTo(it) } }
                } finally {
                    connection.disconnect()
                }
                if (sha256(apk) != info.sha256) {
                    apk.delete()
                    throw IOException("A letöltött fájl sérült, próbáld újra.")
                }
            }
            ui { install(apk) }
        }
    }

    private fun install(apk: File) {
        if (!activity.packageManager.canRequestPackageInstalls()) {
            toast("Engedélyezd a telepítést, majd keress újra frissítést.")
            activity.startActivity(
                Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:${activity.packageName}")
                )
            )
            return
        }
        val uri = FileProvider.getUriForFile(activity, "${activity.packageName}.files", apk)
        activity.startActivity(
            Intent(Intent.ACTION_VIEW)
                .setDataAndType(uri, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        )
    }

    private fun fetch(): Info {
        val connection = open("$RELEASES_URL/latest/download/update.txt")
        val text = try {
            connection.inputStream.bufferedReader().use { it.readText() }.replace("\r\n", "\n")
        } finally {
            connection.disconnect()
        }
        val values = text.substringBefore("\n\n").lines().associate {
            it.substringBefore('=').trim() to it.substringAfter('=', "").trim()
        }
        val code = values["versionCode"]?.toIntOrNull()
        val name = values["versionName"]?.takeIf { Regex("""\d+\.\d+\.\d+""").matches(it) }
        val hash = values["sha256"]?.lowercase()?.takeIf { Regex("[0-9a-f]{64}").matches(it) }
        if (code == null || name == null || hash == null) throw IOException("Hibás a frissítés leírója.")
        return Info(code, name, hash, text.substringAfter("\n\n", "").trim())
    }

    private fun open(url: String): HttpURLConnection {
        val connection = URL(url).openConnection() as HttpURLConnection
        connection.connectTimeout = 15_000
        connection.readTimeout = 30_000
        connection.useCaches = false
        if (connection.responseCode != HttpURLConnection.HTTP_OK) {
            connection.disconnect()
            throw IOException("Nem érhető el a frissítés.")
        }
        return connection
    }

    private fun sha256(file: File): String {
        val digest = MessageDigest.getInstance("SHA-256")
        file.inputStream().use { input ->
            val buffer = ByteArray(64 * 1024)
            while (true) {
                val count = input.read(buffer)
                if (count < 0) break
                digest.update(buffer, 0, count)
            }
        }
        return digest.digest().joinToString("") { "%02x".format(it) }
    }

    private fun run(showErrors: Boolean, block: () -> Unit) {
        if (busy) return
        busy = true
        thread {
            try {
                block()
            } catch (e: Exception) {
                if (showErrors) ui { toast(if (e is IOException && e.message != null) "Nem sikerült: ${e.message}" else "Nem sikerült a frissítés.") }
            } finally {
                busy = false
            }
        }
    }

    private fun ui(block: () -> Unit) = activity.runOnUiThread {
        if (!activity.isFinishing && !activity.isDestroyed) block()
    }

    private fun toast(text: String) = Toast.makeText(activity, text, Toast.LENGTH_LONG).show()

    private companion object {
        const val RELEASES_URL = "https://github.com/${BuildConfig.GITHUB_REPO}/releases"
    }
}
