import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const CANDLE_ROWS = [
  {
    id: 'happy',
    className: 'candle-word-row candle-word-row--happy',
    letters: ['H', 'A', 'P', 'P', 'Y'],
    topColor: '#fff1c9',
    bottomColor: '#ffb7d5',
  },
  {
    id: 'birthday',
    className: 'candle-word-row candle-word-row--birthday',
    letters: ['B', 'I', 'R', 'T', 'H', 'D', 'A', 'Y'],
    topColor: '#ffe8d6',
    bottomColor: '#d4b8ff',
  },
  {
    id: 'pooja',
    className: 'candle-word-row candle-word-row--pooja',
    letters: ['P', 'O', 'O', 'J', 'A'],
    topColor: '#fff4cb',
    bottomColor: '#ff8cc2',
  },
];

/**
 * Renders lit letter candles spelling "HAPPY BIRTHDAY POOJA" with GSAP flame
 * flickering and simultaneous blowout + rising smoke wisps when isLit becomes false.
 */
export default function CandleFlames({ isLit }) {
  const clusterRef = useRef(null);
  const wasLitRef = useRef(isLit);

  useEffect(() => {
    const container = clusterRef.current;
    if (!container) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const flames = gsap.utils.toArray('.candle-flame');
      const halos = gsap.utils.toArray('.candle-flame-halo');
      const smokes = gsap.utils.toArray('.candle-smoke');

      if (isLit) {
        gsap.set(flames, { opacity: 1, scale: 1 });
        gsap.set(halos, { opacity: 0.85, scale: 1 });
        gsap.set(smokes, { opacity: 0, y: 0, scale: 0.8 });

        if (!prefersReducedMotion) {
          flames.forEach((flame, idx) => {
            gsap.to(flame, {
              scaleY: 1.14 + (idx % 3) * 0.05,
              scaleX: 0.88 + (idx % 2) * 0.06,
              rotation: idx % 2 === 0 ? 4 : -4,
              y: -1,
              duration: 0.16 + (idx % 4) * 0.04,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              delay: (idx * 0.05) % 0.3,
            });
          });

          halos.forEach((halo, idx) => {
            gsap.to(halo, {
              scale: 1.18,
              opacity: 0.55,
              duration: 0.32 + (idx % 3) * 0.08,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              delay: (idx * 0.04) % 0.25,
            });
          });
        }
      } else if (wasLitRef.current && !isLit) {
        if (prefersReducedMotion) {
          gsap.set([flames, halos], { opacity: 0, scale: 0 });
        } else {
          // Extinguish all candle flames simultaneously
          gsap.to(flames, {
            scaleY: 0.15,
            scaleX: 0.4,
            opacity: 0,
            duration: 0.34,
            ease: 'power2.in',
          });

          gsap.to(halos, {
            scale: 0.3,
            opacity: 0,
            duration: 0.38,
            ease: 'power2.out',
          });

          // Release gentle smoke wisps rising from every wick
          smokes.forEach((smoke, idx) => {
            gsap.fromTo(
              smoke,
              { opacity: 0, y: 0, x: 0, scale: 0.65 },
              {
                keyframes: [
                  { opacity: 0.85, y: -12, x: idx % 2 === 0 ? 4 : -4, scale: 1.15, duration: 0.45 },
                  { opacity: 0.45, y: -28, x: idx % 2 === 0 ? -5 : 5, scale: 1.65, duration: 0.6 },
                  { opacity: 0, y: -44, x: idx % 2 === 0 ? 6 : -6, scale: 2.1, duration: 0.65 },
                ],
                delay: 0.12 + (idx % 5) * 0.03,
                ease: 'power1.out',
              }
            );
          });
        }
      }
    }, clusterRef);

    wasLitRef.current = isLit;
    return () => ctx.revert();
  }, [isLit]);

  return (
    <div
      ref={clusterRef}
      className="candles-cluster"
      aria-label="Lit birthday candles spelling HAPPY BIRTHDAY POOJA"
    >
      {CANDLE_ROWS.map((row) => (
        <div key={row.id} className={row.className}>
          {row.letters.map((letter, idx) => (
            <div key={`${row.id}-${idx}`} className="letter-candle">
              <div className="candle-flame-box" aria-hidden="true">
                <div className="candle-flame-halo" />
                <div className="candle-flame" />
                <div className="candle-smoke" />
              </div>
              <div className="candle-wick" aria-hidden="true" />
              <div
                className="candle-letter-body"
                style={{
                  '--candle-top': row.topColor,
                  '--candle-bottom': row.bottomColor,
                }}
              >
                {letter}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
