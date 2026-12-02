import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import CandleFlames from './CandleFlames';

const TOP_SPRINKLES = [
  { left: '14%', top: '34%', color: '#ff85b3' },
  { left: '28%', top: '58%', color: '#b794f4' },
  { left: '46%', top: '32%', color: '#7dd3fc' },
  { left: '64%', top: '56%', color: '#fbbf24' },
  { left: '82%', top: '38%', color: '#ff85b3' },
];

const MID_SPRINKLES = [
  { left: '8%', top: '28%', color: '#fff8e7' },
  { left: '20%', top: '70%', color: '#a78bfa' },
  { left: '40%', top: '22%', color: '#7dd3fc' },
  { left: '60%', top: '74%', color: '#fde047' },
  { left: '78%', top: '26%', color: '#ffffff' },
  { left: '90%', top: '64%', color: '#93c5fd' },
];

const BOTTOM_SPRINKLES = [
  { left: '7%', top: '32%', color: '#ff9ec7' },
  { left: '17%', top: '72%', color: '#ffffff' },
  { left: '34%', top: '24%', color: '#fde047' },
  { left: '50%', top: '74%', color: '#ff85b3' },
  { left: '68%', top: '26%', color: '#ffffff' },
  { left: '82%', top: '70%', color: '#fda4af' },
  { left: '91%', top: '36%', color: '#fde047' },
];

function RosettesRow({ count, color, topRim = false }) {
  return (
    <div className={`cake-rosettes-row ${topRim ? 'cake-rosettes-row--top-rim' : ''}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <span
          key={idx}
          className="cake-rosette"
          style={{ '--rosette-color': color }}
        />
      ))}
    </div>
  );
}

/**
 * Large 3D-style 3-tier pastel birthday cake with piped rosettes, colorful sprinkles,
 * glowing candle aura, and big stylish letter candles placed top-to-bottom:
 * - First (Top tier): HAPPY
 * - Second (Middle tier): BIRTHDAY
 * - Last (Bottom tier): POOJA
 */
export default function BirthdayCake({ candlesLit }) {
  const cakeRef = useRef(null);
  const auraRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !cakeRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cakeRef.current,
        { opacity: 0, y: 36, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 0.95, ease: 'back.out(1.25)' }
      );
    }, cakeRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!auraRef.current) return undefined;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (candlesLit) {
      if (prefersReducedMotion) {
        gsap.set(auraRef.current, { opacity: 0.85, scale: 1 });
        return undefined;
      }

      const tween = gsap.to(auraRef.current, {
        opacity: 0.95,
        scale: 1.08,
        duration: 1.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      return () => tween.kill();
    }

    gsap.to(auraRef.current, {
      opacity: 0.08,
      scale: 0.85,
      duration: 0.45,
      ease: 'power2.out',
    });
    return undefined;
  }, [candlesLit]);

  return (
    <div ref={cakeRef} className="cake-stage">
      <div ref={auraRef} className="candle-ambient-glow" aria-hidden="true" />

      {/* First (Top) Tier Candles: HAPPY */}
      <CandleFlames
        word="HAPPY"
        topColor="#fff4cb"
        bottomColor="#ffb7d5"
        className="candle-word-row--happy candle-word-row--top-crown"
        isLit={candlesLit}
      />

      <div className="cake-tiers-stack">
        {/* Top Cream-Ivory Tier */}
        <div className="cake-tier cake-tier--top">
          <RosettesRow count={7} color="#ffd8e9" topRim />
          {TOP_SPRINKLES.map((dot, idx) => (
            <span
              key={idx}
              className="cake-sprinkle"
              style={{ left: dot.left, top: dot.top, background: dot.color }}
              aria-hidden="true"
            />
          ))}
          <RosettesRow count={8} color="#ffc2dd" />
        </div>

        {/* Second (Middle) Pastel Pink Tier with BIRTHDAY Candles */}
        <div className="cake-tier cake-tier--mid">
          {MID_SPRINKLES.map((dot, idx) => (
            <span
              key={idx}
              className="cake-sprinkle"
              style={{ left: dot.left, top: dot.top, background: dot.color }}
              aria-hidden="true"
            />
          ))}
          <CandleFlames
            word="BIRTHDAY"
            topColor="#ffe8d6"
            bottomColor="#d4b8ff"
            className="candle-word-row--tier candle-word-row--birthday"
            isLit={candlesLit}
          />
          <RosettesRow count={10} color="#ffe3f0" />
        </div>

        {/* Last (Bottom) Pastel Lavender-Blue Tier with POOJA Candles */}
        <div className="cake-tier cake-tier--bottom">
          {BOTTOM_SPRINKLES.map((dot, idx) => (
            <span
              key={idx}
              className="cake-sprinkle"
              style={{ left: dot.left, top: dot.top, background: dot.color }}
              aria-hidden="true"
            />
          ))}
          <CandleFlames
            word="POOJA"
            topColor="#fff4cb"
            bottomColor="#ff8cc2"
            className="candle-word-row--tier candle-word-row--pooja"
            isLit={candlesLit}
          />
          <RosettesRow count={12} color="#ffc9e2" />
        </div>

        {/* Porcelain Platter & Stand */}
        <div className="cake-platter" aria-hidden="true" />
        <div className="cake-stand-pedestal" aria-hidden="true" />
      </div>
    </div>
  );
}
