import { useReducedMotion } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const useResponsiveAnimation = () => {
  const shouldReduceMotion = useReducedMotion();
  
  return {
    shouldAnimate: !shouldReduceMotion,
    duration: shouldReduceMotion ? 0 : undefined,
    transition: shouldReduceMotion ? { duration: 0 } : undefined,
  };
};

export const easeInOutCubic = [0.645, 0.045, 0.355, 1];
export const easeOutExpo = [0.19, 1, 0.22, 1];
export const easeInOutQuart = [0.77, 0, 0.175, 1];

export const layoutTransition = {
  type: "spring" as const,
  stiffness: 300,
  damping: 30,
};

export const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: {
    duration: 0.3,
    ease: easeInOutCubic,
  },
};

export const modalTransition = {
  backdrop: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2 },
  },
  content: {
    initial: { scale: 0.9, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.9, opacity: 0 },
    transition: {
      type: "spring" as const,
      stiffness: 200,
      damping: 30,
    },
  },
  mobile: {
    initial: { y: '100%' },
    animate: { y: 0 },
    exit: { y: '100%' },
    transition: {
      type: "spring" as const,
      stiffness: 250,
      damping: 35,
    },
  },
};

export const getDeviceType = () => {
  if (typeof window === 'undefined') return 'desktop';
  
  const width = window.innerWidth;
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
};

export const getOptimizedAnimation = (type: 'entrance' | 'exit' | 'hover' | 'complex') => {
  const device = getDeviceType();
  const shouldReduce = typeof window !== 'undefined' && 
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  if (shouldReduce) {
    return { duration: 0 };
  }
  
  const animations = {
    mobile: {
      entrance: { duration: 0.2, ease: 'easeOut' },
      exit: { duration: 0.15 },
      hover: null,
      complex: { duration: 0.3, ease: 'easeInOut' },
    },
    tablet: {
      entrance: { duration: 0.3, ease: easeOutExpo },
      exit: { duration: 0.2 },
      hover: { duration: 0.2 },
      complex: { duration: 0.4, ease: easeInOutCubic },
    },
    desktop: {
      entrance: { duration: 0.4, ease: easeOutExpo },
      exit: { duration: 0.3 },
      hover: { duration: 0.2 },
      complex: { duration: 0.6, ease: easeInOutQuart },
    },
  };
  
  return animations[device][type];
};