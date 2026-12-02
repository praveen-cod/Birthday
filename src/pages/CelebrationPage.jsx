import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import countdownMusic from '../assets/audio/countdown-music.mp3';
import BirthdayCake from '../components/BirthdayCake';
import ConfettiCelebration from '../components/ConfettiCelebration';
import Countdown from '../components/Countdown';

/**
 * Page 3: Interactive Birthday Cake Countdown (15 -> 0), simultaneous candle blowout
 * with smoke wisps, celebration blast, background countdown music (no visible player),
 * and smooth transition to Page 4 (Photo Gallery).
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
  const audioRef = useRef(null);
  const fadeIntervalRef = useRef(null);

  const clearFade = useCallback(() => {
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  }, []);

  const rampVolume = useCallback(
    (audio, fromVol, toVol, durationMs, onDone) => {
      clearFade();
      const steps = Math.max(1, Math.round(durationMs / 40));
      let step = 0;
      audio.volume = Math.max(0, Math.min(1, fromVol));

      fadeIntervalRef.current = setInterval(() => {
        step += 1;
        const t = Math.min(1, step / steps);
        audio.volume = Math.max(0, Math.min(1, fromVol + (toVol - fromVol) * t));
        if (t >= 1) {
          clearFade();
          onDone?.();
        }
      }, 40);
    },
    [clearFade]
  );

  // Play silent-UI background countdown music automatically on mount
  useEffect(() => {
    const audio = new Audio(countdownMusic);
    audio.preload = 'auto';
    audio.loop = false;
    audio.volume = 0;
    audioRef.current = audio;

    let isMounted = true;
    let interactionBound = false;

    const removeInteractionListeners = () => {
      if (!interactionBound) return;
      interactionBound = false;
      window.removeEventListener('pointerdown', resumeOnFirstGesture);
      window.removeEventListener('keydown', resumeOnFirstGesture);
    };

    const startPlayback = () => {
      if (!isMounted) return;
      audio
        .play()
        .then(() => {
          if (!isMounted) {
            audio.pause();
            return;
          }
          removeInteractionListeners();
          rampVolume(audio, 0, 0.85, 900);
        })
        .catch(() => {
          // If direct visit blocked autoplay, start smoothly on first user interaction
          if (!isMounted || interactionBound) return;
          interactionBound = true;
          window.addEventListener('pointerdown', resumeOnFirstGesture, { passive: true });
          window.addEventListener('keydown', resumeOnFirstGesture, { passive: true });
        });
    };

    function resumeOnFirstGesture() {
      startPlayback();
    }

    startPlayback();

    return () => {
      isMounted = false;
      removeInteractionListeners();
      clearFade();
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
    };
  }, [clearFade, rampVolume]);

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
    clearFade();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    navigate('/gallery');
  }, [clearFade, navigate]);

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
      // 3. Gently fade out countdown music just before transitioning to Page 4
      .call(
        () => {
          const audio = audioRef.current;
          if (audio && !audio.paused) {
            rampVolume(audio, audio.volume, 0, 650);
          }
        },
        null,
        5.55
      )
      // 4. Hold celebration message, then smoothly fade out and transition to Page 4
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
  }, [navigateOnce, rampVolume]);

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
