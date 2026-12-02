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
  { left: '10%', top: '36%', color: '#fff8e7' },
  { left: '22%', top: '62%', color: '#a78bfa' },
  { left: '38%', top: '34%', color: '#7dd3fc' },
  { left: '54%', top: '58%', color: '#fde047' },
  { left: '70%', top: '38%', color: '#ffffff' },
  { left: '86%', top: '60%', color: '#93c5fd' },
];

const BOTTOM_SPRINKLES = [
  { left: '8%', top: '40%', color: '#ff9ec7' },
  { left: '19%', top: '66%', color: '#ffffff' },
  { left: '32%', top: '38%', color: '#fde047' },
  { left: '46%', top: '62%', color: '#ff85b3' },
  { left: '60%', top: '36%', color: '#ffffff' },
  { left: '74%', top: '64%', color: '#fda4af' },
  { left: '88%', top: '42%', color: '#fde047' },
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
 * glowing candle aura, and "HAPPY BIRTHDAY POOJA" lit letter candles.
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

      <CandleFlames isLit={candlesLit} />

      <div className="cake-tiers-stack" aria-hidden="true">
        {/* Top Cream-Ivory Tier */}
        <div className="cake-tier cake-tier--top">
          <RosettesRow count={7} color="#ffd8e9" topRim />
          {TOP_SPRINKLES.map((dot, idx) => (
            <span
              key={idx}
              className="cake-sprinkle"
              style={{ left: dot.left, top: dot.top, background: dot.color }}
            />
          ))}
          <RosettesRow count={8} color="#ffc2dd" />
        </div>

        {/* Middle Pastel Pink Tier */}
        <div className="cake-tier cake-tier--mid">
          {MID_SPRINKLES.map((dot, idx) => (
            <span
              key={idx}
              className="cake-sprinkle"
              style={{ left: dot.left, top: dot.top, background: dot.color }}
            />
          ))}
          <RosettesRow count={10} color="#ffe3f0" />
        </div>

        {/* Bottom Pastel Lavender-Blue Tier */}
        <div className="cake-tier cake-tier--bottom">
          {BOTTOM_SPRINKLES.map((dot, idx) => (
            <span
              key={idx}
              className="cake-sprinkle"
              style={{ left: dot.left, top: dot.top, background: dot.color }}
            />
          ))}
          <RosettesRow count={12} color="#ffc9e2" />
        </div>

        {/* Porcelain Platter & Stand */}
        <div className="cake-platter" />
        <div className="cake-stand-pedestal" />
      </div>
    </div>
  );
}
