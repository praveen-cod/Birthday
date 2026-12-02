import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const MAX_PLAYBACK_SECONDS = 30;
const TARGET_VOLUME = 0.85;
const AUDIO_SRC = '/assets/Yen%20Endral%20Un%20Pirantha%20Naal.mp3';

export const POOJA_PHOTOS = [
  {
    id: 'photo-1',
    src: '/photo/Screenshot%202026-12-02%20120858.png',
    alt: 'Pooja birthday memory 1',
    caption: 'Pure Joy ✨',
    sticker: '🎀',
    rotation: -4,
  },
  {
    id: 'photo-2',
    src: '/photo/Screenshot%202026-12-02%20120912.png',
    alt: 'Pooja birthday memory 2',
    caption: 'Sweetest Smile 💗',
    sticker: '🌸',
    rotation: 3.5,
  },
  {
    id: 'photo-3',
    src: '/photo/Screenshot%202026-12-02%20120930.png',
    alt: 'Pooja birthday memory 3',
    caption: 'Lovely Moments 🌸',
    sticker: '✨',
    rotation: 2.5,
  },
  {
    id: 'photo-4',
    src: '/photo/Screenshot%202026-12-02%20121000.png',
    alt: 'Pooja birthday memory 4',
    caption: 'Birthday Girl 💖',
    sticker: '🦋',
    rotation: -3.5,
  },
];

const BURST_COLORS = ['#ff69a8', '#ffb8d6', '#c59bf7', '#ffe299', '#ffffff'];

function formatSeconds(sec) {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
}

/**
 * Reusable 4-photo scrapbook gallery with GSAP center-burst reveal animation,
 * integrated 30-second birthday melody player + visualizer, and bottom-right continue CTA.
 */
