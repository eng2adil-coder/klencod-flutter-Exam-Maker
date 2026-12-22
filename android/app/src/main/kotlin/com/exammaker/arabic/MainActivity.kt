package com.exammaker.arabic

import android.app.Activity
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.pdf.PdfDocument
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.print.PrintAttributes
import android.print.PrintManager
import android.provider.MediaStore
import android.util.Base64
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.core.content.FileProvider
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import java.io.File
import org.json.JSONObject
import java.io.FileOutputStream
import java.util.concurrent.atomic.AtomicBoolean

class MainActivity : FlutterActivity() {
    private val channelName = "com.exammaker.arabic/native"
    private val reqPickImage = 4101
    private val reqPickText = 4102
    private var pendingResult: MethodChannel.Result? = null
    private var printWebView: WebView? = null
    private var pdfWebView: WebView? = null
    private val mainHandler = Handler(Looper.getMainLooper())

    override fun onCreate(savedInstanceState: Bundle?) {
        try {
            WebView.enableSlowWholeDocumentDraw()
        } catch (_: Throwable) {}
        super.onCreate(savedInstanceState)
    }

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
                    "savePdf" -> {
                        val html = call.argument<String>("html") ?: ""
                        val filename = call.argument<String>("filename") ?: "ExamPaper_A4.pdf"
                        savePdfContent(html, filename, result)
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

    private fun savePdfContent(html: String, filename: String, result: MethodChannel.Result) {
        runOnUiThread {
            val completed = AtomicBoolean(false)
            val handledFinish = AtomicBoolean(false)
            val rawName = filename.replace(Regex("[\\\\/:*?\"<>|]"), "_").ifBlank { "ExamPaper_A4.pdf" }
            val safeName = if (rawName.lowercase().endsWith(".pdf")) rawName else "$rawName.pdf"

            val resetCss = """
                <style id="pdfExportReset">
                  html, body { background:#ffffff !important; margin:0 !important; padding:0 !important; width:210mm !important; height:auto !important; overflow:visible !important; }
                  .pages-stack { display:block !important; gap:0 !important; padding:0 !important; margin:0 !important; width:210mm !important; }
                  .a4-paper { box-shadow:none !important; margin:0 !important; width:210mm !important; height:297mm !important; overflow:hidden !important; page-break-after:auto !important; break-after:auto !important; }
                </style>
            """.trimIndent()
            val preparedHtml = if (html.contains("</head>", ignoreCase = true)) {
                html.replace(Regex("</head>", RegexOption.IGNORE_CASE), "$resetCss</head>")
            } else {
                "$resetCss$html"
            }

            val root = findViewById<ViewGroup>(android.R.id.content)
            val scaleFactor = resources.displayMetrics.density.coerceIn(1.5f, 2.0f)
            val viewW = Math.round(794f * scaleFactor).coerceAtLeast(794)
            val initialH = Math.round(1123f * scaleFactor).coerceAtLeast(1123)

            val webView = WebView(this).apply {
                settings.javaScriptEnabled = true
                settings.allowFileAccess = true
                settings.useWideViewPort = false
                settings.loadWithOverviewMode = false
                settings.textZoom = 100
                setBackgroundColor(Color.WHITE)
                setLayerType(View.LAYER_TYPE_SOFTWARE, null)
                alpha = 0f
                translationX = -10000f
                isClickable = false
                isFocusable = false
            }
            pdfWebView = webView
            root.addView(webView, FrameLayout.LayoutParams(viewW, initialH))

            fun cleanup() {
                try { root.removeView(webView) } catch (_: Throwable) {}
                try { webView.destroy() } catch (_: Throwable) {}
                if (pdfWebView === webView) pdfWebView = null
            }

            fun fail(msg: String) {
                if (completed.compareAndSet(false, true)) {
                    cleanup()
                    result.error("PDF_ERR", msg, null)
                }
            }

            fun renderPdfFromView() {
                if (completed.get()) return
                val jsMeasure = """
                    (function(){
                      var papers = Array.prototype.slice.call(document.querySelectorAll('.a4-paper')).map(function(el){
                        var r = el.getBoundingClientRect();
                        return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
                      });
                      return {
                        vw: window.innerWidth || 794,
                        totalH: Math.max(document.documentElement.scrollHeight || 0, document.body.scrollHeight || 0),
                        pages: papers
                      };
                    })();
                """.trimIndent()

                webView.evaluateJavascript(jsMeasure) { rawJson ->
                    if (completed.get()) return@evaluateJavascript
                    try {
                        val obj = if (!rawJson.isNullOrBlank() && rawJson != "null") JSONObject(rawJson) else JSONObject()
                        val vw = obj.optDouble("vw", 794.0).toFloat().coerceAtLeast(1f)
                        val pxPerCss = viewW.toFloat() / vw
                        val totalCssH = obj.optDouble("totalH", 1123.0).toFloat().coerceAtLeast(1123f)
                        val fullH = Math.ceil((totalCssH * pxPerCss).toDouble()).toInt().coerceAtLeast(initialH)

                        webView.layoutParams = FrameLayout.LayoutParams(viewW, fullH)
                        val wSpec = View.MeasureSpec.makeMeasureSpec(viewW, View.MeasureSpec.EXACTLY)
                        val hSpec = View.MeasureSpec.makeMeasureSpec(fullH, View.MeasureSpec.EXACTLY)
                        webView.measure(wSpec, hSpec)
                        webView.layout(0, 0, viewW, fullH)

                        mainHandler.postDelayed({
                            if (completed.get()) return@postDelayed
                            val pdfDoc = PdfDocument()
                            try {
                                val pagesArr = obj.optJSONArray("pages")
                                if (pagesArr != null && pagesArr.length() > 0) {
                                    for (i in 0 until pagesArr.length()) {
                                        val p = pagesArr.getJSONObject(i)
                                        val rx = p.optDouble("x", 0.0).toFloat() * pxPerCss
                                        val ry = p.optDouble("y", 0.0).toFloat() * pxPerCss
                                        val rw = (p.optDouble("w", vw.toDouble()).toFloat() * pxPerCss).coerceAtLeast(1f)
                                        val rh = (p.optDouble("h", 1123.0).toFloat() * pxPerCss).coerceAtLeast(1f)

                                        val pageInfo = PdfDocument.PageInfo.Builder(595, 842, i + 1).create()
                                        val page = pdfDoc.startPage(pageInfo)
                                        val canvas = page.canvas
                                        canvas.drawColor(Color.WHITE)
                                        canvas.save()
                                        canvas.clipRect(0f, 0f, 595f, 842f)
                                        canvas.scale(595f / rw, 842f / rh)
                                        canvas.translate(-rx, -ry)
                                        webView.draw(canvas)
                                        canvas.restore()
                                        pdfDoc.finishPage(page)
                                    }
                                } else {
                                    val a4H = Math.round(viewW * 297f / 210f).coerceAtLeast(1)
                                    val count = Math.max(1, Math.ceil(fullH.toDouble() / a4H).toInt())
                                    for (i in 0 until count) {
                                        val pageInfo = PdfDocument.PageInfo.Builder(595, 842, i + 1).create()
                                        val page = pdfDoc.startPage(pageInfo)
                                        val canvas = page.canvas
                                        canvas.drawColor(Color.WHITE)
                                        canvas.save()
                                        canvas.clipRect(0f, 0f, 595f, 842f)
                                        canvas.scale(595f / viewW.toFloat(), 842f / a4H.toFloat())
                                        canvas.translate(0f, -(i * a4H).toFloat())
                                        webView.draw(canvas)
                                        canvas.restore()
                                        pdfDoc.finishPage(page)
                                    }
                                }

                                val savedLocation = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                                    val values = ContentValues().apply {
                                        put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                                        put(MediaStore.Downloads.MIME_TYPE, "application/pdf")
                                        put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/ExamMaker")
                                    }
                                    val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                                        ?: throw IllegalStateException("تعذر إنشاء ملف PDF في مجلد التنزيلات")
                                    contentResolver.openOutputStream(uri)?.use { out ->
                                        pdfDoc.writeTo(out)
                                    } ?: throw IllegalStateException("تعذر فتح مسار الحفظ")
                                    "Downloads/ExamMaker/$safeName"
                                } else {
                                    val dir = File(
                                        Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                                        "ExamMaker"
                                    )
                                    if (!dir.exists()) dir.mkdirs()
                                    val outFile = File(dir, safeName)
                                    FileOutputStream(outFile).use { out -> pdfDoc.writeTo(out) }
                                    outFile.absolutePath
                                }

                                if (completed.compareAndSet(false, true)) {
                                    result.success(savedLocation)
                                }
                            } catch (e: Exception) {
                                fail(e.message ?: "خطأ أثناء كتابة PDF")
                            } finally {
                                try { pdfDoc.close() } catch (_: Throwable) {}
                                cleanup()
                            }
                        }, 300)
                    } catch (e: Exception) {
                        fail(e.message ?: "خطأ أثناء قياس الصفحات")
                    }
                }
            }

            fun startReadyWait() {
                if (completed.get() || !handledFinish.compareAndSet(false, true)) return
                val waitFontsAndImages = """
                    (function(){
                      var imgs = Array.prototype.slice.call(document.images || []);
                      var imgDone = Promise.all(imgs.map(function(img){
                        if (img.complete) return Promise.resolve();
                        return new Promise(function(res){ img.onload = res; img.onerror = res; });
                      }));
                      var fontDone = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
                      var timer = new Promise(function(res){ setTimeout(res, 1500); });
                      window.__pdfAssetsReady = false;
                      Promise.race([Promise.all([imgDone, fontDone]), timer]).then(function(){ window.__pdfAssetsReady = true; });
                      return 'ok';
                    })();
                """.trimIndent()
                webView.evaluateJavascript(waitFontsAndImages, null)

                var attempts = 0
                fun poll() {
                    if (completed.get()) return
                    attempts++
                    webView.evaluateJavascript("window.__pdfAssetsReady === true") { ready ->
                        if (ready == "true" || attempts >= 10) {
                            renderPdfFromView()
                        } else {
                            mainHandler.postDelayed({ poll() }, 200)
                        }
                    }
                }
                mainHandler.postDelayed({ poll() }, 200)
            }

            webView.webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?) = false
                override fun onPageFinished(view: WebView?, url: String?) {
                    startReadyWait()
                }
            }

            mainHandler.postDelayed({ startReadyWait() }, 6000)
            webView.loadDataWithBaseURL(
                "file:///android_asset/flutter_assets/assets/web/",
                preparedHtml,
                "text/html",
                "UTF-8",
                null
            )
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
