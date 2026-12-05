package com.exammaker.arabic

import android.app.Activity
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.print.PrintAttributes
import android.print.PrintManager
import android.provider.MediaStore
import android.util.Base64
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.core.content.FileProvider
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import java.io.File
import java.io.FileOutputStream

class MainActivity : FlutterActivity() {
    private val channelName = "com.exammaker.arabic/native"
    private val reqPickImage = 4101
    private val reqPickText = 4102
    private var pendingResult: MethodChannel.Result? = null
    private var printWebView: WebView? = null

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, channelName)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "printHtml" -> {
                        val html = call.argument<String>("html") ?: ""
                        val title = call.argument<String>("title") ?: "ExamPaper_A4"
                        printHtmlContent(html, title, result)
                    }
                    "exportFile" -> {
                        val filename = call.argument<String>("filename") ?: "exam.html"
                        val content = call.argument<String>("content") ?: ""
                        val mimeType = call.argument<String>("mimeType") ?: "text/html"
                        val share = call.argument<Boolean>("share") ?: false
                        exportFileContent(filename, content, mimeType, share, result)
                    }
                    "pickImage" -> {
                        pendingResult = result
                        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                            addCategory(Intent.CATEGORY_OPENABLE)
                            type = "image/*"
                        }
                        startActivityForResult(intent, reqPickImage)
                    }
                    "pickTextFile" -> {
                        pendingResult = result
                        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                            addCategory(Intent.CATEGORY_OPENABLE)
                            type = "*/*"
                            putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("application/json", "text/plain"))
                        }
                        startActivityForResult(intent, reqPickText)
                    }
                    else -> result.notImplemented()
                }
            }
    }

    private fun printHtmlContent(html: String, title: String, result: MethodChannel.Result) {
        runOnUiThread {
            try {
                val webView = WebView(this)
                webView.settings.javaScriptEnabled = false
                webView.settings.allowFileAccess = true
                webView.webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?) = false
                    override fun onPageFinished(view: WebView?, url: String?) {
                        val printManager = getSystemService(Context.PRINT_SERVICE) as PrintManager
                        val adapter = webView.createPrintDocumentAdapter(title)
                        val attrs = PrintAttributes.Builder()
                            .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                            .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                            .build()
                        printManager.print(title, adapter, attrs)
                        printWebView = null
                    }
                }
                printWebView = webView
                webView.loadDataWithBaseURL(
                    "file:///android_asset/flutter_assets/assets/web/",
                    html,
                    "text/html",
                    "UTF-8",
                    null
                )
                result.success(true)
            } catch (e: Exception) {
                result.error("PRINT_ERR", e.message, null)
            }
        }
    }

    private fun exportFileContent(
        filename: String,
        content: String,
        mimeType: String,
        share: Boolean,
        result: MethodChannel.Result
    ) {
        try {
            val safeName = filename.replace(Regex("[\\\\/:*?\"<>|]"), "_")
            if (share) {
                val outFile = File(cacheDir, safeName)
                FileOutputStream(outFile).use { it.write(content.toByteArray(Charsets.UTF_8)) }
                val uri: Uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", outFile)
                val shareIntent = Intent(Intent.ACTION_SEND).apply {
                    type = mimeType
                    putExtra(Intent.EXTRA_STREAM, uri)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                startActivity(Intent.createChooser(shareIntent, "مشاركة ورقة الامتحان"))
                result.success(outFile.absolutePath)
                return
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                    put(MediaStore.Downloads.MIME_TYPE, mimeType)
                    put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/ExamMaker")
                }
                val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                    ?: throw IllegalStateException("تعذر إنشاء الملف في مجلد التنزيلات")
                contentResolver.openOutputStream(uri)?.use {
                    it.write(content.toByteArray(Charsets.UTF_8))
                }
                result.success("Downloads/ExamMaker/$safeName")
            } else {
                val dir = File(
                    Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                    "ExamMaker"
                )
                if (!dir.exists()) dir.mkdirs()
                val outFile = File(dir, safeName)
                FileOutputStream(outFile).use { it.write(content.toByteArray(Charsets.UTF_8)) }
                result.success(outFile.absolutePath)
            }
        } catch (e: Exception) {
            result.error("EXPORT_ERR", e.message, null)
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        val res = pendingResult ?: return
        pendingResult = null
        if (resultCode != Activity.RESULT_OK || data?.data == null) {
            res.success(null)
            return
        }
        val uri = data.data!!
        try {
            when (requestCode) {
                reqPickImage -> {
                    val mime = contentResolver.getType(uri) ?: "image/png"
                    val bytes = contentResolver.openInputStream(uri)?.use { it.readBytes() }
                    if (bytes != null) {
                        val b64 = Base64.encodeToString(bytes, Base64.NO_WRAP)
                        res.success("data:$mime;base64,$b64")
                    } else {
                        res.success(null)
                    }
                }
                reqPickText -> {
                    val text = contentResolver.openInputStream(uri)?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }
                    res.success(text)
                }
            }
        } catch (e: Exception) {
            res.error("PICK_ERR", e.message, null)
        }
    }
}
