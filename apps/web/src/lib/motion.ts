import type { Variants, Transition } from 'framer-motion';

// ─── Easing & transitions ───────────────────────────────────────
export const easeOut: Transition['ease'] = [0.16, 1, 0.3, 1]; // expo-ish
export const spring = { type: 'spring' as const, stiffness: 380, damping: 30 };
export const springSoft = { type: 'spring' as const, stiffness: 220, damping: 26 };

// ─── Section reveal ─────────────────────────────────────────────
export const sectionReveal: Variants = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } },
};

// ─── Stagger container ──────────────────────────────────────────
export const staggerContainer = (stagger = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  show:   { transition: { staggerChildren: stagger, delayChildren } },
});

// ─── Fade-in-up items ───────────────────────────────────────────
export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: easeOut } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { duration: 0.5, ease: easeOut } },
};

export const zoomIn: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  show:   { opacity: 1, scale: 1, transition: { duration: 0.4, ease: easeOut } },
};

// ─── Cards: hover + tap feedback ────────────────────────────────
export const cardHover = {
  rest:  { y: 0, scale: 1, boxShadow: '0 0 0 0 rgba(0,0,0,0)' },
  hover: { y: -6, scale: 1.015, boxShadow: '0 18px 40px -16px rgba(173,0,15,0.25)', transition: spring },
  tap:   { scale: 0.985, transition: spring },
};

// ─── Buttons: tactile feedback ──────────────────────────────────
export const buttonTap = {
  whileTap: { scale: 0.95 },
  whileHover: { scale: 1.03 },
  transition: spring,
};

// ─── Standard scroll-into-view defaults ─────────────────────────
export const viewportOnce = { once: true, amount: 0.2 };
