import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const CLICK_COLORS = ['#ef233c', '#ff4d6d', '#ffeaa7', '#e0c3fc', '#ffffff'];
const GALAXY_COLORS = [
  { color: '#ffffff', glow: 'rgba(255, 255, 255, 0.95)' },
  { color: '#ffeaa7', glow: 'rgba(255, 224, 130, 0.9)' },
  { color: '#ffd1e3', glow: 'rgba(255, 174, 212, 0.9)' },
  { color: '#d8c2ff', glow: 'rgba(202, 168, 255, 0.9)' },
  { color: '#ff8fa3', glow: 'rgba(255, 112, 146, 0.85)' },
];
const HEART_TAIL_COLORS = [
  { color: '#ff3b5c', glow: 'rgba(255, 59, 92, 0.72)' },
  { color: '#ff7aa2', glow: 'rgba(255, 122, 162, 0.68)' },
  { color: '#f3b8ff', glow: 'rgba(220, 152, 255, 0.68)' },
  { color: '#ffd6e5', glow: 'rgba(255, 214, 229, 0.72)' },
];

/**
 * Custom red heart cursor for desktop fine-pointer devices.
 * Leaves a Milky Way galaxy nebula + twinkling star + falling-hearts tail while moving,
 * and bursts tiny red hearts & sparkles on click. Disabled on touch devices.
 */
