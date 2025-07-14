import { useState, useCallback } from 'react';
import { useGesture } from '@use-gesture/react';
import { useMotionValue, animate } from 'framer-motion';

// Spring configs
const springConfig = {
  default: { type: 'spring', stiffness: 100, damping: 20 },
  gentle: { type: 'spring', stiffness: 50, damping: 20 },
  wobbly: { type: 'spring', stiffness: 180, damping: 12 },
  stiff: { type: 'spring', stiffness: 300, damping: 30 },
} as const;

export interface SwipeConfig {
  threshold?: number;
  rubberBandEffect?: boolean;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
}

export const useSwipeGesture = ({
  threshold = 50,
  rubberBandEffect = true,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
}: SwipeConfig) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const bind = useGesture({
    onDrag: ({ movement: [mx, my], direction: [dirX, dirY], cancel }) => {
      if (rubberBandEffect) {
        x.set(mx);
        y.set(my);
      }
      
      if (Math.abs(mx) > threshold) {
        if (dirX < 0 && onSwipeLeft) {
          cancel();
          animate(x, -window.innerWidth, { duration: 0.3 });
          setTimeout(() => {
            onSwipeLeft();
            animate(x, 0, springConfig.default);
          }, 300);
        } else if (dirX > 0 && onSwipeRight) {
          cancel();
          animate(x, window.innerWidth, { duration: 0.3 });
          setTimeout(() => {
            onSwipeRight();
            animate(x, 0, springConfig.default);
          }, 300);
        }
      }
      
      if (Math.abs(my) > threshold) {
        if (dirY < 0 && onSwipeUp) {
          cancel();
          onSwipeUp();
        } else if (dirY > 0 && onSwipeDown) {
          cancel();
          onSwipeDown();
        }
      }
    },
    onDragEnd: () => {
      animate(x, 0, springConfig.wobbly);
      animate(y, 0, springConfig.wobbly);
    },
  });
  
  return { bind, x, y };
};

export interface MagneticConfig {
  strength?: number;
  radius?: number;
}

export const useMagneticHover = ({ strength = 0.2, radius = 100 }: MagneticConfig = {}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;
    const distance = Math.sqrt(distanceX ** 2 + distanceY ** 2);
    
    if (distance < radius) {
      const pullX = distanceX * strength;
      const pullY = distanceY * strength;
      animate(x, pullX, springConfig.gentle);
      animate(y, pullY, springConfig.gentle);
    }
  }, [x, y, radius, strength]);
  
  const handleMouseLeave = useCallback(() => {
    animate(x, 0, springConfig.default);
    animate(y, 0, springConfig.default);
  }, [x, y]);
  
  return {
    x,
    y,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
  };
};

export const useLongPress = (callback: () => void, delay = 500) => {
  const [isLongPressing, setIsLongPressing] = useState(false);
  
  const bind = useGesture({
    onDragStart: () => {
      const timeout = setTimeout(() => {
        setIsLongPressing(true);
        callback();
        if ('vibrate' in navigator) {
          navigator.vibrate(50);
        }
      }, delay);
      
      return () => clearTimeout(timeout);
    },
    onDragEnd: () => {
      setIsLongPressing(false);
    },
  });
  
  return { bind, isLongPressing };
};

export const usePullToRefresh = (onRefresh: () => Promise<void>, threshold = 150) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const y = useMotionValue(0);
  
  // Helper function to check if drag originated from a draggable element
  const shouldIgnoreDrag = (target: EventTarget | null): boolean => {
    if (!target || !(target instanceof HTMLElement)) return false;
    
    const element = target as HTMLElement;
    
    // Check if the element or any of its parents are draggable
    const draggableElement = element.closest('.cursor-grab') ||
                            element.closest('.cursor-grabbing') ||
                            element.closest('[draggable="true"]') ||
                            // Check for @dnd-kit attributes (they add tabindex, role, etc.)
                            element.closest('[tabindex="0"][role]') ||
                            element.closest('[data-dnd-kit-draggable-id]') ||
                            // Check if element itself has draggable indicators
                            element.matches('.cursor-grab') ||
                            element.matches('.cursor-grabbing') ||
                            element.hasAttribute('draggable') ||
                            // Check for touch-action or other gesture-related attributes
                            element.style.touchAction === 'none' ||
                            // Check for common button/interactive elements within draggable areas
                            (element.closest('[role="button"]') && element.closest('.cursor-grab'));
    
    // Debug logging (can be removed later)
    if (draggableElement) {
      console.debug('PullToRefresh: Ignoring drag from draggable element:', {
        element: element.tagName,
        classes: element.className,
        closestGrab: !!element.closest('.cursor-grab'),
        closestGrabbing: !!element.closest('.cursor-grabbing'),
      });
    }
    
    return !!draggableElement;
  };
  
  const bind = useGesture({
    onDrag: ({ movement: [, my], last, cancel, event }) => {
      // Ignore drags from draggable elements
      if (shouldIgnoreDrag(event?.target)) {
        return;
      }
      
      if (my > 0 && window.scrollY === 0) {
        y.set(Math.min(my * 0.5, threshold * 1.5));
        
        if (last && my > threshold) {
          cancel();
          setIsRefreshing(true);
          animate(y, threshold, { duration: 0.2 });
          
          onRefresh().finally(() => {
            setIsRefreshing(false);
            animate(y, 0, springConfig.stiff);
          });
        }
      }
    },
    onDragEnd: () => {
      if (!isRefreshing) {
        animate(y, 0, springConfig.stiff);
      }
    },
  });
  
  return { bind, y, isRefreshing };
};

export const useDoubleTap = (callback: () => void, delay = 300) => {
  const [lastTap, setLastTap] = useState(0);
  
  const handleTap = useCallback(() => {
    const now = Date.now();
    if (now - lastTap < delay) {
      callback();
    }
    setLastTap(now);
  }, [callback, delay, lastTap]);
  
  return handleTap;
};

export const hapticFeedback = {
  light: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
  },
  medium: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(30);
    }
  },
  heavy: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([50, 30, 50]);
    }
  },
  success: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([30, 50, 30]);
    }
  },
  error: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 30, 100, 30, 100]);
    }
  },
};