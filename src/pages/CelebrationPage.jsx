import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import BirthdayCake from '../components/BirthdayCake';
import ConfettiCelebration from '../components/ConfettiCelebration';
import Countdown from '../components/Countdown';

/**
 * Page 3: Interactive Birthday Cake Countdown (15 -> 0), simultaneous candle blowout
 * with smoke wisps, celebration blast, and smooth transition to Page 4 (Photo Gallery).
 */
export default function CelebrationPage() {
  const navigate = useNavigate();

  // 'counting' | 'blowout' | 'celebrating'
  const [phase, setPhase] = useState('counting');
  const [candlesLit, setCandlesLit] = useState(true);

  const pageRef = useRef(null);
  const contentRef = useRef(null);
  const dimOverlayRef = useRef(null);
  const celebrationCardRef = useRef(null);
  const sequenceTlRef = useRef(null);
  const hasNavigatedRef = useRef(false);

  // Initial page header entrance
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !contentRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cake-header',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' }
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // Animate celebration headline card once blowout transitions to celebrating
  useEffect(() => {
    if (phase !== 'celebrating' || !celebrationCardRef.current) return undefined;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const tween = gsap.fromTo(
      celebrationCardRef.current,
      { opacity: 0, scale: 0.82, y: 18 },
      { opacity: 1, scale: 1, y: 0, duration: 0.72, ease: 'back.out(1.7)' }
    );

    return () => tween.kill();
  }, [phase]);

  // Cleanup master timeline on unmount
  useEffect(() => {
    return () => {
      sequenceTlRef.current?.kill();
    };
  }, []);

  const navigateOnce = useCallback(() => {
    if (hasNavigatedRef.current) return;
    hasNavigatedRef.current = true;
    navigate('/gallery');
  }, [navigate]);

  const handleCountdownComplete = useCallback(() => {
    if (sequenceTlRef.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tl = gsap.timeline();
    sequenceTlRef.current = tl;

    // 1. Brief dramatic pause at 0, then dim background & blow out all candles
    tl.to({}, { duration: 0.45 })
      .to(
        dimOverlayRef.current,
        {
          opacity: prefersReducedMotion ? 0.5 : 1,
          duration: 0.55,
          ease: 'power2.inOut',
        },
        0.45
      )
      .call(
        () => {
          setPhase('blowout');
          setCandlesLit(false);
        },
        null,
        0.65
      )
      // 2. After smoke rises, brighten background & trigger celebration blast
      .to(
        dimOverlayRef.current,
        {
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
        },
        1.75
      )
      .call(
        () => {
          setPhase('celebrating');
        },
        null,
        1.8
      )
      // 3. Hold celebration message, then smoothly fade out and transition to Page 4
      .to(
        contentRef.current,
        {
          opacity: 0,
          scale: 0.96,
          y: -18,
          duration: prefersReducedMotion ? 0.2 : 0.65,
          ease: 'power2.in',
          onComplete: navigateOnce,
        },
        5.6
      );
  }, [navigateOnce]);

  return (
    <main ref={pageRef} className="cake-page">
      <div ref={dimOverlayRef} className="celebration-dim-overlay" aria-hidden="true" />
      <ConfettiCelebration active={phase === 'celebrating'} />

      <div ref={contentRef} className="cake-page-content">
        <header className="cake-header">
          <h1 className="cake-main-title">It&apos;s Cake Time, Pooja! 🎂</h1>
          <p className="cake-subtitle">
            Make a wish... something magical is about to happen!
          </p>
        </header>

        <div className="countdown-banner-slot">
          {phase !== 'celebrating' ? (
            <Countdown initialSeconds={15} onComplete={handleCountdownComplete} />
          ) : (
            <div
              ref={celebrationCardRef}
              className="celebration-message-card"
              role="status"
              aria-live="polite"
            >
              <h2 className="celebration-title">HAPPY BIRTHDAY, POOJA! 🎉</h2>
              <p className="celebration-subtitle">
                May your day be filled with happiness and unforgettable memories!
              </p>
            </div>
          )}
        </div>

        <BirthdayCake candlesLit={candlesLit} />
      </div>
    </main>
  );
}