export default function HeartCursor() {
  const [enabled, setEnabled] = useState(false);
  const followerRef = useRef(null);
  const burstLayerRef = useRef(null);

  useEffect(() => {
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updatePointerMode = () => {
      const isTouch = 'ontouchstart' in window && navigator.maxTouchPoints > 0 && !pointerQuery.matches;
      setEnabled(pointerQuery.matches && !isTouch);
    };

    updatePointerMode();
    pointerQuery.addEventListener('change', updatePointerMode);
    return () => pointerQuery.removeEventListener('change', updatePointerMode);
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('has-heart-cursor');
      return undefined;
    }

    document.body.classList.add('has-heart-cursor');
    const follower = followerRef.current;
    const burstLayer = burstLayerRef.current;
    if (!follower) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.set(follower, { opacity: 0, x: -100, y: -100, scale: 1 });

    const moveX = gsap.quickTo(follower, 'x', {
      duration: prefersReducedMotion ? 0.01 : 0.14,
      ease: 'power3.out',
    });
    const moveY = gsap.quickTo(follower, 'y', {
      duration: prefersReducedMotion ? 0.01 : 0.14,
      ease: 'power3.out',
    });

    let lastX = 0;
    let lastTrailX = -999;
    let lastTrailY = -999;
    let lastTrailTime = 0;
    let trailIndex = 0;

    const spawnMilkyGalaxyTail = (clientX, clientY) => {
      if (prefersReducedMotion || !burstLayer) return;

      const palette = GALAXY_COLORS[trailIndex % GALAXY_COLORS.length];

      // 1. Soft Milky Way nebula glow puff every other step
      if (trailIndex % 2 === 0) {
        const nebula = document.createElement('div');
        nebula.className = 'galaxy-nebula';
        nebula.style.setProperty('--g-size', `${22 + (trailIndex % 3) * 6}px`);
        nebula.style.setProperty('--g-glow', palette.glow);
        burstLayer.appendChild(nebula);

        gsap.fromTo(
          nebula,
          { x: clientX, y: clientY, scale: 0.55, opacity: 0.55 },
          {
            x: clientX + (Math.random() - 0.5) * 14,
            y: clientY + 14 + Math.random() * 14,
            scale: 1.45,
            opacity: 0,
            duration: 0.72,
            ease: 'power1.out',
            onComplete: () => nebula.remove(),
          }
        );
      }

      // 2. Twinkling galaxy star + milky stardust cluster
      for (let i = 0; i < 2; i += 1) {
        const isStar = i === 0;
        const starPalette = GALAXY_COLORS[(trailIndex + i) % GALAXY_COLORS.length];
        const starNode = document.createElement('div');

        if (isStar) {
          starNode.className = 'galaxy-star';
          starNode.style.setProperty('--g-size', `${8 + (trailIndex % 4) * 2}px`);
          starNode.style.setProperty('--g-color', starPalette.color);
        } else {
          starNode.className = 'galaxy-dust';
          starNode.style.setProperty('--g-size', `${2.5 + (trailIndex % 3) * 1.3}px`);
          starNode.style.setProperty('--g-color', starPalette.color);
          starNode.style.setProperty('--g-glow', starPalette.glow);
        }

        burstLayer.appendChild(starNode);

        const sx = (Math.random() - 0.5) * 22;
        const sy = (Math.random() - 0.5) * 14;
        const fallY = 24 + Math.random() * 38;
        const driftX = (Math.random() - 0.5) * 24;

        gsap.fromTo(
          starNode,
          {
            x: clientX + sx,
            y: clientY + sy,
            scale: isStar ? 0.95 : 1,
            opacity: 0.95,
            rotation: Math.random() * 45,
          },
          {
            x: clientX + sx + driftX,
            y: clientY + sy + fallY,
            scale: 0.12,
            opacity: 0,
            rotation: (Math.random() - 0.5) * 130,
            duration: 0.68 + Math.random() * 0.42,
            ease: 'power1.out',
            onComplete: () => starNode.remove(),
          }
        );
      }

      // 3. Falling tiny hearts drifting down inside the Milky Way tail
      const heartPalette = HEART_TAIL_COLORS[trailIndex % HEART_TAIL_COLORS.length];
      const fallingHeart = document.createElement('div');
      fallingHeart.className = 'galaxy-falling-heart';
      fallingHeart.style.setProperty('--gh-size', `${6 + (trailIndex % 3) * 1.5}px`);
      fallingHeart.style.setProperty('--gh-color', heartPalette.color);
      fallingHeart.style.setProperty('--gh-glow', heartPalette.glow);
      burstLayer.appendChild(fallingHeart);

      const hx = (Math.random() - 0.5) * 18;
      const hy = (Math.random() - 0.5) * 8;
      const heartFall = 36 + Math.random() * 36;
      const swayX = (Math.random() - 0.5) * 28;

      gsap.fromTo(
        fallingHeart,
        {
          x: clientX + hx,
          y: clientY + hy,
          scale: 0.85,
          opacity: 0.92,
          rotation: -45 + (Math.random() - 0.5) * 18,
        },
        {
          x: clientX + hx + swayX,
          y: clientY + hy + heartFall,
          scale: 0.3,
          opacity: 0,
          rotation: -45 + (Math.random() - 0.5) * 54,
          duration: 0.82 + Math.random() * 0.38,
          ease: 'power1.inOut',
          onComplete: () => fallingHeart.remove(),
        }
      );

      trailIndex += 1;
    };

    const handlePointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;

      gsap.to(follower, { opacity: 1, duration: 0.15, overwrite: 'auto' });
      moveX(e.clientX);
      moveY(e.clientY);

      if (!prefersReducedMotion) {
        const deltaX = e.clientX - lastX;
        const clampedTilt = Math.max(-14, Math.min(14, deltaX * 0.65));
        gsap.to(follower, {
          rotation: clampedTilt,
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        });

        const now = performance.now();
        const dist = Math.hypot(e.clientX - lastTrailX, e.clientY - lastTrailY);
        if (dist >= 8 && now - lastTrailTime >= 22) {
          spawnMilkyGalaxyTail(e.clientX, e.clientY);
          lastTrailX = e.clientX;
          lastTrailY = e.clientY;
          lastTrailTime = now;
        }
      }

      lastX = e.clientX;
    };

    const handlePointerOver = (e) => {
      const interactive = e.target.closest('button, input, a, [role="button"]');
      gsap.to(follower, {
        scale: interactive ? 1.25 : 1,
        duration: 0.22,
        ease: 'back.out(2)',
        overwrite: 'auto',
      });
    };

    const handlePointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;

      gsap.fromTo(
        follower,
        { scale: 0.85 },
        { scale: 1.18, duration: 0.24, ease: 'back.out(2)', yoyo: true, repeat: 1 }
      );

      if (prefersReducedMotion || !burstLayer) return;

      const particleCount = 8;
      for (let i = 0; i < particleCount; i += 1) {
        const particle = document.createElement('div');
        const isHeart = i % 2 === 0;
        particle.className = `cursor-particle ${
          isHeart ? 'cursor-particle--heart' : 'cursor-particle--sparkle'
        }`;
        const color = CLICK_COLORS[i % CLICK_COLORS.length];
        particle.style.background = color;
        if (!isHeart) {
          particle.style.boxShadow = `0 0 8px ${color}`;
        }

        burstLayer.appendChild(particle);

        const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.45;
        const distance = 20 + Math.random() * 24;
        const targetX = e.clientX + Math.cos(angle) * distance;
        const targetY = e.clientY + Math.sin(angle) * distance - 8;

        gsap.fromTo(
          particle,
          {
            x: e.clientX - 4,
            y: e.clientY - 4,
            scale: 0.4,
            opacity: 1,
            rotation: isHeart ? -45 : 0,
          },
          {
            x: targetX,
            y: targetY,
            scale: isHeart ? 1.05 : 1.2,
            opacity: 0,
            rotation: isHeart ? -45 + (Math.random() - 0.5) * 40 : 90,
            duration: 0.55 + Math.random() * 0.2,
            ease: 'power2.out',
            onComplete: () => {
              particle.remove();
            },
          }
        );
      }
    };

    const handlePointerLeave = () => {
      gsap.to(follower, { opacity: 0, duration: 0.2 });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerover', handlePointerOver, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      document.body.classList.remove('has-heart-cursor');
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerover', handlePointerOver);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="heart-cursor-root" aria-hidden="true">
      <div ref={burstLayerRef} />
      <div ref={followerRef} className="heart-cursor-follower">
        <div className="heart-cursor-shape" />
      </div>
    </div>
  );
}
