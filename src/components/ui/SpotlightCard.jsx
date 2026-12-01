import React, { useRef } from 'react';

/**
 * Toss-tuned SpotlightCard (inspired by React Bits SpotlightCard & Magic UI MagicCard).
 * Uses direct CSS custom properties on mousemove for zero-re-render 60fps pointer tracking.
 */
export default function SpotlightCard({
  as: Component = 'div',
  children,
  className = '',
  spotlightColor = 'rgba(49, 130, 246, 0.13)',
  borderColor = 'rgba(49, 130, 246, 0.36)',
  ...props
}) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    node.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    node.style.setProperty('--spot-opacity', '1');
    props.onMouseMove?.(e);
  };

  const handleMouseLeave = (e) => {
    const node = cardRef.current;
    if (node) node.style.setProperty('--spot-opacity', '0');
    props.onMouseLeave?.(e);
  };

  return (
    <Component
      ref={cardRef}
      {...props}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        '--spot-x': '50%',
        '--spot-y': '50%',
        '--spot-opacity': '0',
        '--spot-color': spotlightColor,
        '--spot-border': borderColor,
        ...props.style,
      }}
      className={`relative overflow-hidden spotlight-card ${className}`}
    >
      {/* Interactive pointer-tracking radial surface glow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: 'var(--spot-opacity)',
          background:
            'radial-gradient(380px circle at var(--spot-x) var(--spot-y), var(--spot-color), transparent 70%)',
        }}
      />
      {/* Interactive pointer-tracking border rim highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: 'var(--spot-opacity)',
          padding: '1.5px',
          background:
            'radial-gradient(260px circle at var(--spot-x) var(--spot-y), var(--spot-border), transparent 68%)',
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </Component>
  );
}
