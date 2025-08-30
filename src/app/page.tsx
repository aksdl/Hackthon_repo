import { TaskManager } from '@/components/task-manager';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 pt-8 sm:p-24">
      <TaskManager />
    </main>
  );
}
