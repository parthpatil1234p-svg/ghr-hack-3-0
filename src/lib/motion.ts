export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

/* Apple-style critically damped default spring (no overshoot) */
export const SPRING_UI = {
  type: 'spring' as const,
  bounce: 0,
  duration: 0.36,
};

/* Tighter critically damped spring for rapid state switches (digits, tabs) */
export const SPRING_SNAP = {
  type: 'spring' as const,
  bounce: 0,
  duration: 0.28,
};
