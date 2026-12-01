import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/features.dart';
import '../../core/browser_files.dart';
import '../../core/errors.dart';
import '../../core/storage_upload.dart';
import '../../core/theme.dart';
import '../../core/widgets/common.dart';
import 'media_repository.dart';
import 'media_rules.dart';
import 'upload_progress.dart';
import 'youtube_player.dart';

/// Videos of one property: YouTube links (recommended, decision 20) or MP4
/// uploads up to 50 MB. The main video is shown first on the website.
class VideosManager extends ConsumerStatefulWidget {
  const VideosManager({
    super.key,
    required this.propertyId,
    required this.onChanged,
  });

  final String propertyId;
  final VoidCallback onChanged;

  @override
  ConsumerState<VideosManager> createState() => _VideosManagerState();
}

class _VideosManagerState extends ConsumerState<VideosManager> {
  UploadItem? _upload;
  bool _busy = false;

  MediaRepository get _repository => ref.read(mediaRepositoryProvider);

  void _changed() {
    ref.invalidate(propertyVideosProvider(widget.propertyId));
    widget.onChanged();
  }

  Future<void> _run(Future<void> Function() action, {String? done}) async {
    setState(() => _busy = true);
    try {
      await action();
      if (mounted && done != null) showMessage(context, done);
    } catch (error) {
      if (mounted) showMessage(context, friendlyError(error), error: true);
    } finally {
      if (mounted) setState(() => _busy = false);
      _changed();
    }
  }

  Future<void> _addYoutube() async {
    final result = await showDialog<({String id, String title})>(
      context: context,
      builder: (_) => const _YoutubeDialog(),
    );
    if (result == null) return;
    await _run(
      () => _repository.addYoutube(
        widget.propertyId,
        youtubeId: result.id,
        title: result.title,
      ),
      done: 'Video added.',
    );
  }

  Future<void> _uploadMp4() async {
    final files = await pickFiles(accept: MediaKind.video.accept);
    if (files.isEmpty || !mounted) return;
    final file = files.first;
    final problem = checkFile(
      MediaKind.video,
      name: file.name,
      type: file.type,
      size: file.size,
    );
    if (problem != null) {
      showMessage(context, problem, error: true);
      return;
    }
    final item = UploadItem(name: file.name)..status = UploadStatus.uploading;
    setState(() => _upload = item);
    final path = '${widget.propertyId}/videos/${randomId()}.mp4';
    var uploaded = false;
    try {
      await ref
          .read(storageUploaderProvider)
          .upload(
            bucket: mediaBucket,
            path: path,
            body: file,
            contentType: 'video/mp4',
            onProgress: (fraction) {
              if (mounted) setState(() => item.progress = fraction);
            },
          );
      uploaded = true;
      await _repository.addUploadedVideo(
        widget.propertyId,
        storagePath: path,
        title: titleFromFileName(file.name),
      );
      if (mounted) setState(() => _upload = null);
      _changed();
    } catch (error) {
      if (uploaded) {
        await ref.read(storageUploaderProvider).remove(mediaBucket, [path]);
      }
      if (mounted) {
        setState(() {
          item
            ..status = UploadStatus.failed
            ..error = friendlyError(error);
        });
      }
    }
  }

  Future<void> _onAction(
    List<PropertyVideo> videos,
    int index,
    String action,
  ) async {
    final video = videos[index];
    switch (action) {
      case 'primary':
        await _run(
          () => _repository.setPrimaryVideo(video.id),
          done: 'Main video changed.',
        );
      case 'up' || 'down':
        final ordered = [...videos];
        final to = action == 'up' ? index - 1 : index + 1;
        ordered.insert(to, ordered.removeAt(index));
        await _run(
          () => _repository.saveOrder(
            'property_videos',
            [for (final v in ordered) v.id],
            {for (final v in videos) v.id: v.sortOrder},
          ),
        );
      case 'play':
        if (video.isYoutube) {
          await showYoutubePlayer(
            context,
            videoId: video.youtubeId!,
            title: video.title ?? 'YouTube video',
          );
        } else {
          openInNewTab(_repository.publicUrl(mediaBucket, video.storagePath!));
        }
      case 'open':
        openInNewTab(
          video.isYoutube
              ? 'https://www.youtube.com/watch?v=${video.youtubeId}'
              : _repository.publicUrl(mediaBucket, video.storagePath!),
        );
      case 'delete':
        final ok = await confirmAction(
          context,
          title: 'Remove this video?',
          message: video.isYoutube
              ? 'The link is removed from the property. The video stays on YouTube.'
              : 'The video file is deleted.',
          confirmLabel: 'Remove',
          destructive: true,
        );
        if (ok) {
          await _run(
            () => _repository.deleteVideo(video),
            done: 'Video removed.',
          );
        }
    }
  }

