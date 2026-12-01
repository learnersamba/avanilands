"use client";

import { Play } from "lucide-react";
import { useState } from "react";

/**
 * YouTube "lite" player: shows the thumbnail and loads YouTube's player
 * only when tapped (saves ~1 MB on every page view). Privacy-enhanced mode.
 */
export function YouTubeVideo({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
        title={title}
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="aspect-video w-full rounded-xl"
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative block aspect-video w-full overflow-hidden rounded-xl bg-ink"
      aria-label={`Play video: ${title}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover opacity-85 transition-opacity group-hover:opacity-100"
      />
      <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-forest/90 text-white shadow-lg transition-transform group-hover:scale-110">
        <Play className="ml-1 h-7 w-7 fill-current" aria-hidden />
      </span>
      <span className="absolute bottom-3 left-3 rounded bg-black/60 px-2 py-1 text-sm text-white">{title}</span>
    </button>
  );
}

export function UploadedVideo({ src, poster, title }: { src: string; poster?: string; title: string }) {
  return (
    <video controls preload="none" poster={poster} className="aspect-video w-full rounded-xl bg-ink" aria-label={title}>
      <source src={src} type="video/mp4" />
    </video>
  );
}

export type GalleryVideo = {
  id: string;
  title: string;
  /** Set for YouTube videos. */
  youtubeId: string | null;
  /** Set for uploaded MP4 files. */
  src: string | null;
};

/** The main video large, with the others as thumbnails to switch to. */
export function VideoGallery({ videos, poster }: { videos: GalleryVideo[]; poster?: string }) {
  const [current, setCurrent] = useState(0);
  const video = videos[current] ?? videos[0];
  if (!video) return null;
  return (
    <div className="space-y-4">
      {video.youtubeId ? (
        <YouTubeVideo key={video.id} id={video.youtubeId} title={video.title} />
      ) : (
        <UploadedVideo key={video.id} src={video.src!} poster={poster} title={video.title} />
      )}
      {videos.length > 1 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {videos.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setCurrent(index)}
                aria-pressed={index === current}
                aria-label={`Play video: ${item.title}`}
                className={`group block w-full overflow-hidden rounded-lg bg-white text-left ring-1 transition ${
                  index === current ? "ring-2 ring-forest" : "ring-line hover:ring-forest/50"
                }`}
              >
                <span className="relative block aspect-video bg-ink">
                  {item.youtubeId ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`https://i.ytimg.com/vi/${item.youtubeId}/mqdefault.jpg`}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90 group-hover:opacity-100"
                    />
                  ) : (
                    poster && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover opacity-70" />
                    )
                  )}
                  <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-forest/90 text-white">
                    <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden />
                  </span>
                  {index === current && (
                    <span className="absolute left-2 top-2 rounded bg-forest px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                      Playing
                    </span>
                  )}
                </span>
                <span className="block truncate px-3 py-2 text-sm text-ink">{item.title}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
