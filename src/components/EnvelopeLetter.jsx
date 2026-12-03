import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import letterBgm from '../assets/audio/letter-bgm.mp3';

const LETTER_PARAGRAPHS = [
  'Hi pooja first of all whish you Happy Birthday pooja.',
  'Your the only girl na nana irkan.nee the first girl oru ponnu kitta epdi pesnaum epdi behave pananum kathu kudtha girl.You created great impact in my life like how to overcome critical situations,acceptance, konjam love feel.',
  'En life la angel aa vantha girl nee tha in between nama konja naal pesama irunthom ana antha days una miss pana nanum move on pananum nenacha ana una mari oru girl miss pana entha paiyan oda mansum othukathu.',
  'Incase nee en life partner aa varlanalum life long  enaku oru best friend aa irpanu oru request tha.Intha day fulla nee happy aa irkanum pooja.once again Happy birthday pooja.',
];

const LETTER_SIGNATURE = '--- By Praveen';

const SPARKLE_COLORS = ['#ff6da9', '#ff9ec8', '#c59bf7', '#ffd6e8', '#a9c66e', '#ffffff'];

function CornerFlourish({ className }) {
  return (
    <svg
      className={`letter-corner ${className}`}
      width="56"
      height="56"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 46 C10 28, 22 14, 44 10"
        stroke="#a7c46c"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <ellipse cx="16" cy="30" rx="4.5" ry="2.2" transform="rotate(-35 16 30)" fill="#b7d27d" />
      <ellipse cx="26" cy="20" rx="4.5" ry="2.2" transform="rotate(-15 26 20)" fill="#b7d27d" />
      <ellipse cx="22" cy="34" rx="4.2" ry="2" transform="rotate(28 22 34)" fill="#9eb964" />
      <circle cx="44" cy="10" r="3.4" fill="#ffb2d0" />
      <circle cx="49" cy="14" r="3" fill="#ff9cc3" />
      <circle cx="40" cy="15" r="3" fill="#ffc8de" />
      <circle cx="44.5" cy="13.5" r="1.8" fill="#ffe7f0" />
      <path
        d="M12 18 C12 15.5, 15.2 14.8, 16 17 C16.8 14.8, 20 15.5, 20 18 C20 20.6, 16 23.2, 16 23.2 C16 23.2, 12 20.6, 12 18 Z"
        fill="#ff7db2"
      />
    </svg>
  );
}

/**
 * Interactive 3D birthday envelope that opens with a coordinated GSAP timeline
 * and reveals the handwritten cream greeting letter.
 */
