import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const MAGIC_BIRTHDAY = '03-12-2005';

const CONFETTI_COLORS = [
  '#ff69a8',
  '#ff9ec7',
  '#c59bf7',
  '#a57ee8',
  '#ffd6e8',
  '#ffe59e',
  '#ffffff',
];

/**
 * Formats user input progressively into DD-MM-YYYY while respecting backspace
 * and manual hyphen entry.
 */
function formatBirthdayInput(nextRaw, prevValue) {
  const digits = nextRaw.replace(/\D/g, '').slice(0, 8);
  const isDeleting = nextRaw.length < prevValue.length;

  if (!isDeleting && nextRaw.endsWith('-') && (digits.length === 2 || digits.length === 4)) {
    if (digits.length === 2) return `${digits}-`;
    return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-`;
  }

  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4)}`;
}

/**
 * Validates format (DD-MM-YYYY + real calendar date) before checking the magic birthday.
 */
function validateBirthday(rawValue) {
  const value = rawValue.trim();

  if (!value) {
    return {
      ok: false,
      message: 'Please enter your special date first! 🎀',
    };
  }

  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  if (!match) {
    return {
      ok: false,
      message: 'Please enter a valid date in DD-MM-YYYY format 🌸',
    };
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const parsed = new Date(year, month - 1, day);

  const isRealDate =
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day;

  if (!isRealDate) {
    return {
      ok: false,
      message: 'Please enter a valid date in DD-MM-YYYY format 🌸',
    };
  }

  if (value !== MAGIC_BIRTHDAY) {
    return {
      ok: false,
      message: "Oops! That's not the magic date. Try again! 💗",
    };
  }

  return {
    ok: true,
    message: 'Yay! You unlocked your birthday surprise! 🎉',
  };
}

export default function BirthdayLogin({ onUnlock }) {
  const [dateValue, setDateValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'error' | 'success', text: string }
  const [isUnlocking, setIsUnlocking] = useState(false);

  const cardRef = useRef(null);
  const heartStageRef = useRef(null);
  const heartVisualRef = useRef(null);
  const inputRef = useRef(null);
  const feedbackRef = useRef(null);
  const celebrationRef = useRef(null);
  const transitionTimerRef = useRef(null);

  // Initial card entrance + gentle heartbeat animation
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, scale: 0.9, y: 26 },
        { opacity: 1, scale: 1, y: 0, duration: 0.85, ease: 'power3.out' }
      );

      gsap.fromTo(
        '.stagger-item',
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
          delay: 0.16,
          ease: 'power2.out',
        }
      );

      // Subtle, organic double-beat pulse on the hero heart
      const beatTl = gsap.timeline({ repeat: -1, repeatDelay: 1.25 });
      beatTl
        .to(heartVisualRef.current, { scale: 1.045, duration: 0.18, ease: 'power1.out' })
        .to(heartVisualRef.current, { scale: 1, duration: 0.2, ease: 'power1.inOut' })
        .to(heartVisualRef.current, { scale: 1.028, duration: 0.16, ease: 'power1.out' })
        .to(heartVisualRef.current, { scale: 1, duration: 0.28, ease: 'power1.inOut' });
    }, cardRef);

    return () => {
      ctx.revert();
    };
  }, []);

  // Cleanup any pending redirect timeout on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Animate feedback banner when it appears or updates
  useEffect(() => {
    if (!feedback || !feedbackRef.current) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    gsap.fromTo(
      feedbackRef.current,
      { opacity: 0, y: -6, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(1.8)' }
    );
  }, [feedback]);

  const handleFocus = () => {
    setIsFocused(true);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && heartStageRef.current) {
      gsap.to(heartStageRef.current, {
        scale: 1.055,
        duration: 0.35,
        ease: 'back.out(1.7)',
        overwrite: 'auto',
      });
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && heartStageRef.current && !isUnlocking) {
      gsap.to(heartStageRef.current, {
        scale: 1,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  };

  const handleChange = (e) => {
    if (isUnlocking) return;
    const formatted = formatBirthdayInput(e.target.value, dateValue);
    setDateValue(formatted);

    // Clear existing error gracefully as soon as the user edits the field
    if (feedback?.type === 'error') {
      setFeedback(null);
    }
  };

  const triggerErrorShake = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !heartStageRef.current) return;

    gsap.fromTo(
      heartStageRef.current,
      { x: 0 },
      {
        keyframes: [
          { x: -8, duration: 0.06 },
          { x: 8, duration: 0.06 },
          { x: -6, duration: 0.06 },
          { x: 6, duration: 0.06 },
          { x: -3, duration: 0.05 },
          { x: 0, duration: 0.06 },
        ],
        ease: 'power2.inOut',
      }
    );
  };

  const launchCelebrationBurst = () => {
    const layer = celebrationRef.current;
    const heartEl = heartStageRef.current;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!layer || !heartEl || prefersReducedMotion) return;

    const rect = heartEl.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;
    const totalPieces = 42;

    for (let i = 0; i < totalPieces; i += 1) {
      const piece = document.createElement('div');
      const isHeart = i % 3 === 0;
      const isDot = i % 3 === 1;
      const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];

      if (isHeart) {
        piece.className = 'burst-piece css-heart';
        piece.style.setProperty('--heart-size', `${10 + (i % 4) * 4}px`);
        piece.style.setProperty('--heart-color', color);
      } else if (isDot) {
        piece.className = 'burst-piece confetti-dot';
        piece.style.background = color;
        piece.style.boxShadow = `0 0 10px ${color}`;
      } else {
        piece.className = 'burst-piece confetti-ribbon';
        piece.style.background = color;
      }

      layer.appendChild(piece);

      const angle = (Math.PI * 2 * i) / totalPieces + (Math.random() - 0.5) * 0.4;
      const velocity = 110 + Math.random() * 210;
      const destX = originX + Math.cos(angle) * velocity;
      const destY = originY + Math.sin(angle) * velocity - 65 + Math.random() * 140;

      gsap.fromTo(
        piece,
        {
          x: originX,
          y: originY,
          scale: 0.2,
          opacity: 1,
          rotation: isHeart ? -45 : Math.random() * 180,
        },
        {
          x: destX,
          y: destY,
          scale: 0.9 + Math.random() * 0.5,
          opacity: 0,
          rotation: (isHeart ? -45 : 0) + (Math.random() - 0.5) * 320,
          duration: 1.05 + Math.random() * 0.55,
          ease: 'power3.out',
          onComplete: () => {
            piece.remove();
          },
        }
      );
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isUnlocking) return;

    const result = validateBirthday(dateValue);
    if (!result.ok) {
      setFeedback({ type: 'error', text: result.message });
      triggerErrorShake();
      inputRef.current?.focus();
      return;
    }

    setIsUnlocking(true);
    setFeedback({ type: 'success', text: result.message });

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && heartStageRef.current) {
      gsap.to(heartStageRef.current, {
        scale: 1.12,
        duration: 0.42,
        ease: 'back.out(2)',
        yoyo: true,
        repeat: 1,
      });
    }

    launchCelebrationBurst();

    transitionTimerRef.current = setTimeout(() => {
      if (!prefersReducedMotion && cardRef.current) {
        gsap.to(cardRef.current, {
          opacity: 0,
          scale: 0.94,
          y: -18,
          duration: 0.45,
          ease: 'power2.in',
          onComplete: () => {
            onUnlock();
          },
        });
      } else {
        onUnlock();
      }
    }, 1350);
  };

  const isError = feedback?.type === 'error';

  return (
    <>
      <div ref={celebrationRef} className="celebration-layer" aria-hidden="true" />

      <main className="birthday-stage">
        <div className="login-shell">
          <section
            ref={cardRef}
            className="login-card"
            aria-labelledby="birthday-login-heading"
          >
            <div className="card-badge stagger-item">
              <span>A Little Birthday Surprise 🎀</span>
            </div>

            <h1 id="birthday-login-heading" className="card-title stagger-item">
              Hey Birthday Girl!
            </h1>

            <p className="card-subtitle stagger-item">
              Before entering your birthday wonderland, let&apos;s verify something special...
            </p>

            <form
              className="birthday-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <label htmlFor="birthday-date-input" className="heart-input-label stagger-item">
                Enter Your Birthday
              </label>

              <div
                ref={heartStageRef}
                className={[
                  'heart-stage',
                  'stagger-item',
                  isFocused ? 'is-focused' : '',
                  isError ? 'is-error' : '',
                  isUnlocking ? 'is-unlocked' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <div className="heart-aura" aria-hidden="true" />

                <div ref={heartVisualRef} className="heart-visual" aria-hidden="true">
                  <div className="heart-border-shape" />
                  <div className="heart-fill-shape" />
                </div>

                <div className="heart-input-slot">
                  {!isFocused && !isUnlocking && !dateValue && (
                    <span className="heart-input-beacon" aria-hidden="true" />
                  )}
                  <input
                    ref={inputRef}
                    id="birthday-date-input"
                    name="birthday"
                    type="text"
                    inputMode="numeric"
                    enterKeyHint="done"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={10}
                    required
                    value={dateValue}
                    onChange={handleChange}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    placeholder="DD-MM-YYYY"
                    aria-invalid={isError ? 'true' : 'false'}
                    aria-describedby={feedback ? 'birthday-feedback' : 'birthday-format-hint'}
                    className="heart-date-input"
                    disabled={isUnlocking}
                  />
                  <span id="birthday-format-hint" className="heart-format-hint">
                    {!isFocused && !isUnlocking && !dateValue && (
                      <span className="tap-blink-dot" aria-hidden="true" />
                    )}
                    <span>DD-MM-YYYY</span>
                  </span>
                </div>
              </div>

              <div className="feedback-slot" aria-live="polite" role="status">
                {feedback && (
                  <div
                    ref={feedbackRef}
                    id="birthday-feedback"
                    className={`feedback-pill ${
                      feedback.type === 'error'
                        ? 'feedback-pill--error'
                        : 'feedback-pill--success'
                    }`}
                  >
                    <span>{feedback.text}</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="unlock-btn stagger-item"
                disabled={isUnlocking}
              >
                {isUnlocking ? 'Opening Your Wonderland... ✨' : 'Unlock Your Surprise ✨'}
              </button>

              <p className="card-footnote stagger-item">
                Press Enter or tap the button when you&apos;re ready 🌷
              </p>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}
