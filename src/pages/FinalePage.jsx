import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import QuizQuestion from '../components/QuizQuestion';

const FRIENDSHIP_QUESTIONS = [
  {
    id: 'friendship-rating',
    category: 'Friendship Rating',
    shortTitle: 'My Friendship',
    prompt: 'How would you rate my friendship? ⭐',
    reactions: {
      1: 'Thank you for being honest! Always happy to be a better friend 🌸',
      2: 'Appreciate your honesty! Wishing you smiles every day 🌷',
      3: 'Nice and sweet! Glad we have good moments together 😊',
      4: 'Aww, that makes me genuinely happy! 💗',
      5: '5 stars?! You just made my whole day! ✨',
    },
  },
  {
    id: 'trust-level',
    category: 'Trust Level',
    shortTitle: 'Trust Level',
    prompt: 'How much do you trust me as a friend? 💗',
    reactions: {
      1: 'Trust takes time and care — thank you for sharing honestly 🌷',
      2: 'Grateful for your honesty, Pooja! Always wishing you well 🌸',
      3: 'Thank you! I will always respect your space and trust 😊',
      4: 'Means so much to know you feel safe and comfortable 💗',
      5: 'Full trust! Promise to always keep your secrets safe 🫶✨',
    },
  },
  {
    id: 'understanding',
    category: 'Understanding',
    shortTitle: 'Understanding',
    prompt: 'How well do you think I understand you? 😊',
    reactions: {
      1: 'Still learning every day — thanks for telling me honestly 🌸',
      2: 'Good to know! Always ready to listen better 🌷',
      3: 'Glad we understand each other pretty well! 😊',
      4: 'Happy to hear that! Always trying to get your vibe 💗',
      5: 'Bestie telepathy unlocked! ✨',
    },
  },
  {
    id: 'support-care',
    category: 'Support & Care',
    shortTitle: 'Support & Care',
    prompt: 'How much can you count on me whenever you need support? 🫶',
    reactions: {
      1: 'Whenever you ever need a hand, I am still only a call away 🌸',
      2: 'Thank you for being candid — always wishing you strength 🌷',
      3: 'Always happy to show up and cheer you on 😊',
      4: 'Always got your back whenever you need me! 💗',
      5: '24/7 best-friend support squad, always here for you! 🫶✨',
    },
  },
  {
    id: 'friendship-memories',
    category: 'Friendship Memories',
    shortTitle: 'Our Memories',
    prompt: 'How special do you think our friendship and memories are? ✨',
    reactions: {
      1: 'Every chapter teaches us something meaningful 🌸',
      2: 'Wishing you many wonderful memories ahead 🌷',
      3: 'Definitely lots of nice memories to smile back on 😊',
      4: 'So glad those memories are special to you too! 💗',
      5: 'Unforgettable memories forever — happy birthday, Pooja! 🎉✨',
    },
  },
];

const CELEBRATION_COLORS = ['#ff69a8', '#ffb2d5', '#c59bf7', '#ffe284', '#ffffff'];

/**
 * Page 5: Friendship Rating & Interactive Quiz with 5 sequential questions,
 * GSAP transitions, completion summary out of 25 stars, and Open Gift Box CTA.
 */
