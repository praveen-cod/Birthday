import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const DEFAULT_REACTIONS = {
  1: 'Honesty is always appreciated! Always room to grow together 🌸',
  2: 'Thank you for being real! Every little step counts 🌷',
  3: 'Solid & sweet! Glad we share good vibes 😊',
  4: 'Aww, that makes me smile so much! 💗',
  5: '5 out of 5?! Best friend vibes forever! ✨',
};

const SPARKLE_COLORS = ['#ffd15c', '#ff70aa', '#c698f6', '#ffffff'];

/**
 * Reusable 1-to-5 interactive star rating component with GSAP bounce,
 * sparkle bursts on selection, hover preview, and friendly reaction captions.
 */
export default function StarRating({
  value = 0,
  onChange,
  reactions = DEFAULT_REACTIONS,
}) {
  const [hoverValue, setHoverValue] = useState(0);

  const starBtnRefs = useRef([]);
  const reactionRef = useRef(null);
  const sparkleLayerRef = useRef(null);

  const displayCount = hoverValue || value;

  useEffect(() => {
    if (!value || !reactionRef.current) return undefined;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const tween = gsap.fromTo(
      reactionRef.current,
      { opacity: 0, y: 6, scale: 0.94 },
      { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: 'back.out(1.7)' }
    );

    return () => tween.kill();
  }, [value]);

  const spawnStarSparkles = (targetEl) => {
    const layer = sparkleLayerRef.current;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!layer || !targetEl || prefersReducedMotion) return;

    const rect = targetEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    for (let i = 0; i < 8; i += 1) {
      const dot = document.createElement('div');
      dot.className = 'burst-piece confetti-dot';
      const color = SPARKLE_COLORS[i % SPARKLE_COLORS.length];
      dot.style.background = color;
      dot.style.boxShadow = `0 0 10px ${color}`;
      layer.appendChild(dot);

      const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.35;
      const dist = 26 + Math.random() * 26;

      gsap.fromTo(
        dot,
        { x: cx - 4, y: cy - 4, scale: 0.4, opacity: 1 },
        {
          x: cx + Math.cos(angle) * dist,
          y: cy + Math.sin(angle) * dist,
          scale: 1.15,
          opacity: 0,
          duration: 0.55 + Math.random() * 0.15,
          ease: 'power2.out',
          onComplete: () => dot.remove(),
        }
      );
    }
  };

  const handleSelect = (rating) => {
    onChange(rating);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion) {
      const selectedNodes = starBtnRefs.current.slice(0, rating).filter(Boolean);
      gsap.fromTo(
        selectedNodes,
        { scale: 0.78 },
        {
          scale: 1.2,
          duration: 0.2,
          stagger: 0.04,
          ease: 'back.out(2.2)',
          yoyo: true,
          repeat: 1,
          overwrite: 'auto',
        }
      );

      spawnStarSparkles(starBtnRefs.current[rating - 1]);
    }
  };

  const starVisualRow = Array.from({ length: 5 }, (_, idx) => (idx < value ? '⭐' : '☆')).join(' ');

  return (
    <div className="star-rating-wrap">
      <div ref={sparkleLayerRef} className="star-sparkle-layer" aria-hidden="true" />

      {/* Shared SVG gradient definition for active golden stars */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <linearGradient id="starGoldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffe074" />
            <stop offset="55%" stopColor="#ffbc42" />
            <stop offset="100%" stopColor="#ff7da8" />
          </linearGradient>
        </defs>
      </svg>

      <div
        className="star-buttons-row"
        role="radiogroup"
        aria-label="Rate from 1 to 5 stars"
        onMouseLeave={() => setHoverValue(0)}
      >
        {[1, 2, 3, 4, 5].map((num, idx) => {
          const isActive = num <= displayCount;
          const isChecked = num === value;

          return (
            <button
              key={num}
              ref={(el) => {
                starBtnRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isChecked}
              aria-label={`${num} out of 5 stars`}
              className={`star-btn ${isActive ? 'is-active' : ''}`}
              onMouseEnter={() => setHoverValue(num)}
              onClick={() => handleSelect(num)}
            >
              <svg
                className="star-svg"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  className={isActive ? 'star-path-active' : 'star-path-neutral'}
                  d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          );
        })}
      </div>

      <div className="star-summary-line" aria-hidden="true">
        {value > 0 ? starVisualRow : '☆ ☆ ☆ ☆ ☆'}
      </div>

      <p className="star-caption">
        {value > 0
          ? `You selected ${value} out of 5 ${value === 1 ? 'star' : 'stars'}!`
          : 'Tap a star to choose your rating ✨'}
      </p>

      <div className="star-reaction-slot" aria-live="polite">
        {value > 0 && (
          <div ref={reactionRef} className="star-reaction-pill">
            <span>{reactions[value]}</span>
          </div>
        )}
      </div>
    </div>
  );
}
