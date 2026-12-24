"use client";

import { Mic } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGuest } from "../WeddingContext";
import { T } from "../Lang";

/**
 * A screen of loose glitter lying over the curtains. Three ways through it, all ending in onClear:
 *   swipe → the glitter is wiped off under the finger; tap (or the button) → all of it falls away;
 *   blow  → only after the guest taps "Blow it away" do we ask for the microphone. It listens for breath,
 *           nothing is recorded or sent, and it is switched off as soon as the glitter is gone.
 */

/** share of the screen wiped before the rest falls by itself */
const ENOUGH = 0.32;
const COLS = 12;
const ROWS = 20;
/** stop listening if nobody blows */
const LISTEN_MS = 12000;

type Mode = "idle" | "asking" | "listening" | "missed" | "blocked";

function paint(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = (canvas.width = Math.round(canvas.clientWidth * dpr));
  const h = (canvas.height = Math.round(canvas.clientHeight * dpr));
  const ctx = canvas.getContext("2d");
  if (!ctx || !w || !h) return;
  // every pixel is a grain: mostly deep red, some bright, a few that catch the light
  const img = ctx.createImageData(w, h);
  const px = img.data;
  for (let y = 0, i = 0; y < h; y++) {
    const light = 0.62 + 0.38 * Math.sin((y / h) * Math.PI);
    for (let x = 0; x < w; x++, i += 4) {
      const r = Math.random();
      const v = r * r * r * light;
      px[i] = 58 + v * 175;
      px[i + 1] = 5 + v * 34;
      px[i + 2] = 14 + v * 40;
      px[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const flakes = Math.round((w * h) / 520);
  for (let i = 0; i < flakes; i++) {
    const t = Math.random();
    ctx.fillStyle = t > 0.93 ? "rgba(255,238,220,.95)" : t > 0.72 ? "rgba(255,150,140,.8)" : t > 0.5 ? "rgba(232,182,110,.75)" : "rgba(226,44,58,.8)";
    const s = (0.6 + Math.random() * 1.5) * dpr;
    ctx.save();
    ctx.translate(Math.random() * w, Math.random() * h);
    ctx.rotate(Math.random() * 3);
    ctx.fillRect(-s / 2, -s / 2, s, s * (0.5 + Math.random() * 0.5));
    ctx.restore();
  }
}

export default function GlitterScreen({ clearing, onClear, onHold }: { clearing: boolean; onClear: () => void; onHold: (on: boolean) => void }) {
  const guest = useGuest();
  const canvas = useRef<HTMLCanvasElement>(null);
  const wiped = useRef(new Set<number>());
  const last = useRef<{ x: number; y: number; moved: number } | null>(null);
  const stopMic = useRef<() => void>(() => {});
  const alive = useRef(true);
  const [mode, setMode] = useState<Mode>("idle");
  const [canBlow, setCanBlow] = useState(false);

  useEffect(() => {
    alive.current = true;
    const c = canvas.current;
    if (!c) return;
    paint(c);
    setCanBlow(!!navigator.mediaDevices?.getUserMedia);
    let width = c.clientWidth;
    const ro = new ResizeObserver(() => {
      if (c.clientWidth === width) return; // a phone's address bar sliding away must not bring the glitter back
      width = c.clientWidth;
      wiped.current.clear();
      paint(c);
    });
    ro.observe(c);
    return () => {
      alive.current = false;
      ro.disconnect();
      stopMic.current();
    };
  }, []);

  useEffect(() => {
    if (clearing) stopMic.current();
  }, [clearing]);

  /** wipe a soft round patch; true once enough of the screen is clear */
  const wipe = useCallback((x: number, y: number, radius: number) => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return false;
    const k = c.width / c.clientWidth;
    const g = ctx.createRadialGradient(x * k, y * k, 0, x * k, y * k, radius * k);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.65, "rgba(0,0,0,.9)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = g;
    ctx.fillRect((x - radius) * k, (y - radius) * k, radius * 2 * k, radius * 2 * k);
    const cw = c.clientWidth / COLS;
    const ch = c.clientHeight / ROWS;
    for (let i = 0; i < COLS * ROWS; i++) {
      const dx = ((i % COLS) + 0.5) * cw - x;
      const dy = (Math.floor(i / COLS) + 0.5) * ch - y;
      if (dx * dx + dy * dy < radius * radius * 0.7) wiped.current.add(i);
    }
    return wiped.current.size / (COLS * ROWS) > ENOUGH;
  }, []);

  const blow = async () => {
    setMode("asking");
    onHold(true);
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch {
      if (alive.current) setMode("blocked");
      onHold(false);
      return;
    }
    const audio = new AudioContext();
    const analyser = audio.createAnalyser();
    analyser.fftSize = 1024;
    audio.createMediaStreamSource(stream).connect(analyser);
    void audio.resume();
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      stream.getTracks().forEach((t) => t.stop());
      if (audio.state !== "closed") void audio.close();
      stopMic.current = () => {};
      onHold(false);
    };
    stopMic.current = stop;
    // the guest may have tapped through (or left) while the permission question was open
    if (!alive.current) return stop();
    setMode("listening");
    const data = new Float32Array(analyser.fftSize);
    const since = performance.now();
    let breath = 0;
    const listen = () => {
      const c = canvas.current;
      if (!c) return stop();
      analyser.getFloatTimeDomainData(data);
      const loud = Math.sqrt(data.reduce((s, v) => s + v * v, 0) / data.length);
      // a breath lasts; a click or a cough does not
      breath = loud > 0.09 ? breath + 1 : Math.max(0, breath - 2);
      if (breath > 6) {
        // blown from below, spreading outwards and up
        const reach = Math.min(1, (breath - 6) / 40);
        let clear = false;
        for (let i = 0; i < 5; i++) clear = wipe(c.clientWidth * (0.5 + (Math.random() - 0.5) * (0.4 + reach)), c.clientHeight * (0.95 - Math.random() * (0.25 + reach * 0.75)), 34 + Math.random() * 46) || clear;
        if (clear) {
          stop();
          return onClear();
        }
      }
      if (performance.now() - since > LISTEN_MS && breath === 0) {
        stop();
        return setMode("missed");
      }
      frame = requestAnimationFrame(listen);
    };
    listen();
  };

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={`scene-tint absolute inset-0 h-full w-full cursor-pointer touch-none transition-[opacity,transform] duration-[900ms] ease-in ${clearing ? "translate-y-[14%] opacity-0" : ""}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          last.current = { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY, moved: 0 };
        }}
        onPointerMove={(e) => {
          const from = last.current;
          if (!from || clearing) return;
          const { offsetX: x, offsetY: y } = e.nativeEvent;
          const d = Math.hypot(x - from.x, y - from.y);
          if (d < 3) return;
          let clear = false;
          for (let s = 0; s <= d; s += 14) clear = wipe(from.x + ((x - from.x) * s) / d, from.y + ((y - from.y) * s) / d, 44);
          last.current = { x, y, moved: from.moved + d };
          if (clear) {
            last.current = null;
            onClear();
          }
        }}
        onPointerUp={() => {
          const tap = last.current && last.current.moved < 10;
          last.current = null;
          if (tap) onClear();
        }}
        onPointerCancel={() => (last.current = null)}
      />
      <div className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-500 ${clearing ? "opacity-0" : ""}`}>
        {/* a pool of shade, so the words stay readable on the glitter */}
        <div className="scene-shade flex flex-col items-center px-8 py-12 text-[#FFF4EC]">
          {guest && (
            <p className="mb-2 font-serif text-xl italic">
              <T en={`Dear ${guest}`} hi={`प्रिय ${guest}`} />
            </p>
          )}
          <p className="max-w-[15rem] text-balance font-serif text-[2.1rem] leading-[1.15]">
            <T en="Something lovely is under the glitter" hi="चमक के नीचे कुछ ख़ास है" />
          </p>
          <p className="mt-4 max-w-[16rem] text-balance font-serif text-lg leading-snug" aria-live="polite">
            {mode === "listening" ? (
              <T en="Listening. Blow gently towards your phone" hi="सुन रहे हैं। फ़ोन की ओर धीरे से फूँकिए" />
            ) : mode === "blocked" ? (
              <T en="The microphone is off. Swipe or tap instead" hi="माइक बंद है। उँगली फेरें या टैप करें" />
            ) : mode === "missed" ? (
              <T en="We didn’t catch that. Try again, or swipe" hi="सुनाई नहीं दिया। फिर से फूँकें या उँगली फेरें" />
            ) : (
              <T en="Swipe it away with your finger" hi="उँगली फेरकर हटाइए" />
            )}
          </p>
          <div className="pointer-events-auto mt-7 flex flex-col items-center gap-3">
            <button type="button" onClick={onClear} disabled={clearing} className="scene-btn scene-btn-light">
              <T en="Open the invitation" hi="निमंत्रण खोलें" />
            </button>
            {canBlow && mode !== "blocked" && (
              <button type="button" onClick={blow} disabled={clearing || mode === "asking" || mode === "listening"} className="scene-btn">
                <Mic className="h-4 w-4" aria-hidden="true" />
                <T en="Blow it away" hi="फूँककर उड़ाएँ" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
