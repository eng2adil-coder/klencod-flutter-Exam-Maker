package com.exammaker.arabic

import android.app.Activity
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.print.PrintAttributes
import android.print.PrintManager
import android.provider.MediaStore
import android.util.Base64
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.core.content.FileProvider
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.atomic.AtomicBoolean

class MainActivity : FlutterActivity() {
    private val channelName = "com.exammaker.arabic/native"
    private val reqPickImage = 4101
    private val reqPickFile = 4102

    private var pendingResult: MethodChannel.Result? = null
    private var printWebView: WebView? = null

    private class PrintFontBridge(private val onReady: () -> Unit) {
        @JavascriptInterface
        fun onFontsReady() {
            Handler(Looper.getMainLooper()).post { onReady() }
        }
    }

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, channelName)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "printHtml" -> {
                        val html = call.argument<String>("html") ?: ""
                        val title = call.argument<String>("title") ?: "ExamPaper_A4"
                        printHtmlDocument(html, title, result)
                    }
                    "exportFile" -> {
                        val filename = call.argument<String>("filename") ?: "exam.html"
                        val content = call.argument<String>("content") ?: ""
                        val mimeType = call.argument<String>("mimeType") ?: "text/html"
                        val share = call.argument<Boolean>("share") ?: false
                        val savedInfo = saveAndMaybeShareFile(filename, content, mimeType, share)
                        result.success(savedInfo)
                    }
                    "pickImage" -> {
                        pendingResult?.success(null)
                        pendingResult = result
                        launchFilePicker("image/*", "اختر صورة", reqPickImage, result)
                    }
                    "pickTextFile" -> {
                        pendingResult?.success(null)
                        pendingResult = result
                        launchFilePicker("*/*", "اختر ملف النسخة الاحتياطية", reqPickFile, result)
                    }
                    else -> result.notImplemented()
                }
            }
    }

    private fun launchFilePicker(mimeType: String, chooserTitle: String, requestCode: Int, result: MethodChannel.Result) {
        try {
            val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                type = mimeType
                addCategory(Intent.CATEGORY_OPENABLE)
            }
            startActivityForResult(Intent.createChooser(intent, chooserTitle), requestCode)
        } catch (_: Exception) {
            try {
                val fallback = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    type = mimeType
                    addCategory(Intent.CATEGORY_OPENABLE)
                }
                startActivityForResult(fallback, requestCode)
            } catch (_: Exception) {
                pendingResult = null
                result.success(null)
            }
        }
    }

    @Suppress("DEPRECATION")
    private fun printHtmlDocument(rawHtml: String, title: String, channelResult: MethodChannel.Result) {
        val replied = AtomicBoolean(false)
        fun replySuccess() {
            if (replied.compareAndSet(false, true)) {
                channelResult.success(true)
            }
        }
        fun replyError(code: String, msg: String?) {
            if (replied.compareAndSet(false, true)) {
                channelResult.error(code, msg, null)
            }
        }

        runOnUiThread {
            try {
                (printWebView?.parent as? ViewGroup)?.removeView(printWebView)
                printWebView?.destroy()
                printWebView = null

                val rootView = findViewById<ViewGroup>(android.R.id.content)
                val webView = WebView(this).apply {
                    alpha = 0.01f
                    translationX = -10000f
                    isFocusable = false
                    isFocusableInTouchMode = false
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    settings.allowFileAccess = true
                    settings.allowContentAccess = true
                    try {
                        settings.allowFileAccessFromFileURLs = true
                        settings.allowUniversalAccessFromFileURLs = true
                    } catch (_: Exception) {
                    }
                    settings.useWideViewPort = true
                    settings.loadWithOverviewMode = true
                    settings.loadsImagesAutomatically = true
                    settings.blockNetworkLoads = false
                    settings.cacheMode = WebSettings.LOAD_CACHE_ELSE_NETWORK
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                        settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
                    }
                }

                rootView.addView(webView, 0, FrameLayout.LayoutParams(794, 1123))
                printWebView = webView

                val triggered = AtomicBoolean(false)
                val launchPrintJob = {
                    val destroyed = Build.VERSION.SDK_INT >= Build.VERSION_CODES.JELLY_BEAN_MR1 && isDestroyed
                    if (!isFinishing && !destroyed && triggered.compareAndSet(false, true)) {
                        try {
                            val printManager = getSystemService(Context.PRINT_SERVICE) as? PrintManager
                            if (printManager == null) {
                                replyError("PRINT_UNAVAILABLE", "خدمة الطباعة غير متوفرة على هذا الجهاز")
                            } else {
                                val jobName = title.ifBlank { "ExamPaper_A4" }
                                val printAdapter = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                                    webView.createPrintDocumentAdapter(jobName)
                                } else {
                                    webView.createPrintDocumentAdapter()
                                }
                                val attributes = PrintAttributes.Builder()
                                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                                    .setResolution(PrintAttributes.Resolution("pdf", "pdf", 300, 300))
                                    .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                    .build()
                                printManager.print(jobName, printAdapter, attributes)
                                replySuccess()
                            }
                        } catch (e: Exception) {
                            replyError("PRINT_ERR", e.message)
                        }
                    }
                }

                webView.addJavascriptInterface(PrintFontBridge { launchPrintJob() }, "PrintBridge")

                webView.webViewClient = object : WebViewClient() {
                    override fun onPageFinished(view: WebView, url: String) {
                        val waitForFontsJs = """
                            (function() {
                              var fired = false;
                              function done() {
                                if (fired) return;
                                fired = true;
                                var raf = window.requestAnimationFrame || function(fn) { setTimeout(fn, 16); };
                                raf(function() {
                                  raf(function() {
                                    setTimeout(function() {
                                      if (window.PrintBridge) window.PrintBridge.onFontsReady();
                                    }, 180);
                                  });
                                });
                              }
                              setTimeout(done, 2400);
                              try {
                                if (document.fonts && document.fonts.load && typeof Promise !== 'undefined') {
                                  var loads = [
                                    document.fonts.load('400 16px "Cairo Offline"'),
                                    document.fonts.load('700 16px "Cairo Offline"'),
                                    document.fonts.load('400 16px "Amiri Offline"'),
                                    document.fonts.load('700 16px "Amiri Offline"'),
                                    document.fonts.load('400 16px "Tajawal Offline"'),
                                    document.fonts.load('700 16px "Tajawal Offline"')
                                  ].map(function(p) { return p && p.catch ? p.catch(function() {}) : p; });
                                  Promise.all(loads).then(function() {
                                    return document.fonts.ready;
                                  }).then(done, done);
                                } else {
                                  setTimeout(done, 400);
                                }
                              } catch (e) {
                                done();
                              }
                            })();
                        """.trimIndent()
                        try {
                            view.evaluateJavascript(waitForFontsJs, null)
                        } catch (_: Exception) {
                            launchPrintJob()
                        }
                    }
                }

                Handler(Looper.getMainLooper()).postDelayed({ launchPrintJob() }, 4200)

                webView.loadDataWithBaseURL(
                    "file:///android_asset/flutter_assets/assets/web/",
                    rawHtml,
                    "text/html",
                    "UTF-8",
                    null
                )
            } catch (e: Exception) {
                replyError("WEBVIEW_PRINT_ERR", e.message)
            }
        }
    }

    private fun saveAndMaybeShareFile(
        filename: String,
        content: String,
        mimeType: String,
        share: Boolean
    ): String {
        val safeName = filename.replace(Regex("""[^\w.\-؀-ۿ]+"""), "_")
        val bytes = content.toByteArray(Charsets.UTF_8)

        val exportDir = File(cacheDir, "exports")
        if (!exportDir.exists()) exportDir.mkdirs()
        val cacheFile = File(exportDir, safeName)
        FileOutputStream(cacheFile).use { it.write(bytes) }

        var savedLocation = "Downloads/$safeName"
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                    put(MediaStore.Downloads.MIME_TYPE, mimeType)
                    put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                }
                val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                if (uri != null) {
                    contentResolver.openOutputStream(uri)?.use { it.write(bytes) }
                }
            } else {
                var written = false
                try {
                    @Suppress("DEPRECATION")
                    val dlDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
                    if (!dlDir.exists()) dlDir.mkdirs()
                    val outFile = File(dlDir, safeName)
                    FileOutputStream(outFile).use { it.write(bytes) }
                    savedLocation = outFile.absolutePath
                    written = true
                } catch (_: Exception) {
                    written = false
                }
                if (!written) {
                    val appDlDir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS) ?: exportDir
                    if (!appDlDir.exists()) appDlDir.mkdirs()
                    val outFile = File(appDlDir, safeName)
                    FileOutputStream(outFile).use { it.write(bytes) }
                    savedLocation = outFile.absolutePath
                }
            }
        } catch (_: Exception) {
            savedLocation = cacheFile.absolutePath
        }

        if (share) {
            try {
                val uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", cacheFile)
                val sendIntent = Intent(Intent.ACTION_SEND).apply {
                    type = mimeType
                    putExtra(Intent.EXTRA_STREAM, uri)
                    putExtra(Intent.EXTRA_SUBJECT, safeName)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                startActivity(Intent.createChooser(sendIntent, "مشاركة ورقة الامتحان"))
            } catch (_: Exception) {
            }
        }

        return savedLocation
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == reqPickImage) {
            val res = pendingResult
            pendingResult = null
            if (resultCode == Activity.RESULT_OK && data?.data != null) {
                res?.success(encodeUriToImageDataUrl(data.data!!))
            } else {
                res?.success(null)
            }
        } else if (requestCode == reqPickFile) {
            val res = pendingResult
            pendingResult = null
            if (resultCode == Activity.RESULT_OK && data?.data != null) {
                res?.success(readUriAsText(data.data!!))
            } else {
                res?.success(null)
            }
        }
    }

    private fun encodeUriToImageDataUrl(uri: Uri): String? {
        return try {
            val boundsOpts = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            contentResolver.openInputStream(uri)?.use {
                BitmapFactory.decodeStream(it, null, boundsOpts)
            }
            val maxDim = 1200
            var sampleSize = 1
            while (boundsOpts.outWidth / sampleSize > maxDim || boundsOpts.outHeight / sampleSize > maxDim) {
                sampleSize *= 2
            }
            val decodeOpts = BitmapFactory.Options().apply { inSampleSize = sampleSize }
            val bitmap = contentResolver.openInputStream(uri)?.use {
                BitmapFactory.decodeStream(it, null, decodeOpts)
            } ?: return null

            val baos = ByteArrayOutputStream()
            val hasAlpha = bitmap.hasAlpha()
            val mime = if (hasAlpha) {
                bitmap.compress(Bitmap.CompressFormat.PNG, 100, baos)
                "image/png"
            } else {
                bitmap.compress(Bitmap.CompressFormat.JPEG, 86, baos)
                "image/jpeg"
            }
            bitmap.recycle()
            val b64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP)
            "data:$mime;base64,$b64"
        } catch (_: Exception) {
            null
        }
    }

    private fun readUriAsText(uri: Uri): String? {
        return try {
            contentResolver.openInputStream(uri)?.bufferedReader(Charsets.UTF_8)?.use {
                it.readText()
            }
        } catch (_: Exception) {
            null
        }
    }

    override fun onDestroy() {
        (printWebView?.parent as? ViewGroup)?.removeView(printWebView)
        printWebView?.destroy()
        printWebView = null
        super.onDestroy()
    }
}