export default function EnvelopeLetter({ onContinue }) {
  // 'closed' | 'opening' | 'open'
  const [stage, setStage] = useState('closed');

  const rootRef = useRef(null);
  const sceneRef = useRef(null);
  const wrapRef = useRef(null);
  const shadowRef = useRef(null);
  const sealRef = useRef(null);
  const flapRef = useRef(null);
  const peekLetterRef = useRef(null);
  const letterStageRef = useRef(null);
  const continueRef = useRef(null);
  const burstLayerRef = useRef(null);

  const idleTlRef = useRef(null);
  const openTlRef = useRef(null);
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

  // Prepare silent-UI looping letter BGM on mount and clean up on unmount
  useEffect(() => {
    const audio = new Audio(letterBgm);
    audio.preload = 'auto';
    audio.loop = true;
    audio.volume = 0;
    audioRef.current = audio;

    return () => {
      clearFade();
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
    };
  }, [clearFade]);

  // Initial entrance + gentle bouncing animation for the closed envelope
  useEffect(() => {
    if (stage !== 'closed') return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sceneRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sceneRef.current,
        { opacity: 0, y: 24, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: 'power3.out' }
      );

      idleTlRef.current = gsap.timeline({ repeat: -1, yoyo: true });
      idleTlRef.current
        .to(wrapRef.current, {
          y: -11,
          duration: 1.55,
          ease: 'sine.inOut',
        })
        .to(
          shadowRef.current,
          {
            scaleX: 0.88,
            opacity: 0.68,
            duration: 1.55,
            ease: 'sine.inOut',
          },
          0
        )
        .to(
          '.envelope-thought-bubble',
          {
            y: -5,
            rotation: -4,
            duration: 1.55,
            ease: 'sine.inOut',
          },
          0
        );

      gsap.to(sealRef.current, {
        scale: 1.09,
        duration: 0.9,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });

      // Blinking beacon ring + "Open" cue + dot indicator so she knows to click
      gsap.fromTo(
        '.seal-beacon-ring',
        { scale: 0.75, opacity: 0.9 },
        {
          scale: 1.75,
          opacity: 0,
          duration: 1.25,
          ease: 'power2.out',
          repeat: -1,
        }
      );

      gsap.to('.seal-blink-cue', {
        opacity: 0.25,
        scale: 0.94,
        duration: 0.75,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });

      gsap.to('.tap-blink-dot', {
        opacity: 0.2,
        scale: 0.75,
        duration: 0.75,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [stage]);

  // Animate full greeting letter entrance, staggered paragraphs, signature & bottom CTA
  useEffect(() => {
    if (stage !== 'open') return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !letterStageRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        letterStageRef.current,
        { opacity: 0, scaleY: 0.78, scaleX: 0.92, y: 34, transformOrigin: 'center top' },
        { opacity: 1, scaleY: 1, scaleX: 1, y: 0, duration: 0.85, ease: 'power3.out' }
      );

      gsap.fromTo(
        '.letter-paragraph',
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.18,
          delay: 0.35,
          ease: 'power2.out',
        }
      );

      gsap.fromTo(
        '.letter-signature',
        { opacity: 0, x: -14 },
        {
          opacity: 1,
          x: 0,
          duration: 0.65,
          delay: 1.15,
          ease: 'power2.out',
        }
      );

      if (continueRef.current) {
        gsap.fromTo(
          continueRef.current,
          { opacity: 0, y: 18, scale: 0.92 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            delay: 1.45,
            ease: 'back.out(1.7)',
          }
        );
      }
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [stage]);

  // Cleanup active opening timeline on unmount
  useEffect(() => {
    return () => {
      openTlRef.current?.kill();
    };
  }, []);

  const launchOpenSparkles = () => {
    const layer = burstLayerRef.current;
    const sealEl = sealRef.current;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!layer || !sealEl || prefersReducedMotion) return;

    const rect = sealEl.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;
    const total = 26;

    for (let i = 0; i < total; i += 1) {
      const piece = document.createElement('div');
      const isHeart = i % 2 === 0;
      const color = SPARKLE_COLORS[i % SPARKLE_COLORS.length];

      if (isHeart) {
        piece.className = 'burst-piece css-heart';
        piece.style.setProperty('--heart-size', `${9 + (i % 3) * 4}px`);
        piece.style.setProperty('--heart-color', color);
      } else {
        piece.className = 'burst-piece confetti-dot';
        piece.style.background = color;
        piece.style.boxShadow = `0 0 10px ${color}`;
      }

      layer.appendChild(piece);

      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
      const dist = 70 + Math.random() * 140;
      const destX = originX + Math.cos(angle) * dist;
      const destY = originY + Math.sin(angle) * dist - 55;

      gsap.fromTo(
        piece,
        {
          x: originX,
          y: originY,
          scale: 0.3,
          opacity: 1,
          rotation: isHeart ? -45 : 0,
        },
        {
          x: destX,
          y: destY,
          scale: 1,
          opacity: 0,
          rotation: isHeart ? -45 + (Math.random() - 0.5) * 60 : 90,
          duration: 0.95 + Math.random() * 0.45,
          ease: 'power2.out',
          onComplete: () => piece.remove(),
        }
      );
    }
  };

  const handleOpenEnvelope = () => {
    if (stage !== 'closed') return;
    setStage('opening');

    // Start infinite looping letter BGM immediately on tap (no visible play button)
    const audio = audioRef.current;
    if (audio) {
      audio.loop = true;
      audio.currentTime = 0;
      audio
        .play()
        .then(() => {
          rampVolume(audio, 0, 0.85, 900);
        })
        .catch(() => {
          // Ignore playback rejections in restricted environments
        });
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setStage('open');
      return;
    }

    idleTlRef.current?.kill();
    gsap.killTweensOf([
      wrapRef.current,
      shadowRef.current,
      sealRef.current,
      '.seal-beacon-ring',
      '.seal-blink-cue',
      '.tap-blink-dot',
    ]);
    launchOpenSparkles();

    const tl = gsap.timeline({
      onComplete: () => {
        setStage('open');
      },
    });
    openTlRef.current = tl;

    tl.to(wrapRef.current, { y: 0, duration: 0.25, ease: 'power2.out' })
      .to(
        sealRef.current,
        {
          scale: 1.32,
          duration: 0.16,
          ease: 'back.out(2)',
        },
        0
      )
      .to(
        sealRef.current,
        {
          scale: 0,
          opacity: 0,
          duration: 0.24,
          ease: 'power2.in',
        },
        0.16
      )
      .to(
        flapRef.current,
        {
          rotateX: -178,
          duration: 0.72,
          ease: 'power2.inOut',
        },
        0.24
      )
      .set(flapRef.current, { zIndex: 1 }, 0.58)
      .fromTo(
        peekLetterRef.current,
        { opacity: 0, y: 18, scale: 0.95 },
        {
          opacity: 1,
          y: -96,
          scale: 1.04,
          duration: 0.78,
          ease: 'power3.out',
        },
        0.64
      )
      .to(
        sceneRef.current,
        {
          opacity: 0,
          scale: 0.96,
          y: -18,
          duration: 0.44,
          ease: 'power2.in',
        },
        1.48
      );
  };

  const handleContinueClick = () => {
    const audio = audioRef.current;
    const stopAudioAndContinue = () => {
      clearFade();
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      onContinue();
    };

    if (audio && !audio.paused) {
      rampVolume(audio, audio.volume, 0, 320);
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !letterStageRef.current) {
      stopAudioAndContinue();
      return;
    }

    gsap.to([letterStageRef.current, continueRef.current], {
      opacity: 0,
      y: -14,
      scale: 0.97,
      duration: 0.36,
      ease: 'power2.in',
      onComplete: stopAudioAndContinue,
    });
  };

  return (
    <>
      <div ref={burstLayerRef} className="celebration-layer" aria-hidden="true" />

      <main className="envelope-page">
        {stage !== 'open' ? (
          <section
            ref={sceneRef}
            className="envelope-scene"
            aria-labelledby="envelope-scene-heading"
          >
            <h1 id="envelope-scene-heading" className="envelope-heading">
              A Little Letter For You 💌
            </h1>

            <button
              ref={wrapRef}
              type="button"
              className="envelope-interactive-wrap"
              onClick={handleOpenEnvelope}
              disabled={stage === 'opening'}
              aria-label="Open your birthday envelope"
            >
              {/* Botanical leafy garland, flowers, music notes & heart bubble inspired by the illustration */}
              <div className="envelope-botanicals" aria-hidden="true">
                <div className="envelope-thought-bubble">
                  <div className="css-heart" />
                </div>

                <svg className="envelope-vine-svg" viewBox="0 0 420 290">
                  {/* Right curving botanical vine */}
                  <path
                    d="M 285 26 C 345 78, 368 158, 304 226 C 276 254, 224 268, 178 262"
                    fill="none"
                    stroke="#a9c66e"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  {/* Laurel leaves along right vine */}
                  <g fill="#b9d47f">
                    <ellipse cx="298" cy="40" rx="9" ry="4" transform="rotate(-48 298 40)" />
                    <ellipse cx="322" cy="64" rx="9.5" ry="4.2" transform="rotate(-28 322 64)" />
                    <ellipse cx="340" cy="96" rx="10" ry="4.2" transform="rotate(-8 340 96)" />
                    <ellipse cx="348" cy="130" rx="10" ry="4.2" transform="rotate(14 348 130)" />
                    <ellipse cx="340" cy="166" rx="10" ry="4.2" transform="rotate(34 340 166)" />
                    <ellipse cx="320" cy="200" rx="10" ry="4.2" transform="rotate(52 320 200)" />
                    <ellipse cx="292" cy="230" rx="9.5" ry="4" transform="rotate(68 292 230)" />
                    <ellipse cx="256" cy="252" rx="9.5" ry="4" transform="rotate(82 256 252)" />
                    <ellipse cx="216" cy="262" rx="9" ry="4" transform="rotate(94 216 262)" />
                  </g>

                  {/* Left pink floral sprig */}
                  <path
                    d="M 78 216 C 58 190, 52 162, 56 134"
                    fill="none"
                    stroke="#9eba65"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="55" cy="134" r="6" fill="#ff9ac4" />
                  <circle cx="49" cy="140" r="5" fill="#ffb8d6" />
                  <circle cx="62" cy="140" r="5" fill="#ff84b8" />

                  <path
                    d="M 78 216 C 48 198, 34 182, 26 164"
                    fill="none"
                    stroke="#9eba65"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle cx="25" cy="164" r="5.5" fill="#ff9cc4" />
                  <circle cx="20" cy="170" r="4.5" fill="#ffc4dd" />

                  {/* Bottom-left pastel blossom */}
                  <g transform="translate(114, 240)">
                    <circle cx="0" cy="-11" r="6.5" fill="#ffd6e7" />
                    <circle cx="10.5" cy="-3.5" r="6.5" fill="#ffc7df" />
                    <circle cx="6.5" cy="9" r="6.5" fill="#ffd6e7" />
                    <circle cx="-6.5" cy="9" r="6.5" fill="#ffc7df" />
                    <circle cx="-10.5" cy="-3.5" r="6.5" fill="#ffd6e7" />
                    <circle cx="0" cy="0" r="5" fill="#ff95bf" />
                  </g>

                  {/* Right floral sprig */}
                  <path
                    d="M 332 178 C 360 158, 378 136, 386 110"
                    fill="none"
                    stroke="#9eba65"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="386" cy="108" r="6" fill="#ff8ebc" />
                  <circle cx="392" cy="114" r="5" fill="#ffb8d6" />
                  <circle cx="379" cy="114" r="5" fill="#ff73ad" />

                  {/* Joyful pink burst droplets at top-right */}
                  <ellipse cx="348" cy="40" rx="4" ry="9" transform="rotate(-18 348 40)" fill="#ffadd0" />
                  <ellipse cx="364" cy="48" rx="4" ry="8.5" transform="rotate(14 364 48)" fill="#ff9bc5" />
                  <ellipse cx="372" cy="64" rx="3.8" ry="8" transform="rotate(42 372 64)" fill="#ffb9d7" />

                  {/* Tiny decorative music note */}
                  <path
                    d="M 380 76 L 380 56 L 396 52 L 396 72"
                    fill="none"
                    stroke="#a9c66e"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="376.5" cy="77" r="4" fill="#a9c66e" />
                  <circle cx="392.5" cy="73" r="4" fill="#a9c66e" />
                </svg>
              </div>

              {/* 3D Interactive Envelope */}
              <div className="envelope-box">
                <div className="envelope-back" />

                {/* Preview of cream-pink ruled letter sliding upwards */}
                <div ref={peekLetterRef} className="envelope-peek-letter" aria-hidden="true">
                  <span className="peek-letter-title">A Special Birthday Letter 💗</span>
                  <span className="peek-letter-line">
                    Hi pooja first of all whish you Happy Birthday pooja...
                  </span>
                </div>

                {/* Envelope Front Pocket */}
                <div className="envelope-front">
                  <div className="envelope-pocket-left" />
                  <div className="envelope-pocket-right" />
                  <div className="envelope-pocket-bottom" />
                </div>

                {/* 3D Rotating Flap */}
                <div ref={flapRef} className="envelope-flap-3d">
                  <div className="envelope-flap-face envelope-flap-face--front" />
                  <div className="envelope-flap-face envelope-flap-face--inside" />
                </div>

                {/* Heart-Shaped Seal + Blinking Open Indicator */}
                {stage === 'closed' && (
                  <>
                    <div className="seal-beacon-ring" aria-hidden="true" />
                    <span className="seal-blink-cue" aria-hidden="true">
                      Open
                    </span>
                  </>
                )}

                <div ref={sealRef} className="envelope-heart-seal">
                  <div className="css-heart" />
                </div>
              </div>

              <div ref={shadowRef} className="envelope-ground-shadow" aria-hidden="true" />
            </button>

            <p className="envelope-subtext">
              Someone has something special to tell you... Click to open!
            </p>
            <div className="envelope-tap-pill" aria-hidden="true">
              <span className="tap-blink-dot" />
              <span>Tap the blinking heart seal to open</span>
              <span>✨</span>
            </div>
          </section>
        ) : (
          <section
            ref={letterStageRef}
            className="letter-stage"
            aria-labelledby="special-letter-heading"
          >
            <article className="letter-paper">
              <CornerFlourish className="letter-corner--tl" />
              <CornerFlourish className="letter-corner--tr" />
              <CornerFlourish className="letter-corner--bl" />
              <CornerFlourish className="letter-corner--br" />

              <header className="letter-header">
                <div className="letter-badge">
                  <span>From the Heart 🎀</span>
                </div>
                <h1 id="special-letter-heading" className="letter-title">
                  A Special Birthday Letter 💗
                </h1>
                <div className="letter-divider" aria-hidden="true" />
              </header>

              <div className="letter-scroll-body">
                {LETTER_PARAGRAPHS.map((paragraph, index) => (
                  <p key={index} className="letter-paragraph">
                    {paragraph}
                  </p>
                ))}
              </div>

              <footer className="letter-signature">{LETTER_SIGNATURE}</footer>
            </article>
          </section>
        )}

        {stage === 'open' && (
          <div ref={continueRef} className="continue-btn-anchor">
            <button
              type="button"
              className="continue-surprise-btn"
              onClick={handleContinueClick}
            >
              <span>Continue to Your Surprise ✨</span>
              <span className="continue-arrow" aria-hidden="true">
                →
              </span>
            </button>
          </div>
        )}
      </main>
    </>
  );
}
