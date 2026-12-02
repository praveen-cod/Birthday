import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import StarRating from './StarRating';

/**
 * Reusable single-question quiz view with smooth GSAP directional transitions
 * and integrated 5-star rating controls.
 */
export default function QuizQuestion({
  question,
  selectedRating,
  onSelectRating,
  direction = 1,
}) {
  const stageRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !stageRef.current) return undefined;

    const tween = gsap.fromTo(
      stageRef.current,
      { opacity: 0, x: direction * 28 },
      { opacity: 1, x: 0, duration: 0.42, ease: 'power3.out' }
    );

    return () => tween.kill();
  }, [question.id, direction]);

  return (
    <div ref={stageRef} className="quiz-question-stage">
      <h2 className="quiz-question-text">{question.prompt}</h2>

      <StarRating
        value={selectedRating}
        onChange={onSelectRating}
        reactions={question.reactions}
      />
    </div>
  );
}