  @override
  Widget build(BuildContext context) {
    final async = ref.watch(propertyVideosProvider(widget.propertyId));
    final count = async.value?.length ?? 0;
    return SectionCard(
      title: count == 0 ? 'Videos' : 'Videos ($count)',
      trailing: Wrap(
        spacing: 8,
        children: [
          FilledButton.icon(
            onPressed: _busy ? null : _addYoutube,
            icon: const Icon(Icons.smart_display_outlined, size: 18),
            label: const Text('Add YouTube link'),
          ),
          if (Features.videoUploads)
            OutlinedButton.icon(
              onPressed: _busy || _upload?.status == UploadStatus.uploading
                  ? null
                  : _uploadMp4,
              icon: const Icon(Icons.upload, size: 18),
              label: const Text('Upload MP4'),
            ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            Features.videoUploads
                ? 'YouTube is recommended (unlisted is fine): it is free and plays smoothly on phones. '
                      'MP4 uploads are limited to 50 MB.'
                : 'Upload the video to YouTube (unlisted is fine), then paste its link here. '
                      'Every video shows on the property page; the main one plays first.',
            style: Theme.of(context).textTheme.bodySmall,
          ),
          const SizedBox(height: 16),
          if (_upload != null)
            UploadQueueView(
              items: [_upload!],
              onRetry: (_) => _uploadMp4(),
              onDismiss: (_) => setState(() => _upload = null),
            ),
          AsyncValueView(
            value: async,
            onRetry: () =>
                ref.invalidate(propertyVideosProvider(widget.propertyId)),
            data: (videos) => videos.isEmpty
                ? _EmptyVideos(onAdd: _busy ? null : _addYoutube)
                : LayoutBuilder(
                    builder: (context, constraints) {
                      final columns = constraints.maxWidth >= 720
                          ? 3
                          : (constraints.maxWidth >= 440 ? 2 : 1);
                      const gap = 16.0;
                      final width =
                          (constraints.maxWidth - gap * (columns - 1)) /
                          columns;
                      return Wrap(
                        spacing: gap,
                        runSpacing: gap,
                        children: [
                          for (var i = 0; i < videos.length; i++)
                            SizedBox(
                              width: width,
                              child: _VideoTile(
                                video: videos[i],
                                busy: _busy,
                                first: i == 0,
                                last: i == videos.length - 1,
                                onAction: (action) =>
                                    _onAction(videos, i, action),
                              ),
                            ),
                        ],
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}

class _EmptyVideos extends StatelessWidget {
  const _EmptyVideos({required this.onAdd});

  final VoidCallback? onAdd;

  @override
  Widget build(BuildContext context) => InkWell(
    onTap: onAdd,
    borderRadius: BorderRadius.circular(16),
    child: Container(
      padding: const EdgeInsets.symmetric(vertical: 28, horizontal: 20),
      decoration: BoxDecoration(
        color: BrandColors.cream,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: BrandColors.line),
      ),
      child: const Column(
        children: [
          Icon(
            Icons.smart_display_outlined,
            size: 36,
            color: BrandColors.forest,
          ),
          SizedBox(height: 10),
          Text('No videos yet', style: TextStyle(fontWeight: FontWeight.w600)),
          SizedBox(height: 4),
          Text(
            'A short drone or walkthrough video helps buyers decide before a visit.',
            textAlign: TextAlign.center,
            style: TextStyle(color: BrandColors.muted, fontSize: 13),
          ),
        ],
      ),
    ),
  );
}

/// One video as a thumbnail card with its actions.
class _VideoTile extends StatelessWidget {
  const _VideoTile({
    required this.video,
    required this.busy,
    required this.first,
    required this.last,
    required this.onAction,
  });

  final PropertyVideo video;
  final bool busy;
  final bool first;
  final bool last;
  final ValueChanged<String> onAction;

  @override
  Widget build(BuildContext context) {
    final title =
        video.title ?? (video.isYoutube ? 'YouTube video' : 'Uploaded video');
    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(
          color: video.isPrimary ? BrandColors.sand : BrandColors.line,
          width: video.isPrimary ? 2 : 1,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          AspectRatio(
            aspectRatio: 16 / 9,
            child: Stack(
              fit: StackFit.expand,
              children: [
                if (video.isYoutube)
                  youtubeThumbnail(
                    video.youtubeId!,
                    fallback: const _VideoIcon(),
                  )
                else
                  const _VideoIcon(),
                Material(
                  color: Colors.transparent,
                  child: InkWell(
                    onTap: () => onAction('play'),
                    child: Center(
                      child: Container(
                        width: 44,
                        height: 44,
                        decoration: BoxDecoration(
                          color: BrandColors.forest.withValues(alpha: 0.9),
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          Icons.play_arrow_rounded,
                          color: Colors.white,
                          size: 28,
                        ),
                      ),
                    ),
                  ),
                ),
                if (video.isPrimary)
                  const Positioned(
                    left: 8,
                    top: 8,
                    child: Pill(label: 'Main video', color: BrandColors.sand),
                  ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 8, 4, 8),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                      Text(
                        video.isYoutube ? 'YouTube' : 'MP4 file',
                        style: const TextStyle(
                          fontSize: 12,
                          color: BrandColors.muted,
                        ),
                      ),
                    ],
                  ),
                ),
                PopupMenuButton<String>(
                  tooltip: 'Video actions',
                  enabled: !busy,
                  onSelected: onAction,
                  itemBuilder: (_) => [
                    if (!video.isPrimary)
                      const PopupMenuItem(
                        value: 'primary',
                        child: Text('Make main video'),
                      ),
                    if (!first)
                      const PopupMenuItem(value: 'up', child: Text('Move up')),
                    if (!last)
                      const PopupMenuItem(
                        value: 'down',
                        child: Text('Move down'),
                      ),
                    const PopupMenuItem(value: 'play', child: Text('Play')),
                    PopupMenuItem(
                      value: 'open',
                      child: Text(
                        video.isYoutube ? 'Open on YouTube' : 'Open file',
                      ),
                    ),
                    const PopupMenuItem(value: 'delete', child: Text('Remove')),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _VideoIcon extends StatelessWidget {
  const _VideoIcon();

  @override
  Widget build(BuildContext context) => Container(
    color: BrandColors.line,
    child: const Icon(Icons.movie_outlined, color: BrandColors.sold),
  );
}

class _YoutubeDialog extends StatefulWidget {
  const _YoutubeDialog();

  @override
  State<_YoutubeDialog> createState() => _YoutubeDialogState();
}

class _YoutubeDialogState extends State<_YoutubeDialog> {
  final _formKey = GlobalKey<FormState>();
  final _link = TextEditingController();
  final _title = TextEditingController();

  @override
  void dispose() {
    _link.dispose();
    _title.dispose();
    super.dispose();
  }

  void _submit() {
    if (!_formKey.currentState!.validate()) return;
    Navigator.pop(context, (id: youtubeId(_link.text)!, title: _title.text));
  }

  @override
  Widget build(BuildContext context) {
    final id = youtubeId(_link.text);
    return AlertDialog(
      title: const Text('Add a YouTube video'),
      content: SizedBox(
        width: 460,
        child: Form(
          key: _formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextFormField(
                controller: _link,
                autofocus: true,
                decoration: const InputDecoration(
                  labelText: 'YouTube link',
                  hintText: 'https://youtu.be/…  or  https://www.youtube.com/watch?v=…',
                ),
                onChanged: (_) => setState(() {}),
                validator: (value) => youtubeId(value ?? '') == null
                    ? 'This is not a YouTube video link.'
                    : null,
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _title,
                maxLength: 120,
                decoration: const InputDecoration(
                  labelText: 'Title (optional)',
                  hintText: 'e.g. Drone walkthrough',
                ),
                onFieldSubmitted: (_) => _submit(),
              ),
              if (id != null)
                ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: youtubeThumbnail(id, height: 140, fit: BoxFit.contain),
                ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        FilledButton(onPressed: _submit, child: const Text('Add video')),
      ],
    );
  }
}
