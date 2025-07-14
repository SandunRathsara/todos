import { ContainerProvider } from '@/presentation/providers/container-provider';
import { AnimatedTodoApp } from '@/presentation/components/animated/AnimatedTodoApp';

export default function Home() {
  return (
    <ContainerProvider>
      <AnimatedTodoApp />
    </ContainerProvider>
  );
}