import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/presentation/lib/transitions';

interface AuroraBackgroundProps {
  className?: string;
  children?: React.ReactNode;
}

export const AuroraBackground: React.FC<AuroraBackgroundProps> = ({
  className,
  children,
}) => {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-gray-50" />
        
        <motion.div
          className="absolute -inset-[10px] opacity-50"
          style={{
            background: `
              radial-gradient(ellipse at top left, rgba(120, 119, 198, 0.3), transparent 50%),
              radial-gradient(ellipse at bottom right, rgba(255, 119, 198, 0.3), transparent 50%),
              radial-gradient(ellipse at center, rgba(120, 219, 255, 0.2), transparent 50%)
            `,
          }}
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 5, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "linear",
          }}
        />
        
        <motion.div
          className="absolute -inset-[10px] opacity-30"
          style={{
            background: `
              radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3), transparent 50%),
              radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3), transparent 50%),
              radial-gradient(circle at 40% 40%, rgba(120, 219, 255, 0.2), transparent 50%)
            `,
          }}
          animate={{
            scale: [1.1, 1, 1.1],
            rotate: [5, 0, 5],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "linear",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-white/50 to-transparent" />
      </div>
      
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};