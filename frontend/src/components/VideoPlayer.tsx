import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';

interface VideoPlayerProps {
  lessonId: string;
  src: string;
  initialSeconds?: number;
  isCompleted?: boolean;
  onSaveProgress: (watchedSeconds: number, completed?: boolean) => Promise<void> | void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

function formatTime(secs: number): string {
  if (!Number.isFinite(secs) || secs < 0) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function VideoPlayer({
  lessonId,
  src,
  initialSeconds = 0,
  isCompleted = false,
  onSaveProgress,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialSeconds);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [videoError, setVideoError] = useState(false);
  const lastSavedRef = useRef<number>(initialSeconds);
  const resumedRef = useRef<boolean>(false);

  useEffect(() => {
    setPlaying(false);
    setVideoError(false);
    setCurrentTime(initialSeconds);
    lastSavedRef.current = initialSeconds;
    resumedRef.current = false;
  }, [lessonId, src, initialSeconds]);

  const handleLoadedMetadata = () => {
    const vid = videoRef.current;
    if (!vid) return;
    setDuration(vid.duration || 0);
    if (!resumedRef.current && initialSeconds > 0 && initialSeconds < (vid.duration || Infinity)) {
      vid.currentTime = initialSeconds;
      resumedRef.current = true;
    }
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPlaying(true);
    } else {
      vid.pause();
      setPlaying(false);
      onSaveProgress(Math.floor(vid.currentTime));
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const now = Math.floor(vid.currentTime);
    setCurrentTime(vid.currentTime);
    if (Math.abs(now - lastSavedRef.current) >= 5) {
      lastSavedRef.current = now;
      onSaveProgress(now);
    }
  };

  const handleEnded = () => {
    setPlaying(false);
    const vid = videoRef.current;
    const finalSec = vid ? Math.floor(vid.duration || vid.currentTime) : Math.floor(currentTime);
    onSaveProgress(finalSec, true);
  };

  const handleSeek = (val: number) => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = val;
    setCurrentTime(val);
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setMuted(vid.muted);
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2];
    const nextSpeed = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(nextSpeed);
    if (videoRef.current) {
      videoRef.current.playbackRate = nextSpeed;
    }
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-black shadow-2xl"
      >
        {videoError ? (
          <div className="flex aspect-video flex-col items-center justify-center bg-[#0B1120] p-6 text-center">
            <p className="text-base font-semibold text-white">Video stream could not be loaded</p>
            <p className="mt-1 text-xs text-slate-400">
              Ensure the backend media server is running or mark this lesson complete below.
            </p>
            <button
              type="button"
              onClick={() => {
                setVideoError(false);
                videoRef.current?.load();
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              Retry Stream
            </button>
          </div>
        ) : (
          <video
            ref={videoRef}
            src={src}
            className="aspect-video w-full cursor-pointer bg-black object-contain"
            onClick={togglePlay}
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleEnded}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setVideoError(true)}
            playsInline
          />
        )}

        {/* Custom Control Bar */}
        <div className="bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent px-4 pb-3 pt-4">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.5}
            value={Math.min(currentTime, duration || 100)}
            onChange={(e) => handleSeek(Number(e.target.value))}
            className="mb-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-lime-400"
            aria-label="Seek video"
          />

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400 text-slate-950 transition hover:bg-lime-300"
                aria-label={playing ? 'Pause' : 'Play'}
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={toggleMute}
                className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                aria-label={muted ? 'Unmute' : 'Mute'}
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <span className="font-mono text-xs text-slate-300">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={cycleSpeed}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-lime-400"
              >
                {playbackRate}x
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
                aria-label="Fullscreen"
              >
                <Maximize className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Navigation & Completion Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0F172A] px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={onPrev}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous Lesson
          </button>
          <button
            type="button"
            disabled={!hasNext}
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next Lesson
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSaveProgress(Math.floor(currentTime), !isCompleted)}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
            isCompleted
              ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
              : 'bg-lime-400 text-slate-950 hover:bg-lime-300'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {isCompleted ? 'Completed (Undo)' : 'Mark as Completed'}
        </button>
      </div>
    </div>
  );
}
