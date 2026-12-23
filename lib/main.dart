import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Color(0xFF1E3A8A),
      statusBarIconBrightness: Brightness.light,
      systemNavigationBarColor: Color(0xFFFFFFFF),
      systemNavigationBarIconBrightness: Brightness.dark,
    ),
  );
  runApp(const ExamMakerApp());
}

class ExamMakerApp extends StatelessWidget {
  const ExamMakerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'صانع الأسئلة الامتحانية',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF2563EB)),
        useMaterial3: true,
      ),
      home: const ExamWebViewPage(),
    );
  }
}

class ExamWebViewPage extends StatefulWidget {
  const ExamWebViewPage({super.key});

  @override
  State<ExamWebViewPage> createState() => _ExamWebViewPageState();
}

class _ExamWebViewPageState extends State<ExamWebViewPage> {
  static const MethodChannel _nativeChannel =
      MethodChannel('com.exammaker.arabic/native');

  late final WebViewController _controller;
  bool _isLoading = true;
  bool _loadFailed = false;
  DateTime? _lastBackPress;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0xFFF4F6FB))
      ..addJavaScriptChannel(
        'FlutterBridge',
        onMessageReceived: (JavaScriptMessage message) {
          _handleBridgeMessage(message.message);
        },
      )
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageStarted: (String url) {
            if (mounted && _loadFailed) {
              setState(() {
                _loadFailed = false;
              });
            }
          },
          onPageFinished: (String url) async {
            await _injectNativeHelpers();
            if (mounted) {
              setState(() {
                _isLoading = false;
                _loadFailed = false;
              });
            }
          },
          onWebResourceError: (WebResourceError error) {
            if (error.isForMainFrame == true && mounted) {
              setState(() {
                _isLoading = false;
                _loadFailed = true;
              });
            }
          },
        ),
      );
    _loadApp();
  }

  Future<void> _loadApp() async {
    try {
      try {
        await _controller.clearCache();
      } catch (_) {}
      await _controller.loadFlutterAsset('assets/web/index.html');
    } catch (_) {
      if (mounted) {
        setState(() {
          _isLoading = false;
          _loadFailed = true;
        });
      }
    }
  }

  Future<void> _injectNativeHelpers() async {
    const js = r'''
      (function() {
        window.__isNativeFlutter = true;
        if (window.__flutterBridgeInjected) return;
        window.__flutterBridgeInjected = true;

        window.nativePrintHtml = function(html, title) {
          if (window.FlutterBridge) {
            FlutterBridge.postMessage(JSON.stringify({
              type: 'print',
              html: html,
              title: title || 'ExamPaper_A4'
            }));
          }
        };

        window.nativeSavePdf = function(html, filename) {
          if (window.FlutterBridge) {
            FlutterBridge.postMessage(JSON.stringify({
              type: 'savePdf',
              html: html,
              filename: filename || 'ExamPaper_A4.pdf'
            }));
          }
        };

        window.nativeExportFile = function(filename, content, mimeType, share) {
          if (window.FlutterBridge) {
            FlutterBridge.postMessage(JSON.stringify({
              type: 'export',
              filename: filename || 'exam.html',
              content: content || '',
              mimeType: mimeType || 'text/html',
              share: !!share
            }));
          }
        };

        window.nativePickImage = function(cb) {
          window.__pendingImageCallback = cb;
          if (window.FlutterBridge) {
            FlutterBridge.postMessage(JSON.stringify({ type: 'pickImage' }));
          }
        };

        window.__onNativeImagePicked = function(dataUrl) {
          if (typeof window.__pendingImageCallback === 'function') {
            var fn = window.__pendingImageCallback;
            window.__pendingImageCallback = null;
            if (dataUrl) fn(dataUrl);
          }
        };

        window.nativePickTextFile = function(cb) {
          window.__pendingFileCallback = cb;
          if (window.FlutterBridge) {
            FlutterBridge.postMessage(JSON.stringify({ type: 'pickTextFile' }));
          }
        };

        window.__onNativeFilePicked = function(text) {
          if (typeof window.__pendingFileCallback === 'function') {
            var fn = window.__pendingFileCallback;
            window.__pendingFileCallback = null;
            if (text) fn(text);
          }
        };
      })();
    ''';
    try {
      await _controller.runJavaScript(js);
    } catch (_) {}
  }

  Future<void> _handleBridgeMessage(String raw) async {
    try {
      final data = jsonDecode(raw) as Map<String, dynamic>;
      final type = data['type'] as String? ?? '';

      if (type == 'print') {
        final html = data['html'] as String? ?? '';
        final title = data['title'] as String? ?? 'ExamPaper_A4';
        await _nativeChannel.invokeMethod('printHtml', {
          'html': html,
          'title': title,
        });
      } else if (type == 'savePdf') {
        final html = data['html'] as String? ?? '';
        final filename = data['filename'] as String? ?? 'ExamPaper_A4.pdf';
        final savedPath = await _nativeChannel.invokeMethod<String>('savePdf', {
          'html': html,
          'filename': filename,
        });
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'تم حفظ ملف PDF في: ${savedPath ?? "Downloads/ExamMaker"}',
              textDirection: TextDirection.rtl,
            ),
            duration: const Duration(seconds: 4),
          ),
        );
      } else if (type == 'export') {
        final filename = data['filename'] as String? ?? 'exam.html';
        final content = data['content'] as String? ?? '';
        final mimeType = data['mimeType'] as String? ?? 'text/html';
        final share = data['share'] as bool? ?? false;
        final savedPath = await _nativeChannel.invokeMethod<String>('exportFile', {
          'filename': filename,
          'content': content,
          'mimeType': mimeType,
          'share': share,
        });
        if (!mounted || share) return;
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'تم حفظ الملف في: ${savedPath ?? "Downloads"}',
              textDirection: TextDirection.rtl,
            ),
            duration: const Duration(seconds: 4),
          ),
        );
      } else if (type == 'pickImage') {
        final dataUrl = await _nativeChannel.invokeMethod<String>('pickImage');
        final encoded = jsonEncode(dataUrl);
        await _controller.runJavaScript('window.__onNativeImagePicked($encoded);');
      } else if (type == 'pickTextFile') {
        final text = await _nativeChannel.invokeMethod<String>('pickTextFile');
        final encoded = jsonEncode(text);
        await _controller.runJavaScript('window.__onNativeFilePicked($encoded);');
      }
    } catch (e) {
      if (!mounted) return;
      final errMsg = e is PlatformException ? (e.message ?? e.code) : e.toString();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'تعذر تنفيذ العملية: $errMsg',
            textDirection: TextDirection.rtl,
          ),
          duration: const Duration(seconds: 4),
        ),
      );
    }
  }

  Future<void> _handleBackPressed() async {
    try {
      final res = await _controller.runJavaScriptReturningResult(
        'window.__handleNativeBack ? window.__handleNativeBack() : "exit"',
      );
      final cleaned = res.toString().replaceAll('"', '');
      if (cleaned == 'handled') {
        return;
      }
    } catch (_) {}

    final now = DateTime.now();
    if (_lastBackPress == null ||
        now.difference(_lastBackPress!) > const Duration(seconds: 2)) {
      _lastBackPress = now;
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              'اضغط مرة أخرى للخروج من التطبيق',
              textDirection: TextDirection.rtl,
            ),
            duration: Duration(seconds: 2),
          ),
        );
      }
      return;
    }
    SystemNavigator.pop();
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (bool didPop, dynamic result) async {
        if (didPop) return;
        await _handleBackPressed();
      },
      child: Scaffold(
        backgroundColor: const Color(0xFFF4F6FB),
        body: SafeArea(
          child: Stack(
            children: [
              WebViewWidget(controller: _controller),
              if (_isLoading)
                Container(
                  color: const Color(0xFFF4F6FB),
                  child: const Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        CircularProgressIndicator(color: Color(0xFF2563EB)),
                        SizedBox(height: 14),
                        Text(
                          'جاري فتح Exam Maker...',
                          textDirection: TextDirection.rtl,
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w600,
                            color: Color(0xFF1E3A8A),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              if (_loadFailed)
                Container(
                  color: const Color(0xFFF4F6FB),
                  padding: const EdgeInsets.all(24),
                  child: Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.refresh_rounded,
                            size: 48, color: Color(0xFF2563EB)),
                        const SizedBox(height: 12),
                        const Text(
                          'تعذر تحميل واجهة التطبيق على هذا الجهاز',
                          textDirection: TextDirection.rtl,
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: Color(0xFF0F172A),
                          ),
                        ),
                        const SizedBox(height: 14),
                        ElevatedButton(
                          onPressed: () {
                            setState(() {
                              _isLoading = true;
                              _loadFailed = false;
                            });
                            _loadApp();
                          },
                          child: const Text('إعادة المحاولة'),
                        ),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}