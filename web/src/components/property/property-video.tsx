"use client";

import { Play } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { useLang } from "@/i18n/client";

/*
 * Stopping playback when the visitor leaves the page.
 *
 * Next.js (Cache Components) doesn't remove a page on navigation: it hides
 * it with React's <Activity> so going back is instant. A hidden page's DOM
 * stays in the document, so a playing video would keep playing (and be
 * heard) behind the next page. Activity runs effect cleanups when it hides a
 * page, so both players stop themselves there.
 */

/**
 * YouTube "lite" player: shows the thumbnail and loads YouTube's player
 * only when tapped (saves ~1 MB on every page view). Privacy-enhanced mode.
 */
export function YouTubeVideo({ id, title }: { id: string; title: string }) {
  const { t } = useLang();
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  // Page hidden (or the player removed): stop the sound at once by emptying
  // the frame, then go back to the thumbnail for when the page is shown again.
  useLayoutEffect(() => {
    if (!playing) return;
    const player = frame.current;
    return () => {
      if (player) player.src = "about:blank";
      setPlaying(false);
    };
  }, [playing]);

  if (playing) {
    return (
      <iframe
        ref={frame}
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
      aria-label={t.gallery.play(title)}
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
  const video = useRef<HTMLVideoElement>(null);

  // Page hidden: pause (the place in the video is kept for coming back).
  useLayoutEffect(() => {
    const player = video.current;
    return () => player?.pause();
  }, []);

  return (
    <video ref={video} controls preload="none" poster={poster} className="aspect-video w-full rounded-xl bg-ink" aria-label={title}>
      <source src={src} type="video/mp4" />
    </video>
  );
}
