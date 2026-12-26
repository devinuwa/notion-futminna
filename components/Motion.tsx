"use client";

import { MotionConfig, motion, useReducedMotion } from "motion/react";

/**
 * Site-wide motion settings. `reducedMotion="user"` makes Motion honour the
 * visitor's prefers-reduced-motion setting: transform and layout animations
 * are switched off, opacity fades stay gentle.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Fade-and-rise reveal when the block scrolls into view (once).
 * `delay` staggers cards in a grid; `hover` adds a small lift on cards.
 * With reduced motion the block simply appears, no movement.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  hover = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  hover?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: EASE }}
      whileHover={hover && !reduce ? { y: -4 } : undefined}
    >
      {children}
    </motion.div>
  );
}

/**
 * Hero entrance: each block rises in sequence on page load.
 * Pass increasing `index` values for the stagger.
 */
export function HeroItem({
  children,
  className,
  index = 0,
}: {
  children: React.ReactNode;
  className?: string;
  index?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.08 * index, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
