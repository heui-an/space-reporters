import { useState, useEffect, useRef } from 'react';

/**
 * trigger가 true가 되는 순간 0 → target까지 카운트업.
 * 한 번만 실행되고 이후엔 멈춤.
 */
export function useCountUp(target, duration = 1800, trigger = false) {
  const [count, setCount] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (!trigger || started.current) return;
    started.current = true;

    const startTime = performance.now();
    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * target));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [trigger, target, duration]);

  return count;
}
