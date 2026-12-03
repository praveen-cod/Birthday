import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import donationBgm from '../assets/audio/donation-bgm.mp3';
import donationPhoto1 from '../assets/donate/donation-1.webp';
import donationPhoto2 from '../assets/donate/donation-2.webp';

const DONATION_PHOTOS = [
  {
    id: 'donation-1',
    src: donationPhoto1,
    alt: 'Food donation celebration photo 1',
    caption: 'Sharing Warm Meals 🍽️',
  },
  {
    id: 'donation-2',
    src: donationPhoto2,
    alt: 'Food donation celebration photo 2',
    caption: 'Smiles That Matter 💝',
  },
];

const DONATION_MESSAGE =
  'On your special day, I wanted to do something meaningful in your name. Instead of celebrating only with wishes and gifts, I chose to share happiness by donating food to two homeless people. Their smiles made this day even more special. This little act of kindness is my birthday gift to you, Pooja. May your life always be filled with happiness, love, and countless reasons to smile. Happy Birthday once again! ❤️';

const BURST_COLORS = ['#ff5c9e', '#ffb8d6', '#c59bf7', '#ffe299', '#ffffff'];

/**
 * Final Surprise Gift Box component:
 * - Closed state: floating pastel gift box with ribbon, bow & heart emblem.
 * - Opening animation: GSAP lid/bow lift + sparkle & floating heart burst.
 * - Revealed state: displays the two real donation photos, heartfelt message, and Exit button.
 */
