import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const SCATTERED_HEARTS = [
  { id: 'h1', left: '16%', top: '24%', size: 16, color: '#ff5b9d', delay: 0.1, variant: 'pink' },
  { id: 'h2', left: '24%', top: '44%', size: 13, color: '#ff6ba7', delay: 0.6, variant: 'pink' },
  { id: 'h3', left: '54%', top: '16%', size: 12, color: '#ff6ca8', delay: 0.3, variant: 'pink' },
  { id: 'h4', left: '80%', top: '56%', size: 22, color: '#ff4891', delay: 0.9, variant: 'pink' },
  { id: 'h5', left: '89%', top: '76%', size: 16, color: '#ff61a1', delay: 0.4, variant: 'pink' },
  { id: 'h6', left: '72%', top: '84%', size: 14, color: '#c496f4', delay: 1.1, variant: 'lavender' },
  { id: 'h7', left: '34%', top: '82%', size: 12, color: '#ff8ec0', delay: 0.8, variant: 'soft' },
  { id: 'h8', left: '10%', top: '52%', size: 14, color: '#c89cf5', delay: 1.3, variant: 'lavender' },
];

const SPARKLE_STARS = [
  { id: 's1', left: '18%', top: '16%', size: 16, delay: 0 },
  { id: 's2', left: '32%', top: '26%', size: 11, delay: 0.7 },
  { id: 's3', left: '66%', top: '22%', size: 15, delay: 0.35 },
  { id: 's4', left: '84%', top: '36%', size: 12, delay: 1.05 },
  { id: 's5', left: '22%', top: '74%', size: 14, delay: 0.5 },
  { id: 's6', left: '64%', top: '74%', size: 17, delay: 0.85 },
  { id: 's7', left: '44%', top: '10%', size: 12, delay: 1.2 },
  { id: 's8', left: '92%', top: '52%', size: 13, delay: 0.25 },
];

const BOKEH_DOTS = [
  { id: 'd1', left: '12%', top: '34%', size: 7 },
  { id: 'd2', left: '38%', top: '18%', size: 5 },
  { id: 'd3', left: '74%', top: '42%', size: 8 },
  { id: 'd4', left: '60%', top: '88%', size: 6 },
  { id: 'd5', left: '28%', top: '90%', size: 7 },
  { id: 'd6', left: '86%', top: '24%', size: 5 },
];

/**
 * Dreamy pastel atmosphere layer featuring tethered pink heart balloons
 * (inspired by the reference illustration), floating hearts, and twinkling stars.
 */
