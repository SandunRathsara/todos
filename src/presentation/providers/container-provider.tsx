'use client';

import React, { createContext, useContext, useMemo, ReactNode } from 'react';
import { Container, createContainer } from '@/presentation/lib/container';

const ContainerContext = createContext<Container | undefined>(undefined);

export const ContainerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const container = useMemo(() => createContainer(), []);
  
  return (
    <ContainerContext.Provider value={container}>
      {children}
    </ContainerContext.Provider>
  );
};

export const useContainer = () => {
  const container = useContext(ContainerContext);
  if (!container) {
    throw new Error('useContainer must be used within ContainerProvider');
  }
  return container;
};