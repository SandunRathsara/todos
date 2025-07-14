import { Variants } from 'framer-motion';

export const fadeInUp: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: {
      duration: 0.3,
    },
  },
};

export const staggerChildren: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const scaleSpring: Variants = {
  hidden: {
    scale: 0.8,
    opacity: 0,
  },
  visible: {
    scale: 1,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 200,
      damping: 20,
    },
  },
  exit: {
    scale: 0.5,
    opacity: 0,
    filter: 'blur(10px)',
    transition: {
      duration: 0.3,
    },
  },
};

export const slideInRight: Variants = {
  hidden: {
    x: 100,
    opacity: 0,
  },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15,
    },
  },
  exit: {
    x: -100,
    opacity: 0,
    transition: {
      duration: 0.3,
    },
  },
};

export const flipCard: Variants = {
  hidden: {
    rotateY: 90,
    opacity: 0,
  },
  visible: {
    rotateY: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 20,
    },
  },
  exit: {
    rotateY: -90,
    opacity: 0,
    transition: {
      duration: 0.3,
    },
  },
};

export const celebrationParticle: Variants = {
  hidden: {
    scale: 0,
    opacity: 0,
  },
  visible: (custom: { delay: number; x: number; y: number }) => ({
    scale: [0, 1.5, 1],
    opacity: [0, 1, 0],
    x: custom.x,
    y: custom.y,
    transition: {
      duration: 1.5,
      delay: custom.delay,
      ease: 'easeOut',
    },
  }),
};

export const magneticHover = {
  rest: {
    scale: 1,
  },
  hover: {
    scale: 1.05,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 10,
    },
  },
  tap: {
    scale: 0.95,
  },
};

export const shimmer: Variants = {
  hidden: {
    backgroundPosition: '-200% 0',
  },
  visible: {
    backgroundPosition: '200% 0',
    transition: {
      repeat: Infinity,
      duration: 1.5,
      ease: 'linear',
    },
  },
};

export const getStaggerDelay = (index: number, baseDelay = 0.05) => ({
  transition: {
    delay: index * baseDelay,
  },
});

export const spring = {
  type: 'spring',
  stiffness: 300,
  damping: 30,
};

export const smooth = {
  type: 'spring',
  stiffness: 100,
  damping: 20,
};

// New smooth animation presets for reducing bouncy feel
export const smoothSpring = {
  type: 'spring' as const,
  stiffness: 200,
  damping: 30,
};

export const gentleSpring = {
  type: 'spring' as const,
  stiffness: 150,
  damping: 25,
};

export const ultraSmoothSpring = {
  type: 'spring' as const,
  stiffness: 180,
  damping: 35,
};

// Smooth interaction animations for buttons and cards
export const smoothInteraction = {
  type: 'spring' as const,
  stiffness: 250,
  damping: 30,
};

// Smooth scale animation variant
export const smoothScale: Variants = {
  hidden: {
    scale: 0.8,
    opacity: 0,
  },
  visible: {
    scale: 1,
    opacity: 1,
    transition: smoothSpring,
  },
  exit: {
    scale: 0.9,
    opacity: 0,
    transition: {
      duration: 0.2,
      ease: 'easeOut',
    },
  },
};

// Smooth slide in animation
export const smoothSlideIn: Variants = {
  hidden: {
    x: 30,
    opacity: 0,
  },
  visible: {
    x: 0,
    opacity: 1,
    transition: gentleSpring,
  },
  exit: {
    x: -30,
    opacity: 0,
    transition: {
      duration: 0.2,
      ease: 'easeOut',
    },
  },
};

// Smooth entrance animation for todo items
export const smoothTodoEntry: Variants = {
  hidden: {
    opacity: 0,
    x: 20,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: ultraSmoothSpring,
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    filter: 'blur(10px)',
    transition: {
      duration: 0.25,
      ease: 'easeOut',
    },
  },
};