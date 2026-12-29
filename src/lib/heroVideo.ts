type HeroVideoListener = (video: HTMLVideoElement | null) => void;

let currentHeroVideo: HTMLVideoElement | null = null;
const listeners = new Set<HeroVideoListener>();

/**
 * Registers the mounted hero `<video>` element so the floating mute/unmute
 * control can drive `video.muted` and `video.volume` directly without
 * fetching a separate audio file.
 */
export function registerHeroVideo(video: HTMLVideoElement | null): void {
  if (currentHeroVideo === video) return;
  currentHeroVideo = video;
  listeners.forEach((listener) => listener(currentHeroVideo));
}

export function getHeroVideo(): HTMLVideoElement | null {
  return currentHeroVideo;
}

export function subscribeHeroVideo(listener: HeroVideoListener): () => void {
  listeners.add(listener);
  listener(currentHeroVideo);
  return () => {
    listeners.delete(listener);
  };
}
