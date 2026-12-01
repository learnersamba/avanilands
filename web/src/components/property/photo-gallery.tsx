"use client";

import { ChevronLeft, ChevronRight, Images, Play, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export type GalleryPhoto = { id: string; thumb: string; medium: string; large: string; alt: string };

/** A property video, shown in the gallery next to the photos (main one first). */
export type GalleryVideo = {
  id: string;
  title: string;
  /** Set for YouTube videos; they play right in the gallery. */
  youtubeId: string | null;
  /** Shown behind the play button when there is no YouTube thumbnail. */
  poster?: string;
};

/** The gallery has room for this many videos; the rest are listed further down. */
const galleryVideos = 2;

/** A video in a gallery cell: thumbnail first, YouTube's player once tapped. */
function VideoTile({ video, more = 0, className = "" }: { video: GalleryVideo; more?: number; className?: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={`relative overflow-hidden rounded-xl bg-ink ${className}`}>
      {playing && video.youtubeId ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={video.title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => (video.youtubeId ? setPlaying(true) : document.getElementById("videos")?.scrollIntoView())}
          className="group absolute inset-0 block h-full w-full"
          aria-label={`Play video: ${video.title}`}
        >
          {(video.youtubeId || video.poster) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={video.youtubeId ? `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg` : video.poster}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
            />
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" aria-hidden />
          <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-forest/90 text-white shadow-lg ring-4 ring-white/20 transition-transform group-hover:scale-110">
            <Play className="ml-1 h-6 w-6 fill-current" aria-hidden />
          </span>
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            <Play className="h-3 w-3 fill-current" aria-hidden /> Video
          </span>
          <span className="absolute bottom-3 left-3 right-3 truncate text-left text-sm font-medium text-white">
            {video.title}
          </span>
        </button>
      )}
      {more > 0 && (
        <a
          href="#videos"
          className="absolute right-3 top-3 z-10 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-forest shadow hover:bg-white"
        >
          +{more} more {more === 1 ? "video" : "videos"}
        </a>
      )}
    </div>
  );
}

/**
 * Desktop: one large photo and four small ones; up to two videos take the
 * free cells. Phones: a swipeable strip with the videos after the first photo.
 * Any photo opens a full-screen viewer (arrow keys, swipe, Esc to close).
 */
export function PhotoGallery({ photos, videos = [] }: { photos: GalleryPhoto[]; videos?: GalleryVideo[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  const open = (at: number) => {
    setIndex(at);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback(
    (by: number) => setIndex((current) => (current == null ? 0 : (current + by + photos.length) % photos.length)),
    [photos.length],
  );

  // Arrow keys while the viewer is open.
  useEffect(() => {
    if (index == null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, step]);

  // Swipe on touch screens.
  const touchStart = useRef<number | null>(null);

  if (photos.length === 0) {
    if (videos.length > 0) {
      return <VideoTile video={videos[0]} more={videos.length - 1} className="aspect-video w-full" />;
    }
    return (
      <div className="bg-contours flex aspect-[21/9] items-center justify-center rounded-xl bg-forest text-sand-light">
        Photos coming soon
      </div>
    );
  }

  const [first, ...rest] = photos;
  const current = index == null ? null : photos[index];
  // The right half has four cells: videos take theirs first, photos fill the
  // rest, and whatever is left over is spread so no cell stays empty.
  const shown = videos.slice(0, galleryVideos);
  const small = rest.slice(0, 4 - shown.length);
  const more = videos.length - shown.length;
  const videoCells =
    shown.length === 1
      ? small.length === 3
        ? ""
        : small.length === 0
          ? "col-span-2 row-span-2"
          : "col-span-2"
      : small.length === 0
        ? "col-span-2"
        : "";

  return (
    <>
      {/* Desktop grid */}
      <div className="relative hidden gap-3 lg:grid lg:grid-cols-4 lg:grid-rows-2">
        <button
          type="button"
          onClick={() => open(0)}
          className="group overflow-hidden rounded-xl lg:col-span-2 lg:row-span-2"
          aria-label={`Open photo 1 of ${photos.length}: ${first.alt}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={first.medium}
            srcSet={`${first.thumb} 400w, ${first.medium} 1200w, ${first.large} 2000w`}
            sizes="50vw"
            alt={first.alt}
            fetchPriority="high"
            width={1200}
            height={900}
            className="aspect-[4/3] h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </button>
        {small.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => open(i + 1)}
            className={`group overflow-hidden rounded-xl ${shown.length > 0 && small.length === 1 ? "col-span-2" : ""}`}
            aria-label={`Open photo ${i + 2} of ${photos.length}: ${photo.alt}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.thumb}
              srcSet={`${photo.thumb} 400w, ${photo.medium} 1200w`}
              sizes="25vw"
              alt={photo.alt}
              loading="lazy"
              width={400}
              height={300}
              className="aspect-[4/3] h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          </button>
        ))}
        {shown.map((video, i) => (
          <VideoTile
            key={video.id}
            video={video}
            more={i === shown.length - 1 ? more : 0}
            className={videoCells}
          />
        ))}
        {photos.length > 1 && (
          <button
            type="button"
            onClick={() => open(0)}
            className={`absolute bottom-4 ${shown.length > 0 ? "right-[calc(50%+1rem)]" : "right-4"} inline-flex items-center gap-2 rounded-lg bg-white/95 px-4 py-2 text-sm font-semibold text-forest shadow`}
          >
            <Images className="h-4 w-4" aria-hidden /> View all {photos.length} photos
          </button>
        )}
      </div>

      {/* Phone strip */}
      <div className="lg:hidden">
        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
          {photos.flatMap((photo, i) => [
            ...(i === 1 ? videos : []).map((video) => (
              <VideoTile key={video.id} video={video} className="aspect-[4/3] w-[88%] shrink-0 snap-center" />
            )),
            <button
              key={photo.id}
              type="button"
              onClick={() => open(i)}
              className="relative w-[88%] shrink-0 snap-center overflow-hidden rounded-xl"
              aria-label={`Open photo ${i + 1} of ${photos.length}: ${photo.alt}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.medium}
                srcSet={`${photo.thumb} 400w, ${photo.medium} 1200w`}
                sizes="88vw"
                alt={photo.alt}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                width={1200}
                height={900}
                className="aspect-[4/3] w-full object-cover"
              />
              <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white">
                {i + 1} / {photos.length}
              </span>
            </button>,
          ])}
          {photos.length === 1 &&
            videos.map((video) => (
              <VideoTile key={video.id} video={video} className="aspect-[4/3] w-[88%] shrink-0 snap-center" />
            ))}
        </div>
      </div>

      {/* Full-screen viewer */}
      <dialog
        ref={dialogRef}
        onClose={() => setIndex(null)}
        aria-label="Photo viewer"
        className="m-0 h-full max-h-none w-full max-w-none bg-black/95 p-0 text-white backdrop:bg-black/80"
      >
        {current && (
          <div
            className="flex h-full flex-col"
            onTouchStart={(event) => (touchStart.current = event.touches[0].clientX)}
            onTouchEnd={(event) => {
              if (touchStart.current == null) return;
              const dx = event.changedTouches[0].clientX - touchStart.current;
              if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
              touchStart.current = null;
            }}
          >
            <div className="flex items-center justify-between px-4 py-3 text-sm">
              <span aria-live="polite">
                {index! + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={close}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
                aria-label="Close photo viewer"
              >
                <X className="h-6 w-6" aria-hidden />
              </button>
            </div>
            <div className="relative flex flex-1 items-center justify-center px-2 pb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={current.id}
                src={current.large}
                srcSet={`${current.medium} 1200w, ${current.large} 2000w`}
                sizes="100vw"
                alt={current.alt}
                className="max-h-full max-w-full object-contain"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="h-7 w-7" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="h-7 w-7" aria-hidden />
                  </button>
                </>
              )}
            </div>
            <p className="px-4 pb-5 text-center text-sm text-white/70">{current.alt}</p>
          </div>
        )}
      </dialog>
    </>
  );
}
