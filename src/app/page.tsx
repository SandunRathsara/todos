import { ContainerProvider } from '@/presentation/providers/container-provider';
import { TodoApp } from '@/presentation/components/todos/todo-app';

export default function Home() {
  return (
    <ContainerProvider>
      <div className="min-h-screen bg-gray-50">
        <TodoApp />
      </div>
    </ContainerProvider>
  );
}