export default function GiftBoxSurprise({ onExit }) {
  // 'closed' | 'opening' | 'open'
  const [boxState, setBoxState] = useState('closed');

  const pageRef = useRef(null);
  const closedSceneRef = useRef(null);
  const triggerRef = useRef(null);
  const lidGroupRef = useRef(null);
  const revealedRef = useRef(null);
  const burstLayerRef = useRef(null);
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

  // Silent-UI infinite looping background music until Exit is clicked or unmounted
  useEffect(() => {
    const audio = new Audio(donationBgm);
    audio.preload = 'auto';
    audio.loop = true;
    audio.volume = 0;
    audioRef.current = audio;

    let isMounted = true;
    audio
      .play()
      .then(() => {
        if (!isMounted) {
          audio.pause();
          return;
        }
        rampVolume(audio, 0, 0.85, 1000);
      })
      .catch(() => {
        // Will start on gift-box tap if direct page load blocked autoplay
      });

    return () => {
      isMounted = false;
      clearFade();
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
    };
  }, [clearFade, rampVolume]);

  const launchGiftBurst = useCallback(() => {
    const layer = burstLayerRef.current;
    const boxEl = triggerRef.current;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!layer || !boxEl || prefersReducedMotion) return;

    const rect = boxEl.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height * 0.42;

    for (let i = 0; i < 40; i += 1) {
      const piece = document.createElement('div');
      const kind = i % 3;
      const color = BURST_COLORS[i % BURST_COLORS.length];

      if (kind === 0) {
        piece.className = 'burst-piece css-heart';
        piece.style.setProperty('--heart-size', `${10 + (i % 4) * 3}px`);
        piece.style.setProperty('--heart-color', color);
      } else if (kind === 1) {
        piece.className = 'burst-piece confetti-dot';
        piece.style.background = color;
        piece.style.boxShadow = `0 0 10px ${color}`;
      } else {
        piece.className = 'burst-piece confetti-ribbon';
        piece.style.background = color;
      }

      layer.appendChild(piece);

      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.5;
      const speed = 130 + Math.random() * 230;

      gsap.fromTo(
        piece,
        {
          x: ox,
          y: oy,
          scale: 0.25,
          opacity: 1,
          rotation: kind === 0 ? -45 : 0,
        },
        {
          x: ox + Math.cos(angle) * speed,
          y: oy + Math.sin(angle) * speed + 75,
          scale: 1,
          opacity: 0,
          rotation: (kind === 0 ? -45 : 0) + (Math.random() - 0.5) * 300,
          duration: 1.2 + Math.random() * 0.55,
          ease: 'power2.out',
          onComplete: () => piece.remove(),
        }
      );
    }
  }, []);

  // State 1: Initial entrance & gentle floating animation for the closed gift box
  useEffect(() => {
    if (boxState !== 'closed') return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !closedSceneRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        closedSceneRef.current,
        { opacity: 0, y: 24, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' }
      );

      gsap.to(triggerRef.current, {
        y: -12,
        duration: 1.7,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });

      gsap.to('.gift-aura-glow', {
        scale: 1.12,
        opacity: 0.85,
        duration: 1.5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    }, closedSceneRef);

    return () => ctx.revert();
  }, [boxState]);

  // State 2: Coordinated opening timeline (StrictMode-safe inside useEffect)
  useEffect(() => {
    if (boxState !== 'opening') return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !closedSceneRef.current) {
      setBoxState('open');
      return undefined;
    }

    let transitioned = false;
    const finishOpening = () => {
      if (transitioned) return;
      transitioned = true;
      setBoxState('open');
    };

    const safetyTimer = setTimeout(finishOpening, 1600);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finishOpening });

      tl.to(triggerRef.current, {
        y: 0,
        scaleY: 0.92,
        scaleX: 1.05,
        duration: 0.16,
        ease: 'power2.out',
      })
        .to(triggerRef.current, {
          scaleY: 1.04,
          scaleX: 0.97,
          duration: 0.16,
          ease: 'back.out(2)',
        })
        .call(launchGiftBurst)
        .to(
          lidGroupRef.current,
          {
            y: -86,
            rotation: -16,
            opacity: 0,
            duration: 0.65,
            ease: 'power3.out',
          },
          0.28
        )
        .to(
          closedSceneRef.current,
          {
            opacity: 0,
            scale: 0.94,
            y: -16,
            duration: 0.42,
            ease: 'power2.in',
          },
          0.92
        );
    }, closedSceneRef);

    return () => {
      clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, [boxState, launchGiftBurst]);

  // State 3: Animate revealed donation photos, letter card & Exit button cleanly
  useEffect(() => {
    if (boxState !== 'open' || !revealedRef.current) return undefined;

    window.scrollTo({ top: 0, behavior: 'smooth' });

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { clearProps: 'opacity,transform' },
      });

      tl.from('.gift-reveal-header', {
        opacity: 0,
        y: 18,
        duration: 0.55,
        ease: 'power3.out',
      })
        .from(
          '.donation-frame',
          {
            opacity: 0,
            y: 26,
            scale: 0.92,
            duration: 0.72,
            stagger: 0.16,
            ease: 'back.out(1.35)',
          },
          '-=0.25'
        )
        .from(
          '.donation-letter-card',
          {
            opacity: 0,
            y: 20,
            duration: 0.65,
            ease: 'power2.out',
          },
          '-=0.3'
        )
        .from(
          '.exit-btn',
          {
            opacity: 0,
            y: 12,
            scale: 0.94,
            duration: 0.48,
            ease: 'back.out(1.6)',
          },
          '-=0.25'
        );
    }, revealedRef);

    return () => ctx.revert();
  }, [boxState]);

  const handleOpenGift = () => {
    if (boxState !== 'closed') return;
    setBoxState('opening');

    const audio = audioRef.current;
    if (audio && audio.paused) {
      audio.loop = true;
      audio
        .play()
        .then(() => {
          rampVolume(audio, 0, 0.85, 900);
        })
        .catch(() => {
          // Ignore playback errors in restricted environments
        });
    }
  };

  const handleExitClick = () => {
    const audio = audioRef.current;
    const stopAudioAndExit = () => {
      clearFade();
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      onExit();
    };

    if (audio && !audio.paused) {
      rampVolume(audio, audio.volume, 0, 350);
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !pageRef.current) {
      stopAudioAndExit();
      return;
    }

    gsap.to(pageRef.current, {
      opacity: 0,
      scale: 0.97,
      duration: 0.4,
      ease: 'power2.in',
      onComplete: stopAudioAndExit,
    });
  };

  return (
    <>
      <div ref={burstLayerRef} className="celebration-layer" aria-hidden="true" />

      <main ref={pageRef} className="gift-page">
        {boxState !== 'open' ? (
          <section
            ref={closedSceneRef}
            className="gift-closed-scene"
            aria-labelledby="gift-box-heading"
          >
            <h1 id="gift-box-heading" className="gift-heading">
              One Last Surprise for You, Pooja! 💝
            </h1>

            <button
              ref={triggerRef}
              type="button"
              className="gift-box-trigger"
              onClick={handleOpenGift}
              disabled={boxState === 'opening'}
              aria-label="Open your birthday gift box"
            >
              <div className="gift-aura-glow" aria-hidden="true" />

              <div className="gift-box-3d">
                <div ref={lidGroupRef} className="gift-lid-group">
                  <div className="gift-bow" aria-hidden="true">
                    <div className="gift-bow-loop gift-bow-loop--left" />
                    <div className="gift-bow-loop gift-bow-loop--right" />
                    <div className="gift-bow-knot" />
                  </div>
                  <div className="gift-lid">
                    <div className="gift-lid-ribbon" />
                  </div>
                </div>

                <div className="gift-base">
                  <div className="gift-ribbon-vertical" aria-hidden="true" />
                  <div className="gift-ribbon-horizontal" aria-hidden="true" />
                  <div className="gift-heart-emblem" aria-hidden="true">
                    <div className="css-heart" />
                  </div>
                </div>
              </div>
            </button>

            <p className="gift-instruction">
              <span className="tap-blink-dot" aria-hidden="true" />
              <span>Tap the gift box to open your surprise!</span>
            </p>
          </section>
        ) : (
          <section
            ref={revealedRef}
            className="gift-revealed-stage"
            aria-labelledby="gift-revealed-heading"
          >
            <header className="gift-reveal-header">
              <div className="card-badge">
                <span>A Meaningful Birthday Gift 💝</span>
              </div>
              <h1 id="gift-revealed-heading" className="gift-heading">
                Sharing Happiness in Your Name, Pooja! ❤️
              </h1>
            </header>

            <div className="donation-photos-grid">
              {DONATION_PHOTOS.map((photo) => (
                <figure key={photo.id} className="donation-frame">
                  <div className="donation-img-wrap">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      className="donation-img"
                      loading="eager"
                    />
                  </div>
                  <figcaption className="donation-frame-caption">{photo.caption}</figcaption>
                </figure>
              ))}
            </div>

            <article className="donation-letter-card" aria-label="Birthday donation message">
              <h2 className="donation-letter-title">My Birthday Gift to You 🎀</h2>
              <p className="donation-letter-body">{DONATION_MESSAGE}</p>
            </article>

            <button
              type="button"
              className="exit-btn"
              onClick={handleExitClick}
            >
              <span>Exit 💗</span>
            </button>
          </section>
        )}
      </main>
    </>
  );
}
