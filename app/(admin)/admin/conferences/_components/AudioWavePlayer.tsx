"use client";

import { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import { FiDownload, FiPause, FiPlay, FiVolume2 } from "react-icons/fi";
import type { ConferenceAudioFile } from "../_types/conference.types";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AudioWavePlayer({ audio, index }: { audio: ConferenceAudioFile; index: number }) {
  const waveformRef = useRef<HTMLDivElement | null>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(audio.durationSeconds ?? 0);
  const [speed, setSpeed] = useState(1);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!waveformRef.current || !audio.url) return;
    const wavesurfer = WaveSurfer.create({
      container: waveformRef.current,
      height: 42,
      waveColor: "#334155",
      progressColor: "#38bdf8",
      cursorColor: "#e0f2fe",
      cursorWidth: 2,
      barWidth: 3,
      barGap: 2,
      barRadius: 4,
      normalize: true,
      interact: true,
      dragToSeek: true,
      url: audio.url,
    });
    wavesurferRef.current = wavesurfer;
    wavesurfer.on("ready", () => { setDuration(wavesurfer.getDuration()); setLoadError(false); });
    wavesurfer.on("timeupdate", (time) => setCurrentTime(time));
    wavesurfer.on("play", () => setPlaying(true));
    wavesurfer.on("pause", () => setPlaying(false));
    wavesurfer.on("finish", () => setPlaying(false));
    wavesurfer.on("error", () => setLoadError(true));
    return () => { wavesurfer.destroy(); wavesurferRef.current = null; };
  }, [audio.id, audio.url]);

  const togglePlayback = async () => {
    const player = wavesurferRef.current;
    if (!player || loadError) return;
    await player.playPause();
  };

  const changeSpeed = (nextSpeed: number) => {
    setSpeed(nextSpeed);
    wavesurferRef.current?.setPlaybackRate(nextSpeed);
  };

  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#090f1c] p-3 sm:p-4" dir="rtl">
      <div className="flex items-center gap-3">
        <button type="button" onClick={togglePlayback} disabled={loadError} aria-label={playing ? "توقف" : "پخش"}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sky-400 text-slate-950 transition hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-40">
          {playing ? <FiPause size={18} /> : <FiPlay size={18} className="translate-x-[-1px]" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <p className="truncate text-sm font-medium text-slate-100">{audio.name}</p>
            <span className="shrink-0 text-xs text-slate-500">فایل {index + 1}</span>
          </div>
          <div ref={waveformRef} className="min-h-[42px] w-full" />
          {loadError && <p className="mt-1 text-xs text-rose-300">پخش فایل ممکن نیست؛ لینک فایل یا دسترسی سرور را بررسی کنید.</p>}
          <div className="mt-1 flex items-center justify-between text-[11px] tabular-nums text-slate-500" dir="ltr">
            <span>{formatTime(currentTime)}</span><span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
        <div className="flex items-center gap-2 text-xs text-slate-400"><FiVolume2 size={14} /><span>{formatSize(audio.sizeBytes)}</span><span>•</span><span>{audio.mimeType || "audio"}</span></div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs text-slate-400">سرعت
            <select value={speed} onChange={(event) => changeSpeed(Number(event.target.value))} className="rounded-lg border border-white/10 bg-[#111a2a] px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-sky-400">
              {SPEEDS.map((value) => <option key={value} value={value}>{value}x</option>)}
            </select>
          </label>
          <a href={audio.url} download={audio.name} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-sky-400/40 hover:text-sky-300">
            <FiDownload size={13} /> دانلود
          </a>
        </div>
      </div>
    </section>
  );
}
