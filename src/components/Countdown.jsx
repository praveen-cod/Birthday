import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Real-time countdown from initialSeconds (15) down to 0 with GSAP number transitions.
 * Fires onComplete strictly once when reaching 0.
 */
export default function Countdown({ initialSeconds = 15, onComplete }) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const numberRef = useRef(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  onCompleteRef.current = onComplete;

  useEffect(() => {
    const intervalId = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (seconds === 0 && !completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current?.();
    }
  }, [seconds]);

  useEffect(() => {
    if (!numberRef.current) return undefined;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const tween = gsap.fromTo(
      numberRef.current,
      { scale: 1.38, opacity: 0.25, y: -6 },
      { scale: 1, opacity: 1, y: 0, duration: 0.42, ease: 'back.out(1.8)' }
    );

    return () => {
      tween.kill();
    };
  }, [seconds]);

  return (
    <div className="countdown-box" aria-live="polite" aria-atomic="true">
      <div className="countdown-ring">
        <span ref={numberRef} className="countdown-number">
          {seconds}
        </span>
      </div>
      <p className="countdown-caption">Get ready for the birthday magic! ✨</p>
    </div>
  );
}
