'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';

export type ReelCopy = {
  eyebrow: string;
  index: string;
  titleLead: string;
  titleAccent: string;
  description: string;
  statFormats: string;
  statFormatsLabel: string;
  statDuration: string;
  statDurationLabel: string;
  statServes: string;
  statServesLabel: string;
  ctaShop: string;
  ctaFilm: string;
  playLabel: string;
  pauseLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  replayLabel: string;
  badge: string;
  caption: string;
  errorText: string;
};

export type FilmChapter = {
  id: string;
  index: string;
  label: string;
  time: number;
  timeLabel: string;
};

export type FilmCopy = {
  eyebrow: string;
  index: string;
  titleLead: string;
  titleAccent: string;
  description: string;
  playCta: string;
  playAriaLabel: string;
  badge: string;
  chaptersHeading: string;
  audioNote: string;
  errorText: string;
  chapters: FilmChapter[];
};

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

export function BrandReelSection({
  copy,
  pauseSignal,
  onUnmuteOrManualPlay,
}: {
  copy: ReelCopy;
  pauseSignal: number;
  onUnmuteOrManualPlay: () => void;
}) {
  const { ref: sectionRef, visible } = useReveal<HTMLElement>();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || pauseSignal === 0) return;
    if (!video.paused) {
      video.pause();
    }
  }, [pauseSignal]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!prefersReduced && !userPausedRef.current && video.paused) {
            video.muted = true;
            setIsMuted(true);
            video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
          }
        } else if (!video.paused) {
          video.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function togglePlay() {
    const video = videoRef.current;
    if (!video || hasError) return;
    if (video.paused) {
      userPausedRef.current = false;
      if (!video.muted) onUnmuteOrManualPlay();
      video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
    }
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video || hasError) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted) {
      onUnmuteOrManualPlay();
      if (video.paused) {
        userPausedRef.current = false;
        video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    }
  }

  function replayReel() {
    const video = videoRef.current;
    if (!video || hasError) return;
    userPausedRef.current = false;
    video.currentTime = 0;
    setProgress(0);
    if (!video.muted) onUnmuteOrManualPlay();
    video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  }

  return (
    <section
      ref={sectionRef}
      id="reel"
      className={`reel-section section-pad reveal-section ${visible ? 'is-visible' : ''}`}
      aria-labelledby="reel-heading"
    >
      <div className="reel-copy">
        <div className="reel-topline">
          <p className="eyebrow">
            <span />
            {copy.eyebrow}
          </p>
          <span className="section-index">{copy.index}</span>
        </div>
        <h2 id="reel-heading">
          {copy.titleLead} <em>{copy.titleAccent}</em>
        </h2>
        <p className="reel-description">{copy.description}</p>

        <dl className="reel-stats">
          <div>
            <dt>{copy.statDurationLabel}</dt>
            <dd>{copy.statDuration}</dd>
          </div>
          <div>
            <dt>{copy.statFormatsLabel}</dt>
            <dd>{copy.statFormats}</dd>
          </div>
          <div>
            <dt>{copy.statServesLabel}</dt>
            <dd>{copy.statServes}</dd>
          </div>
        </dl>

        <div className="reel-actions">
          <a className="button button-dark" href="#shop">
            {copy.ctaShop}
            <ArrowRight size={16} />
          </a>
          <a className="text-link text-link-dark" href="#film">
            {copy.ctaFilm}
            <ArrowDown size={15} />
          </a>
        </div>
      </div>

      <div className="reel-media-col">
        <div className="reel-frame-wrap">
          <div className="reel-frame-accent" aria-hidden="true" />
          <div className="reel-frame">
            {hasError ? (
              <div className="video-fallback">
                <p>{copy.errorText}</p>
              </div>
            ) : (
              <video
                ref={videoRef}
                className="reel-video"
                src="/videos/zerocaff-reel.mp4"
                poster="/videos/zerocaff-reel-poster.webp"
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={`${copy.titleLead} ${copy.titleAccent}`}
                onClick={togglePlay}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onTimeUpdate={(event) => {
                  const v = event.currentTarget;
                  if (v.duration > 0) setProgress((v.currentTime / v.duration) * 100);
                }}
                onError={() => setHasError(true)}
              />
            )}

            <div className="reel-top-badge">
              <span className="reel-badge-dot" aria-hidden="true" />
              <span>{copy.badge}</span>
            </div>

            {!hasError && !isPlaying && (
              <button
                type="button"
                className="reel-center-play"
                onClick={togglePlay}
                aria-label={copy.playLabel}
              >
                <Play size={22} fill="currentColor" />
              </button>
            )}

            {!hasError && (
              <div className="reel-controls">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? copy.pauseLabel : copy.playLabel}
                  title={isPlaying ? copy.pauseLabel : copy.playLabel}
                >
                  {isPlaying ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? copy.unmuteLabel : copy.muteLabel}
                  title={isMuted ? copy.unmuteLabel : copy.muteLabel}
                >
                  {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
                <button
                  type="button"
                  onClick={replayReel}
                  aria-label={copy.replayLabel}
                  title={copy.replayLabel}
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            )}

            <div className="reel-progress" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
          <p className="reel-caption">
            <span>9:16 · 20 SEC</span>
            <span>{copy.caption}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

export function FeatureFilmSection({
  copy,
  pauseSignal,
  onStartPlayback,
}: {
  copy: FilmCopy;
  pauseSignal: number;
  onStartPlayback: () => void;
}) {
  const { ref: sectionRef, visible } = useReveal<HTMLElement>();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState(copy.chapters[0]?.id ?? 'intro');
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || pauseSignal === 0) return;
    if (!video.paused) {
      video.pause();
    }
  }, [pauseSignal]);

  function startOrJumpTo(targetTime?: number, chapterId?: string) {
    const video = videoRef.current;
    if (!video || hasError) return;
    onStartPlayback();
    setHasStarted(true);
    if (chapterId) setActiveChapterId(chapterId);

    const runSeekAndPlay = () => {
      if (typeof targetTime === 'number') {
        video.currentTime = targetTime;
      }
      video.muted = false;
      video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    };

    if (typeof targetTime === 'number' && video.readyState < 1) {
      const handleLoaded = () => {
        video.removeEventListener('loadedmetadata', handleLoaded);
        runSeekAndPlay();
      };
      video.addEventListener('loadedmetadata', handleLoaded);
      video.load();
    } else {
      runSeekAndPlay();
    }
  }

  function handleTimeUpdate(currentTime: number) {
    let matched = copy.chapters[0]?.id ?? 'intro';
    for (const chapter of copy.chapters) {
      if (currentTime + 0.25 >= chapter.time) {
        matched = chapter.id;
      }
    }
    setActiveChapterId((prev) => (prev === matched ? prev : matched));
  }

  return (
    <section
      ref={sectionRef}
      id="film"
      className={`film-section section-pad reveal-section ${visible ? 'is-visible' : ''}`}
      aria-labelledby="film-heading"
    >
      <div className="film-inner">
        <div className="film-topline">
          <p className="eyebrow">
            <span />
            {copy.eyebrow}
          </p>
          <span className="section-index">{copy.index}</span>
        </div>

        <div className="film-heading">
          <h2 id="film-heading">
            {copy.titleLead} <em>{copy.titleAccent}</em>
          </h2>
          <p>{copy.description}</p>
        </div>

        <div className="film-stage">
          <div className="film-frame">
            {hasError ? (
              <div className="video-fallback video-fallback-dark">
                <p>{copy.errorText}</p>
              </div>
            ) : (
              <video
                ref={videoRef}
                className="film-video"
                src="/videos/zerocaff-film.mp4"
                poster="/videos/zerocaff-film-poster.webp"
                controls={hasStarted}
                controlsList="nodownload"
                playsInline
                preload="metadata"
                aria-label={`${copy.titleLead} ${copy.titleAccent}`}
                onPlay={() => {
                  onStartPlayback();
                  setHasStarted(true);
                  setIsPlaying(true);
                }}
                onPause={() => setIsPlaying(false)}
                onTimeUpdate={(event) => handleTimeUpdate(event.currentTarget.currentTime)}
                onError={() => setHasError(true)}
              />
            )}

            {!hasError && !hasStarted && (
              <div className="film-poster-overlay">
                <span className="film-duration-badge">{copy.badge}</span>
                <button
                  type="button"
                  className="film-play-button"
                  onClick={() => startOrJumpTo()}
                  aria-label={copy.playAriaLabel}
                >
                  <span className="film-play-circle" aria-hidden="true">
                    <Play size={26} fill="currentColor" />
                  </span>
                  <span className="film-play-label">{copy.playCta}</span>
                </button>
                <span className="film-audio-note">
                  <Volume2 size={13} aria-hidden="true" />
                  {copy.audioNote}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="film-chapters-wrap">
          <div className="film-chapters-meta">
            <span>{copy.chaptersHeading}</span>
            <span className="film-status-dot" aria-hidden="true">
              {isPlaying ? '●' : '○'}
            </span>
          </div>
          <div className="film-chapters" role="group" aria-label={copy.chaptersHeading}>
            {copy.chapters.map((chapter) => {
              const isActive = activeChapterId === chapter.id && hasStarted;
              return (
                <button
                  type="button"
                  key={chapter.id}
                  className={`film-chapter ${isActive ? 'is-active' : ''}`}
                  onClick={() => startOrJumpTo(chapter.time, chapter.id)}
                  aria-pressed={isActive}
                >
                  <span className="film-chapter-top">
                    <span>{chapter.index}</span>
                    <span>{chapter.timeLabel}</span>
                  </span>
                  <strong>{chapter.label}</strong>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
