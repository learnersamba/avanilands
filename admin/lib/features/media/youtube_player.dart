import 'package:flutter/material.dart';
import 'package:web/web.dart' as web;

import '../../core/browser.dart';
import '../../core/theme.dart';

/// YouTube's thumbnail for a video. YouTube's image server does not allow
/// the admin to read the pixels, so the browser draws it as a plain <img>.
Widget youtubeThumbnail(
  String videoId, {
  String size = 'mqdefault',
  BoxFit fit = BoxFit.cover,
  double? height,
  Widget? fallback,
}) => Image.network(
  'https://img.youtube.com/vi/$videoId/$size.jpg',
  fit: fit,
  height: height,
  webHtmlElementStrategy: WebHtmlElementStrategy.prefer,
  errorBuilder: (_, _, _) => fallback ?? const SizedBox.shrink(),
);

/// Plays a YouTube video in a pop-up inside the admin.
Future<void> showYoutubePlayer(
  BuildContext context, {
  required String videoId,
  required String title,
}) => showDialog<void>(
  context: context,
  builder: (context) => _PlayerDialog(videoId: videoId, title: title),
);

class _PlayerDialog extends StatelessWidget {
  const _PlayerDialog({required this.videoId, required this.title});

  final String videoId;
  final String title;

  @override
  Widget build(BuildContext context) {
    final size = MediaQuery.sizeOf(context);
    final width = (size.width - 48).clamp(280.0, 960.0);
    return Dialog(
      backgroundColor: BrandColors.text,
      insetPadding: const EdgeInsets.all(24),
      clipBehavior: Clip.antiAlias,
      child: SizedBox(
        width: width,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 8, 8, 8),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      title,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  TextButton.icon(
                    style: TextButton.styleFrom(
                      foregroundColor: Colors.white70,
                    ),
                    onPressed: () =>
                        openLink('https://www.youtube.com/watch?v=$videoId'),
                    icon: const Icon(Icons.open_in_new, size: 16),
                    label: const Text('YouTube'),
                  ),
                  IconButton(
                    tooltip: 'Close',
                    color: Colors.white,
                    onPressed: () => Navigator.pop(context),
                    icon: const Icon(Icons.close),
                  ),
                ],
              ),
            ),
            AspectRatio(
              aspectRatio: 16 / 9,
              child: HtmlElementView.fromTagName(
                tagName: 'iframe',
                onElementCreated: (element) {
                  final frame = element as web.HTMLIFrameElement;
                  frame
                    ..src =
                        'https://www.youtube-nocookie.com/embed/$videoId?autoplay=1&rel=0&modestbranding=1'
                    ..allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen'
                    ..allowFullscreen = true;
                  frame.style
                    ..border = '0'
                    ..width = '100%'
                    ..height = '100%';
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