export default function PhotoGallery({ photos = POOJA_PHOTOS, onContinue }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [effectiveDuration, setEffectiveDuration] = useState(MAX_PLAYBACK_SECONDS);

  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const musicWrapRef = useRef(null);
  const gridRef = useRef(null);
  const cardRefs = useRef([]);
  const closingRef = useRef(null);
  const continueRef = useRef(null);
  const burstLayerRef = useRef(null);

  const audioRef = useRef(null);
  const fadeIntervalRef = useRef(null);
  const stoppedAtCapRef = useRef(false);

  const clearFadeInterval = useCallback(() => {
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
  }, []);

  const fadeAudioVolume = useCallback(
    (audio, fromVol, toVol, durationMs, onDone) => {
      clearFadeInterval();
      const steps = Math.max(1, Math.round(durationMs / 40));
      let step = 0;
      audio.volume = Math.max(0, Math.min(1, fromVol));

      fadeIntervalRef.current = setInterval(() => {
        step += 1;
        const progress = Math.min(1, step / steps);
        const nextVol = fromVol + (toVol - fromVol) * progress;
        audio.volume = Math.max(0, Math.min(1, nextVol));

        if (progress >= 1) {
          clearFadeInterval();
          onDone?.();
        }
      }, 40);
    },
    [clearFadeInterval]
  );

  // Initialize HTML Audio API & attempt autoplay once on mount
  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.preload = 'auto';
    audio.volume = 0;
    audioRef.current = audio;

    let isMounted = true;
    let isFadingOut = false;

    const handleLoadedMetadata = () => {
      if (!isMounted) return;
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setEffectiveDuration(Math.min(audio.duration, MAX_PLAYBACK_SECONDS));
      }
    };

    const handleTimeUpdate = () => {
      if (!isMounted) return;
      const cap =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? Math.min(audio.duration, MAX_PLAYBACK_SECONDS)
          : MAX_PLAYBACK_SECONDS;

      setCurrentTime(Math.min(audio.currentTime, cap));

      // Smooth fade-out 1.6s before the 30-second cap (when track >= 30s)
      if (cap >= MAX_PLAYBACK_SECONDS && audio.currentTime >= MAX_PLAYBACK_SECONDS - 1.6 && !isFadingOut) {
        isFadingOut = true;
        fadeAudioVolume(audio, audio.volume, 0, 1400);
      }

      if (audio.currentTime >= MAX_PLAYBACK_SECONDS && !stoppedAtCapRef.current) {
        stoppedAtCapRef.current = true;
        clearFadeInterval();
        audio.pause();
        audio.volume = 0;
        setIsPlaying(false);
        setCurrentTime(cap);
      }
    };

    const handleEnded = () => {
      if (!isMounted) return;
      clearFadeInterval();
      setIsPlaying(false);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    // Attempt autoplay as soon as gallery opens
    audio
      .play()
      .then(() => {
        if (!isMounted) {
          audio.pause();
          return;
        }
        setIsPlaying(true);
        setAutoplayBlocked(false);
        fadeAudioVolume(audio, 0, TARGET_VOLUME, 1200);
      })
      .catch(() => {
        if (!isMounted) return;
        setIsPlaying(false);
        setAutoplayBlocked(true);
      });

    return () => {
      isMounted = false;
      clearFadeInterval();
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
    };
  }, [clearFadeInterval, fadeAudioVolume]);

  const handleToggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      clearFadeInterval();
      audio.pause();
      setIsPlaying(false);
      return;
    }

    // If audio reached the 30s cap or ended naturally, start cleanly from 0
    if (stoppedAtCapRef.current || audio.ended || audio.currentTime >= effectiveDuration - 0.15) {
      audio.currentTime = 0;
      stoppedAtCapRef.current = false;
      setCurrentTime(0);
    }

    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        setAutoplayBlocked(false);
        fadeAudioVolume(audio, 0.08, TARGET_VOLUME, 900);
      })
      .catch(() => {
        setAutoplayBlocked(true);
      });
  };

  // GSAP Center-Burst Reveal Animation for all 4 Polaroid photos
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = cardRefs.current.filter(Boolean);
    const grid = gridRef.current;

    if (prefersReducedMotion || !grid || cards.length === 0) {
      cards.forEach((card, idx) => {
        gsap.set(card, {
          opacity: 1,
          scale: 1,
          x: 0,
          y: 0,
          rotation: photos[idx]?.rotation ?? 0,
        });
      });
      return undefined;
    }

    const launchCenterSparkles = () => {
      const layer = burstLayerRef.current;
      if (!layer) return;
      const gridRect = grid.getBoundingClientRect();
      const cx = gridRect.left + gridRect.width / 2;
      const cy = gridRect.top + gridRect.height / 2;

      for (let i = 0; i < 28; i += 1) {
        const piece = document.createElement('div');
        const isHeart = i % 2 === 0;
        const color = BURST_COLORS[i % BURST_COLORS.length];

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
        const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.35;
        const dist = 100 + Math.random() * 190;

        gsap.fromTo(
          piece,
          { x: cx, y: cy, scale: 0.25, opacity: 1, rotation: isHeart ? -45 : 0 },
          {
            x: cx + Math.cos(angle) * dist,
            y: cy + Math.sin(angle) * dist,
            scale: 1,
            opacity: 0,
            rotation: isHeart ? -45 + (Math.random() - 0.5) * 60 : 120,
            duration: 1.05 + Math.random() * 0.45,
            ease: 'power2.out',
            onComplete: () => piece.remove(),
          }
        );
      }
    };

    const ctx = gsap.context(() => {
      // Soft page header & music player entrance
      gsap.fromTo(
        [headerRef.current, musicWrapRef.current],
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.72, stagger: 0.12, ease: 'power3.out' }
      );

      // Compute offsets from each card's resting slot back to the grid center
      const gridRect = grid.getBoundingClientRect();
      const centerX = gridRect.left + gridRect.width / 2;
      const centerY = gridRect.top + gridRect.height / 2;

      cards.forEach((card, idx) => {
        const rect = card.getBoundingClientRect();
        const cardCx = rect.left + rect.width / 2;
        const cardCy = rect.top + rect.height / 2;
        gsap.set(card, {
          x: centerX - cardCx,
          y: centerY - cardCy,
          scale: 0.32,
          opacity: 0,
          rotation: (idx - 1.5) * 5,
        });
      });

      const tl = gsap.timeline({ delay: 0.32 });

      tl.call(launchCenterSparkles)
        .to(cards, {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          rotation: (idx) => photos[idx]?.rotation ?? 0,
          duration: 1.02,
          stagger: 0.05,
          ease: 'back.out(1.45)',
        })
        .fromTo(
          closingRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          '-=0.25'
        )
        .fromTo(
          continueRef.current,
          { opacity: 0, y: 18, scale: 0.92 },
          { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.7)' },
          '-=0.35'
        );
    }, pageRef);

    return () => ctx.revert();
  }, [photos]);

  const handleContinueClick = () => {
    clearFadeInterval();
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !pageRef.current) {
      onContinue();
      return;
    }

    gsap.to(pageRef.current, {
      opacity: 0,
      y: -14,
      duration: 0.38,
      ease: 'power2.in',
      onComplete: onContinue,
    });
  };

  const progressPercent =
    effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;

  return (
    <>
      <div ref={burstLayerRef} className="celebration-layer" aria-hidden="true" />

      <main ref={pageRef} className="gallery-page">
        <header ref={headerRef} className="gallery-header">
          <h1 className="gallery-title">Some Beautiful Moments of You, Pooja! 💗</h1>
          <p className="gallery-subtitle">
            Four pictures, countless memories, and a little birthday surprise!
          </p>
        </header>

        {/* Lovely Music Player & Animated Visualizer */}
        <section
          ref={musicWrapRef}
          className="music-player-wrap"
          aria-label="Birthday background music player"
        >
          <div className="music-player-card">
            <button
              type="button"
              className="music-disc-btn"
              onClick={handleToggleAudio}
              aria-label={isPlaying ? 'Pause birthday music' : 'Play birthday music'}
            >
              <span className={`music-disc-ring ${isPlaying ? 'is-spinning' : ''}`} aria-hidden="true" />
              <span aria-hidden="true">{isPlaying ? '❚❚' : '▶'}</span>
            </button>

            <div className="music-meta">
              <div className="music-title-row">
                <span className="music-song-name">Yen Endral Un Pirantha Naal 🎶</span>
                <span className="music-time-label">
                  {formatSeconds(currentTime)} / {formatSeconds(effectiveDuration)}
                </span>
              </div>
              <div className="music-progress-track" aria-hidden="true">
                <div
                  className="music-progress-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div
              className={`music-visualizer ${isPlaying ? 'is-playing' : ''}`}
              aria-hidden="true"
            >
              <span className="viz-bar" />
              <span className="viz-bar" />
              <span className="viz-bar" />
              <span className="viz-bar" />
              <span className="viz-bar" />
              <span className="viz-bar" />
            </div>
          </div>

          {autoplayBlocked && !isPlaying && (
            <button
              type="button"
              className="autoplay-fallback-btn"
              onClick={handleToggleAudio}
            >
              <span>Play Birthday Music 🎵</span>
            </button>
          )}
        </section>

        {/* Four-Photo Scrapbook Gallery */}
        <section className="scrapbook-stage" aria-label="Pooja's four birthday photographs">
          <div className="scrapbook-brush-backdrop" aria-hidden="true" />
          <div className="scrapbook-clip-badge" aria-hidden="true">
            📎
          </div>
          <div className="scrapbook-floral-badge" aria-hidden="true">
            🌸
          </div>

          <div ref={gridRef} className="polaroid-grid">
            {photos.map((photo, idx) => (
              <figure
                key={photo.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="polaroid-card"
              >
                <div className="washi-tape" aria-hidden="true" />
                <div className="polaroid-photo-frame">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="polaroid-photo"
                    loading="eager"
                  />
                </div>
                <figcaption className="polaroid-caption">{photo.caption}</figcaption>
                <span className="polaroid-sticker" aria-hidden="true">
                  {photo.sticker}
                </span>
              </figure>
            ))}
          </div>

          <div className="scrapbook-ribbon-tag" aria-hidden="true">
            Best Memories 💗
          </div>
        </section>

        <p ref={closingRef} className="gallery-closing-note">
          Hope these moments bring a smile to your face! 💕
        </p>

        <div ref={continueRef} className="continue-btn-anchor">
          <button
            type="button"
            className="continue-surprise-btn"
            onClick={handleContinueClick}
          >
            <span>One More Surprise ✨</span>
            <span className="continue-arrow" aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </main>
    </>
  );
}
