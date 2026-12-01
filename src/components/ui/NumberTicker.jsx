import React, { useEffect, useRef } from 'react';
import { useInView, useMotionValue, useSpring } from 'framer-motion';

/**
 * Toss-tuned spring NumberTicker (inspired by Magic UI NumberTicker & React Bits CountUp).
 * Animates smoothly on scroll-into-view AND whenever `value` dynamically changes.
 */
export default function NumberTicker({
  value,
  prefix = '',
  suffix = '',
  className = '',
  durationStiffness = 170,
  damping = 26,
}) {
  const spanRef = useRef(null);
  const isInView = useInView(spanRef, { once: true, margin: '-30px' });
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, {
    stiffness: durationStiffness,
    damping,
    mass: 0.75,
  });

  useEffect(() => {
    if (isInView) {
      motionValue.set(Number(value) || 0);
    }
  }, [isInView, value, motionValue]);

  useEffect(() => {
    const unsubscribe = springValue.on('change', (latest) => {
      if (spanRef.current) {
        spanRef.current.textContent = `${prefix}${Math.round(latest).toLocaleString('ko-KR')}${suffix}`;
      }
    });
    return () => unsubscribe();
  }, [springValue, prefix, suffix]);

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`}>
      {prefix}
      {Math.round(Number(value) || 0).toLocaleString('ko-KR')}
      {suffix}
    </span>
  );
}

/**
 * Helper that renders text containing numbers (e.g. "64학점", "80학점+", "30 + 18")
 * by animating each numeric segment with NumberTicker while preserving labels.
 */
export function AnimatedMetricValue({ text, className = '' }) {
  const parts = String(text).split(/(\d+)/g);
  const hasDigits = parts.some((p) => /^\d+$/.test(p));
  if (!hasDigits) {
    return <span className={className}>{text}</span>;
  }
  return (
    <span className={`tabular-nums ${className}`}>
      {parts.map((part, idx) =>
        /^\d+$/.test(part) ? (
          <NumberTicker key={idx} value={Number(part)} />
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </span>
  );
}