export default function FinalePage() {
  const navigate = useNavigate();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [ratings, setRatings] = useState(() => Array(FRIENDSHIP_QUESTIONS.length).fill(0));
  const [isCompleted, setIsCompleted] = useState(false);

  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const cardRef = useRef(null);
  const progressFillRef = useRef(null);
  const completionCardRef = useRef(null);
  const giftBtnRef = useRef(null);
  const burstLayerRef = useRef(null);

  const currentQuestion = FRIENDSHIP_QUESTIONS[currentIndex];
  const currentRating = ratings[currentIndex];
  const totalStars = ratings.reduce((sum, val) => sum + val, 0);
  const progressPercent = ((currentIndex + 1) / FRIENDSHIP_QUESTIONS.length) * 100;

  // Initial quiz entrance
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !pageRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        [headerRef.current, cardRef.current],
        { opacity: 0, y: 22, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.78, stagger: 0.12, ease: 'power3.out' }
      );
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // Animate progress bar smoothly when question index changes
  useEffect(() => {
    if (isCompleted || !progressFillRef.current) return undefined;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      gsap.set(progressFillRef.current, { width: `${progressPercent}%` });
      return undefined;
    }

    const tween = gsap.to(progressFillRef.current, {
      width: `${progressPercent}%`,
      duration: 0.45,
      ease: 'power2.out',
    });

    return () => tween.kill();
  }, [progressPercent, isCompleted]);

  // Animate completion screen, starburst, floating hearts, confetti & gift button
  useEffect(() => {
    if (!isCompleted || !completionCardRef.current) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const burstLayer = burstLayerRef.current;

    const launchCompletionCelebration = () => {
      if (!burstLayer || prefersReducedMotion) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const cx = vw * 0.5;
      const cy = vh * 0.42;

      for (let i = 0; i < 48; i += 1) {
        const piece = document.createElement('div');
        const kind = i % 3;
        const color = CELEBRATION_COLORS[i % CELEBRATION_COLORS.length];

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

        burstLayer.appendChild(piece);
        const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.35;
        const dist = 120 + Math.random() * 240;

        gsap.fromTo(
          piece,
          { x: cx, y: cy, scale: 0.25, opacity: 1, rotation: kind === 0 ? -45 : 0 },
          {
            x: cx + Math.cos(angle) * dist,
            y: cy + Math.sin(angle) * dist + 70,
            scale: 1,
            opacity: 0,
            rotation: (kind === 0 ? -45 : 0) + (Math.random() - 0.5) * 320,
            duration: 1.5 + Math.random() * 0.65,
            ease: 'power2.out',
            onComplete: () => piece.remove(),
          }
        );
      }
    };

    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      launchCompletionCelebration();

      gsap.fromTo(
        completionCardRef.current,
        { opacity: 0, scale: 0.9, y: 24 },
        { opacity: 1, scale: 1, y: 0, duration: 0.78, ease: 'back.out(1.4)' }
      );

      gsap.fromTo(
        '.completion-score-pill',
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.55, delay: 0.25, ease: 'back.out(1.8)' }
      );

      gsap.fromTo(
        '.completion-result-item',
        { opacity: 0, x: -16 },
        {
          opacity: 1,
          x: 0,
          duration: 0.48,
          stagger: 0.09,
          delay: 0.35,
          ease: 'power2.out',
        }
      );

      gsap.fromTo(
        giftBtnRef.current,
        { opacity: 0, y: 16, scale: 0.92 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.58,
          delay: 0.85,
          ease: 'back.out(1.7)',
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [isCompleted]);

  const handleSelectRating = (rating) => {
    setRatings((prev) => {
      const next = [...prev];
      next[currentIndex] = rating;
      return next;
    });
  };

  const handlePrevious = () => {
    if (currentIndex === 0) return;
    setDirection(-1);
    setCurrentIndex((prev) => prev - 1);
  };

  const handleNextOrComplete = () => {
    if (!currentRating) return;

    if (currentIndex < FRIENDSHIP_QUESTIONS.length - 1) {
      setDirection(1);
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !cardRef.current) {
      setIsCompleted(true);
      return;
    }

    gsap.to(cardRef.current, {
      opacity: 0,
      scale: 0.94,
      y: -14,
      duration: 0.32,
      ease: 'power2.in',
      onComplete: () => {
        setIsCompleted(true);
      },
    });
  };

  const handleOpenGiftBox = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !giftBtnRef.current || !pageRef.current) {
      navigate('/gift');
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => navigate('/gift'),
    });

    tl.to(giftBtnRef.current, {
      scale: 0.93,
      duration: 0.12,
      ease: 'power1.in',
    })
      .to(giftBtnRef.current, {
        scale: 1.07,
        duration: 0.18,
        ease: 'back.out(2)',
      })
      .to(pageRef.current, {
        opacity: 0,
        y: -16,
        duration: 0.36,
        ease: 'power2.in',
      });
  };

  return (
    <>
      <div ref={burstLayerRef} className="celebration-layer" aria-hidden="true" />

      <main ref={pageRef} className="quiz-page">
        <div className={`quiz-shell ${isCompleted ? 'completion-card' : ''}`}>
          {!isCompleted ? (
            <>
              <header ref={headerRef} className="quiz-header">
                <h1 className="quiz-main-title">Let&apos;s Rate Our Friendship! 💗</h1>
                <p className="quiz-subtitle">
                  Five little questions... I want to know what you think about our friendship!
                </p>
              </header>

              <section
                ref={cardRef}
                className="quiz-card"
                aria-label={`Friendship quiz question ${currentIndex + 1} of ${FRIENDSHIP_QUESTIONS.length}`}
              >
                <div className="quiz-progress-block">
                  <div className="quiz-progress-meta">
                    <span>
                      Question {currentIndex + 1} of {FRIENDSHIP_QUESTIONS.length}
                    </span>
                    <span className="quiz-category-pill">{currentQuestion.category}</span>
                  </div>
                  <div className="quiz-progress-track" aria-hidden="true">
                    <div ref={progressFillRef} className="quiz-progress-fill" />
                  </div>
                </div>

                <QuizQuestion
                  question={currentQuestion}
                  selectedRating={currentRating}
                  onSelectRating={handleSelectRating}
                  direction={direction}
                />

                <div className="quiz-nav-row">
                  <button
                    type="button"
                    className="quiz-prev-btn"
                    onClick={handlePrevious}
                    disabled={currentIndex === 0}
                  >
                    ← Previous
                  </button>

                  <button
                    type="button"
                    className="quiz-next-btn"
                    onClick={handleNextOrComplete}
                    disabled={!currentRating}
                  >
                    {currentIndex === FRIENDSHIP_QUESTIONS.length - 1
                      ? 'Complete My Ratings ✨'
                      : 'Next Question →'}
                  </button>
                </div>
              </section>
            </>
          ) : (
            <section
              ref={completionCardRef}
              className="quiz-card completion-card"
              aria-labelledby="quiz-completion-heading"
            >
              <div className="card-badge">
                <span>Friendship Summary 💖</span>
              </div>

              <h1 id="quiz-completion-heading" className="quiz-main-title">
                Thank You, Pooja! 💕
              </h1>

              <p className="quiz-subtitle">
                Thanks for rating our friendship. Your answers mean a lot!
              </p>

              <div className="completion-score-pill">
                <span>Total Rating:</span>
                <span>{totalStars} / 25 Stars ⭐</span>
              </div>

              <ul className="completion-results-list" aria-label="Your five friendship ratings">
                {FRIENDSHIP_QUESTIONS.map((q, idx) => {
                  const score = ratings[idx];
                  const stars = Array.from({ length: 5 }, (_, sIdx) =>
                    sIdx < score ? '⭐' : '☆'
                  ).join(' ');

                  return (
                    <li key={q.id} className="completion-result-item">
                      <span className="result-label">{q.shortTitle}</span>
                      <span className="result-stars" aria-label={`${score} out of 5 stars`}>
                        {stars}
                        <span className="result-score-num">({score}/5)</span>
                      </span>
                    </li>
                  );
                })}
              </ul>

              <button
                ref={giftBtnRef}
                type="button"
                className="gift-box-btn"
                onClick={handleOpenGiftBox}
              >
                <span>Open Gift Box 🎁</span>
              </button>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
