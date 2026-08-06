import { useCallback, useRef } from "react";

import type { SfxKind } from "~/types";

type AudioContextCtor = typeof AudioContext;

const audioContextCtor = (): AudioContextCtor | null => {
  const w = window as typeof window & { webkitAudioContext?: AudioContextCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
};

/**
 * Synthesised card sounds — a quarter second of noise, band-passed into
 * riffles and slides, plus a couple of tones for the clicks and thuds.
 * Nothing is fetched, so this costs nothing until the first sound plays.
 */
export function useSfx(enabled: boolean): (kind: SfxKind) => void {
  const ctxRef = useRef<AudioContext | null>(null);
  const noiseRef = useRef<AudioBuffer | null>(null);

  const context = (): AudioContext | null => {
    if (!ctxRef.current) {
      const Ctor = audioContextCtor();
      if (!Ctor) return null;
      try {
        ctxRef.current = new Ctor();
      } catch {
        return null;
      }
      const ctx = ctxRef.current;
      const len = Math.floor(ctx.sampleRate * 0.25);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      noiseRef.current = buffer;
    }
    return ctxRef.current;
  };

  return useCallback(
    (kind: SfxKind) => {
      if (!enabled) return;
      const ctx = context();
      if (!ctx) return;
      if (ctx.state === "suspended") void ctx.resume();

      const t = ctx.currentTime;
      const out = ctx.createGain();
      out.gain.value = 0.5;
      out.connect(ctx.destination);

      const noise = (dur: number, freq: number, q: number, gain: number) => {
        const src = ctx.createBufferSource();
        src.buffer = noiseRef.current;
        src.loop = true;
        const band = ctx.createBiquadFilter();
        band.type = "bandpass";
        band.frequency.value = freq;
        band.Q.value = q;
        const envelope = ctx.createGain();
        envelope.gain.setValueAtTime(gain, t);
        envelope.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(band);
        band.connect(envelope);
        envelope.connect(out);
        src.start(t);
        src.stop(t + dur + 0.02);
      };

      const tone = (
        from: number,
        to: number,
        dur: number,
        gain: number,
        type: OscillatorType = "triangle",
      ) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(from, t);
        osc.frequency.exponentialRampToValueAtTime(to, t + dur);
        const envelope = ctx.createGain();
        envelope.gain.setValueAtTime(gain, t);
        envelope.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(envelope);
        envelope.connect(out);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      };

      switch (kind) {
        case "deal":
          noise(0.1, 2400, 1.1, 0.1);
          break;
        case "riffle":
          noise(0.14, 3200, 0.7, 0.075);
          break;
        case "slide":
          noise(0.16, 1500, 0.6, 0.09);
          break;
        case "pop":
          tone(420, 900, 0.1, 0.07, "square");
          noise(0.05, 3000, 1.4, 0.05);
          break;
        case "thud":
          tone(190, 70, 0.2, 0.16, "sine");
          noise(0.09, 900, 0.8, 0.07);
          break;
        case "ui":
          tone(300, 520, 0.07, 0.05, "square");
          break;
      }
    },
    [enabled],
  );
}
