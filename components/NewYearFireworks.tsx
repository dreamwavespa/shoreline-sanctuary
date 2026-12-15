import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import styles from "./NewYearFireworks.module.css";

const bursts = [
  { x: 25, y: 45, color: "#ffe09b", delay: 0 },
  { x: 72, y: 37, color: "#9cf0eb", delay: 820 },
  { x: 48, y: 33, color: "#e5b4ff", delay: 1660 },
  { x: 78, y: 61, color: "#ffd5ac", delay: 2490 },
];

function createSound(context: AudioContext) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.ceil(rate * 3.7), rate);
  const samples = buffer.getChannelData(0);
  for (const { delay } of bursts) {
    const start = Math.round(delay * rate / 1000);
    let low = 0;
    for (let i = 0; i < rate * 0.75; i++) {
      const t = i / rate;
      const noise = Math.random() * 2 - 1;
      low += 0.038 * (noise - low);
      const envelope = Math.min(1, t * 240) * Math.exp(-8 * t);
      const crackle = Math.random() < 0.035 ? noise * Math.exp(-5 * t) : 0;
      samples[start + i] = (low * 0.7 + noise * 0.065) * envelope + 0.06 * crackle;
    }
  }
  return buffer;
}

export function useFireworksSound() {
  const audio = useRef<AudioContext | null>(null);
  const source = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => () => {
    source.current?.stop();
    if (audio.current) void audio.current.close().catch(() => {});
    source.current = null;
    audio.current = null;
  }, []);

  function prepare() {
    try {
      const context = audio.current ?? new AudioContext();
      audio.current = context;
      void context.resume().catch(() => {});
    } catch {
      // The visual display and spoken status are available without Web Audio.
    }
  }

  const stop = useCallback(() => {
    source.current?.stop();
    source.current = null;
  }, []);

  const play = useCallback((volume = 1) => {
    const context = audio.current;
    if (!context || context.state !== "running" || volume <= 0) return;
    stop();
    const player = context.createBufferSource();
    player.buffer = createSound(context);
    const gain = context.createGain();
    gain.gain.value = volume;
    player.connect(gain).connect(context.destination);
    player.onended = () => {
      player.disconnect();
      gain.disconnect();
      if (source.current === player) source.current = null;
    };
    source.current = player;
    player.start();
  }, [stop]);

  return { prepare, stop, play };
}

export default function Fireworks() {
  return <div className={styles.sky} aria-hidden="true">
    {bursts.map(({ x, y, color, delay }) => <span key={delay} className={styles.burst}
      style={{ left: x + "%", top: y + "%", "--color": color, "--delay": delay + "ms" } as CSSProperties}>
      {Array.from({ length: 12 }, (_, index) => <i key={index} className={styles.spark}
        style={{ "--angle": index * 30 + "deg", "--distance": (index % 2 ? 26 : 39) + "px" } as CSSProperties} />)}
    </span>)}
  </div>;
}