export default function FloatingHearts() {
  const layerRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !layerRef.current) return undefined;

    const ctx = gsap.context(() => {
      // Gentle bobbing for the top-right and bottom-left tethered balloon clusters
      gsap.to('.balloon-cluster--top-right', {
        y: -14,
        x: 6,
        rotation: 1.8,
        duration: 4.2,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });

      gsap.to('.balloon-cluster--bottom-left', {
        y: -11,
        x: -5,
        rotation: -2,
        duration: 3.8,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 0.6,
      });

      // Individual subtle sway for the cluster hearts
      gsap.to('.balloon-heart--mid-1', {
        y: -7,
        rotation: -12,
        duration: 2.8,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });

      gsap.to('.balloon-heart--mid-2', {
        y: -9,
        rotation: 14,
        duration: 3.1,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 0.4,
      });

      // Scattered floating hearts
      gsap.utils.toArray('.ambient-heart').forEach((heart, idx) => {
        gsap.to(heart, {
          y: idx % 2 === 0 ? -16 : -12,
          x: idx % 2 === 0 ? 7 : -7,
          rotation: idx % 2 === 0 ? 8 : -8,
          duration: 3.2 + (idx % 4) * 0.65,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          delay: (idx * 0.35) % 2,
        });
      });

      // Twinkling 4-point stars
      gsap.utils.toArray('.sparkle-star').forEach((star, idx) => {
        gsap.fromTo(
          star,
          { scale: 0.72, opacity: 0.45, rotation: 0 },
          {
            scale: 1.18,
            opacity: 1,
            rotation: idx % 2 === 0 ? 22 : -22,
            duration: 1.7 + (idx % 3) * 0.5,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
            delay: idx * 0.28,
          }
        );
      });

      // Soft bokeh dots pulsing gently
      gsap.utils.toArray('.sparkle-dot').forEach((dot, idx) => {
        gsap.to(dot, {
          y: -10,
          opacity: 0.35,
          scale: 0.8,
          duration: 2.6 + (idx % 3) * 0.6,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          delay: idx * 0.4,
        });
      });
    }, layerRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* Soft radial lighting orbs */}
      <div className="ambient-orb ambient-orb--peach" aria-hidden="true" />
      <div className="ambient-orb ambient-orb--pink" aria-hidden="true" />
      <div className="ambient-orb ambient-orb--lavender" aria-hidden="true" />

      <div ref={layerRef} className="floating-layer" aria-hidden="true">
        {/* Top-Right Tethered Heart Balloon Cluster */}
        <div className="balloon-cluster balloon-cluster--top-right">
          <svg className="balloon-string-svg" viewBox="0 0 240 340">
            <path
              className="balloon-string-path"
              d="M 164 132 C 130 198, 70 220, 42 224"
            />
            <path
              className="balloon-string-path"
              d="M 42 198 C 66 238, 92 262, 134 282"
            />
            <path
              className="balloon-string-path"
              d="M 122 178 C 128 232, 114 276, 86 318"
            />
          </svg>

          <div className="balloon-heart-wrap balloon-heart--hero">
            <div className="css-heart" />
          </div>
          <div className="balloon-heart-wrap balloon-heart--mid-1">
            <div className="css-heart" />
          </div>
          <div className="balloon-heart-wrap balloon-heart--mid-2">
            <div className="css-heart" />
          </div>
        </div>

        {/* Bottom-Left Curly-String Heart Balloon Cluster */}
        <div className="balloon-cluster balloon-cluster--bottom-left">
          <svg className="balloon-string-svg" viewBox="0 0 180 240">
            <path
              className="balloon-string-path"
              d="M 118 88 C 154 142, 118 206, 56 184 C 10 166, 20 100, 46 68 C 58 52, 42 28, 34 22"
            />
          </svg>

          <div className="balloon-heart-wrap balloon-heart--left-main">
            <div className="css-heart" />
          </div>
          <div className="balloon-heart-wrap balloon-heart--left-tiny">
            <div className="css-heart" />
          </div>
        </div>

        {/* Delicate Outline Heart Accent */}
        <div
          className="ambient-heart ambient-heart--outline"
          style={{ left: '9%', top: '76%' }}
        >
          <div className="css-heart-outline" />
        </div>

        {/* Scattered Floating Hearts */}
        {SCATTERED_HEARTS.map((heart) => (
          <div
            key={heart.id}
            className={`ambient-heart ambient-heart--${heart.variant}`}
            style={{ left: heart.left, top: heart.top }}
          >
            <div
              className="css-heart"
              style={{
                '--heart-size': `${heart.size}px`,
                '--heart-color': heart.color,
              }}
            />
          </div>
        ))}

        {/* Twinkling Sparkle Stars */}
        {SPARKLE_STARS.map((star) => (
          <div
            key={star.id}
            className="sparkle-star"
            style={{
              left: star.left,
              top: star.top,
              '--star-size': `${star.size}px`,
            }}
          />
        ))}

        {/* Soft Glowing Bokeh Dots */}
        {BOKEH_DOTS.map((dot) => (
          <div
            key={dot.id}
            className="sparkle-dot"
            style={{
              left: dot.left,
              top: dot.top,
              '--dot-size': `${dot.size}px`,
            }}
          />
        ))}
      </div>
    </>
  );
}
