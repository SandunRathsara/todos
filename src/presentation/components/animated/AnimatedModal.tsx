import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/presentation/lib/transitions';
import { modalTransition, getDeviceType } from '@/presentation/lib/transitions';

interface AnimatedModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
  showCloseButton?: boolean;
}

export const AnimatedModal: React.FC<AnimatedModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  className,
  showCloseButton = true,
}) => {
  const isMobile = getDeviceType() === 'mobile';

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                {...modalTransition.backdrop}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <motion.div
                {...(isMobile ? modalTransition.mobile : modalTransition.content)}
                className={cn(
                  "fixed z-50 bg-white",
                  isMobile
                    ? "bottom-0 left-0 right-0 rounded-t-2xl max-h-[90vh]"
                    : "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl max-w-md w-full",
                  "shadow-xl",
                  className
                )}
              >
                <div className="relative">
                  {isMobile && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-1 bg-gray-300 rounded-full"
                    />
                  )}

                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Dialog.Title asChild>
                        <motion.h2
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 }}
                          className="text-xl font-semibold text-gray-900"
                        >
                          {title}
                        </motion.h2>
                      </Dialog.Title>

                      {showCloseButton && (
                        <Dialog.Close asChild>
                          <motion.button
                            whileHover={{ scale: 1.1, rotate: 90 }}
                            whileTap={{ scale: 0.9 }}
                            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <X className="h-5 w-5 text-gray-500" />
                          </motion.button>
                        </Dialog.Close>
                      )}
                    </div>

                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      {children}
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
};