"use client";

import { useEffect, useId, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import { FiDownload, FiPause, FiPlay, FiVolume2 } from "react-icons/fi";

interface WaveSurferAudioPlayerProps {
  src: string;
  fileName?: string;
}

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

const PLACEHOLDER_BARS = Array.from(
  { length: 80 },
  (_, index) => 12 + ((index * 17 + index * index) % 25),
);

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
}

export default function WaveSurferAudioPlayer({
  src,
  fileName = "conference-audio",
}: WaveSurferAudioPlayerProps) {
  const waveformRef = useRef<HTMLDivElement>(null);
  const waveSurferRef = useRef<WaveSurfer | null>(null);
  const playbackRateId = useId();

  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [volume, setVolume] = useState(1);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!waveformRef.current || !src) {
      setLoadError(true);
      return;
    }

    let disposed = false;

    setReady(false);
    setPlaying(false);
    setDuration(0);
    setCurrentTime(0);
    setLoadError(false);

    const waveSurfer = WaveSurfer.create({
      container: waveformRef.current,
      height: 42,
      waveColor: "#526783",
      progressColor: "#3b82f6",
      cursorColor: "#93c5fd",
      cursorWidth: 2,
      barWidth: 3,
      barGap: 2,
      barRadius: 4,
      normalize: true,
      interact: true,
      dragToSeek: true,
      autoScroll: true,
      autoCenter: true,
      fillParent: true,
      minPxPerSec: 0,
    });

    waveSurferRef.current = waveSurfer;

    const unsubscribeReady = waveSurfer.on("ready", (audioDuration) => {
      if (disposed) return;

      setDuration(audioDuration);
      setCurrentTime(0);
      setReady(true);
      setLoadError(false);
    });

    const unsubscribeTime = waveSurfer.on("timeupdate", (time) => {
      if (!disposed) setCurrentTime(time);
    });

    const unsubscribePlay = waveSurfer.on("play", () => {
      if (!disposed) setPlaying(true);
    });

    const unsubscribePause = waveSurfer.on("pause", () => {
      if (!disposed) setPlaying(false);
    });

    const unsubscribeFinish = waveSurfer.on("finish", () => {
      if (!disposed) setPlaying(false);
    });

    const unsubscribeError = waveSurfer.on("error", (error) => {
      if (disposed) return;

      console.error("WaveSurfer error:", error);
      setLoadError(true);
      setReady(false);
      setPlaying(false);
    });

    waveSurfer.load(src).catch((error: unknown) => {
      if (disposed) return;

      console.error("Audio loading error:", error);
      setLoadError(true);
      setReady(false);
    });

    return () => {
      disposed = true;

      unsubscribeReady();
      unsubscribeTime();
      unsubscribePlay();
      unsubscribePause();
      unsubscribeFinish();
      unsubscribeError();

      waveSurfer.destroy();

      if (waveSurferRef.current === waveSurfer) {
        waveSurferRef.current = null;
      }
    };
  }, [src]);

  useEffect(() => {
    waveSurferRef.current?.setPlaybackRate(playbackRate);
  }, [playbackRate]);

  useEffect(() => {
    waveSurferRef.current?.setVolume(volume);
  }, [volume]);

  const togglePlayback = () => {
    const waveSurfer = waveSurferRef.current;

    if (!waveSurfer || !ready) return;

    void waveSurfer.playPause();
  };

  const handleDownload = () => {
    if (!src) return;

    const link = document.createElement("a");
    link.href = src;
    link.download = fileName;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.click();
  };

  return (
    <div
      dir="rtl"
      className="w-full min-w-0 rounded-xl border border-white/[0.08] bg-[#0b1425] p-3 sm:rounded-2xl sm:p-4"
    >
      {/* Audio waveform */}
      <div className="flex min-w-0 items-start gap-3">
        <button
          type="button"
          onClick={togglePlayback}
          disabled={!ready}
          aria-label={playing ? "توقف موقت" : "پخش فایل صوتی"}
          title={playing ? "توقف موقت" : "پخش"}
          className="mt-5 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-blue-500 text-white transition-colors hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:w-11"
        >
          {playing ? <FiPause size={19} /> : <FiPlay size={19} />}
        </button>

        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="mb-2 flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <span className="truncate text-xs font-medium text-slate-300">
              فایل صوتی کنفرانس
            </span>

            <span
              className="shrink-0 font-mono text-[11px] text-slate-400 sm:text-xs"
              dir="ltr"
            >
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="relative h-[42px] w-full overflow-hidden">
            {!ready && !loadError && (
              <div
                className="absolute inset-0 flex items-center justify-between gap-[2px] overflow-hidden"
                aria-label="در حال بارگذاری فایل صوتی"
              >
                {PLACEHOLDER_BARS.map((height, index) => (
                  <span
                    key={index}
                    className="min-w-0 flex-1 rounded-full bg-slate-600/70"
                    style={{
                      height: `${height}px`,
                      maxWidth: "3px",
                    }}
                  />
                ))}
              </div>
            )}

            <div
              ref={waveformRef}
              className={`h-full w-full transition-opacity ${
                ready ? "opacity-100" : "opacity-0"
              }`}
            />

            {loadError && (
              <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-rose-400/[0.04] px-2 text-center text-xs text-rose-400">
                بارگذاری فایل صوتی ناموفق بود.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Audio controls */}
      <div className="mt-4 flex flex-col gap-3 border-t border-white/[0.07] pt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-start">
          <div className="flex min-w-0 items-center gap-2">
            <FiVolume2 size={17} className="shrink-0 text-slate-400" />

            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(event) => {
                setVolume(Number(event.target.value));
              }}
              aria-label="تنظیم صدا"
              className="h-1 w-24 max-w-full cursor-pointer accent-blue-500 sm:w-20"
            />

            <span className="w-8 shrink-0 text-left font-mono text-[10px] text-slate-500">
              {Math.round(volume * 100)}%
            </span>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            title="دانلود فایل صوتی"
            aria-label="دانلود فایل صوتی"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.06] text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <FiDownload size={17} />
          </button>
        </div>

        <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-start">
          <label
            htmlFor={playbackRateId}
            className="shrink-0 text-xs text-slate-400"
          >
            سرعت پخش
          </label>

          <select
            id={playbackRateId}
            value={playbackRate}
            onChange={(event) => {
              setPlaybackRate(Number(event.target.value));
            }}
            className="min-w-0 cursor-pointer rounded-lg border border-[#344158] bg-[#172033] px-3 py-2 text-xs font-medium text-slate-200 outline-none transition-colors hover:border-sky-400/40 focus:border-sky-400"
          >
            {PLAYBACK_RATES.map((rate) => (
              <option
                key={rate}
                value={rate}
                className="bg-[#172033] text-white"
              >
                {rate}x
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
