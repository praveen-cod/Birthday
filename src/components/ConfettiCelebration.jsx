import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const CONFETTI_COLORS = [
  '#ff6da9',
  '#ffb2d5',
  '#c59bf7',
  '#9ec8ff',
  '#ffe184',
  '#ffd1b3',
  '#ffffff',
];

const BALLOON_STYLES = [
  { left: '6%', w: 60, h: 74, tint: 'rgba(255, 168, 206, 0.72)', edge: 'rgba(240, 108, 168, 0.8)' },
  { left: '14%', w: 48, h: 60, tint: 'rgba(182, 224, 248, 0.72)', edge: 'rgba(126, 192, 232, 0.8)' },
  { left: '23%', w: 66, h: 82, tint: 'rgba(255, 202, 168, 0.74)', edge: 'rgba(238, 152, 114, 0.82)' },
  { left: '34%', w: 52, h: 64, tint: 'rgba(214, 182, 248, 0.74)', edge: 'rgba(176, 134, 232, 0.82)' },
  { left: '64%', w: 56, h: 70, tint: 'rgba(255, 242, 182, 0.74)', edge: 'rgba(234, 204, 108, 0.8)' },
  { left: '74%', w: 64, h: 78, tint: 'rgba(255, 255, 255, 0.76)', edge: 'rgba(218, 204, 232, 0.82)' },
  { left: '83%', w: 52, h: 64, tint: 'rgba(216, 180, 246, 0.72)', edge: 'rgba(178, 132, 224, 0.82)' },
  { left: '91%', w: 60, h: 74, tint: 'rgba(255, 174, 212, 0.74)', edge: 'rgba(238, 118, 174, 0.8)' },
];

/**
 * Celebration blast layer: launches colorful confetti, stars, hearts, and translucent
 * glossy pastel balloons upward across the viewport using GSAP.
 */
export default function ConfettiCelebration({ active }) {
  const layerRef = useRef(null);

  useEffect(() => {
    if (!active || !layerRef.current) return undefined;

    const layer = layerRef.current;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const createdNodes = [];
    const ctx = gsap.context(() => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // 1. Confetti & Sparkle Burst from left, right, and center
      const origins = [
        { x: vw * 0.5, y: vh * 0.45 },
        { x: vw * 0.18, y: vh * 0.65 },
        { x: vw * 0.82, y: vh * 0.65 },
      ];

      for (let i = 0; i < 66; i += 1) {
        const piece = document.createElement('div');
        const origin = origins[i % origins.length];
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        const kind = i % 4;

        if (kind === 0) {
          piece.className = 'burst-piece css-heart';
          piece.style.setProperty('--heart-size', `${10 + (i % 3) * 4}px`);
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
        createdNodes.push(piece);

        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const speed = 180 + Math.random() * 340;
        const dx = origin.x + Math.cos(angle) * speed;
        const dy = origin.y + Math.sin(angle) * speed + 240 + Math.random() * 180;

        gsap.fromTo(
          piece,
          {
            x: origin.x,
            y: origin.y,
            scale: 0.25,
            opacity: 1,
            rotation: kind === 0 ? -45 : Math.random() * 180,
          },
          {
            x: dx,
            y: dy,
            scale: 0.9 + Math.random() * 0.45,
            opacity: 0,
            rotation: (kind === 0 ? -45 : 0) + (Math.random() - 0.5) * 520,
            duration: 2.1 + Math.random() * 1.1,
            delay: Math.floor(i / 24) * 0.16,
            ease: 'power2.out',
          }
        );
      }

      // 2. Translucent Glossy Pastel Balloons floating upward
      BALLOON_STYLES.forEach((cfg, idx) => {
        const balloon = document.createElement('div');
        balloon.className = 'glossy-balloon';
        balloon.style.left = cfg.left;
        balloon.style.setProperty('--balloon-w', `${cfg.w}px`);
        balloon.style.setProperty('--balloon-h', `${cfg.h}px`);
        balloon.style.setProperty('--balloon-tint', cfg.tint);
        balloon.style.setProperty('--balloon-edge', cfg.edge);

        layer.appendChild(balloon);
        createdNodes.push(balloon);

        gsap.fromTo(
          balloon,
          {
            y: 0,
            x: 0,
            opacity: 0,
            rotation: idx % 2 === 0 ? -5 : 5,
          },
          {
            y: -(vh + 260),
            x: idx % 2 === 0 ? 28 : -28,
            opacity: 0.95,
            rotation: idx % 2 === 0 ? 7 : -7,
            duration: 3.4 + (idx % 3) * 0.45,
            delay: (idx % 4) * 0.14,
            ease: 'power1.out',
          }
        );
      });
    }, layerRef);

    return () => {
      ctx.revert();
      createdNodes.forEach((node) => node.remove());
    };
  }, [active]);

  return <div ref={layerRef} className="celebration-blast-layer" aria-hidden="true" />;
}
