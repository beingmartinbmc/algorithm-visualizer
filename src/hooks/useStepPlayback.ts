import { useEffect, useEffectEvent, useState } from 'react';

/** Schedule one frame at a time so a seek, input change or unmount cancels pending work. */
export function useStepPlayback(steps: readonly unknown[], delay: number, onStep?: (index: number) => void) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = Math.max(0, steps.length - 1);
  const notify = useEffectEvent((next: number) => onStep?.(next));

  useEffect(() => {
    if (!playing || index >= last) return;
    const timer = window.setTimeout(() => {
      setIndex(index + 1);
      notify(index + 1);
      if (index + 1 === last) setPlaying(false);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [index, playing, last, delay, steps]);

  function seek(to: number) {
    setPlaying(false);
    setIndex(Math.max(0, Math.min(to, last)));
  }

  function togglePlay() {
    if (index === last) setIndex(0);
    setPlaying(!playing && last > 0);
  }

  return { index, last, playing, setPlaying, seek, togglePlay };
}
