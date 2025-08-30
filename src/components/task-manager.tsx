"use client";

import * as React from 'react';
import { Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Icons } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';

import { prioritizeTasks } from '@/ai/flows/ai-task-prioritization';

type Task = {
  id: number;
  text: string;
  completed: boolean;
};

const TaskSkeleton = () => (
  <div className="space-y-4">
    {[...Array(3)].map((_, i) => (
      <div key={i} className="flex items-center space-x-4">
        <Skeleton className="h-6 w-6 rounded" />
        <Skeleton className="h-6 flex-1" />
        <Skeleton className="h-8 w-8 rounded-md" />
      </div>
    ))}
  </div>
);

export function TaskManager() {
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [newTask, setNewTask] = React.useState('');
  const [isPrioritizing, setIsPrioritizing] = React.useState(false);
  const [isMounted, setIsMounted] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    setIsMounted(true);
    try {
      const savedTasks = localStorage.getItem('tasks');
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      } else {
        // Set initial tasks if none are saved
        setTasks([
          { id: 1, text: 'Create a project plan', completed: false },
          { id: 2, text: 'Design the user interface', completed: true },
          { id: 3, text: 'Develop the core features', completed: false },
        ]);
      }
    } catch (error) {
      console.error("Failed to parse tasks from localStorage", error);
      // Handle potential parsing errors, e.g., by setting a default state
      setTasks([]);
    }
  }, []);

  React.useEffect(() => {
    if (isMounted) {
      localStorage.setItem('tasks', JSON.stringify(tasks));
    }
  }, [tasks, isMounted]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask.trim() === '') return;
    setTasks([
      ...tasks,
      { id: Date.now(), text: newTask.trim(), completed: false },
    ]);
    setNewTask('');
  };

  const handleToggleTask = (id: number) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDeleteTask = (id: number) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };
  
  const handlePrioritizeTasks = async () => {
    const incompleteTasks = tasks.filter(task => !task.completed);
    if (incompleteTasks.length < 2) {
      toast({
        title: "Not enough tasks",
        description: "You need at least two incomplete tasks to prioritize.",
      });
      return;
    }
  
    setIsPrioritizing(true);
    try {
      const taskTexts = incompleteTasks.map(task => task.text);
      const result = await prioritizeTasks({ tasks: taskTexts });
      
      const prioritizedTaskMap = new Map(
        incompleteTasks.map(task => [task.text, task])
      );
      
      const prioritizedIncompleteTasks = result.prioritizedTasks
        .map(text => prioritizedTaskMap.get(text))
        .filter((task): task is Task => task !== undefined);
        
      const completedTasks = tasks.filter(task => task.completed);
      
      setTasks([...prioritizedIncompleteTasks, ...completedTasks]);
      
      toast({
        title: "Success!",
        description: "Your tasks have been prioritized by AI.",
      });

    } catch (error) {
      console.error("AI prioritization failed:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem with AI prioritization.",
      });
    } finally {
      setIsPrioritizing(false);
    }
  };

  const sortedTasks = React.useMemo(() => 
    [...tasks].sort((a, b) => {
      if (a.completed === b.completed) return 0;
      return a.completed ? 1 : -1;
    }), [tasks]);

  return (
    <Card className="w-full max-w-2xl shadow-lg">
      <CardHeader>
        <div className="flex items-center space-x-3">
          <Icons.logo className="h-8 w-8 text-primary" />
          <div>
            <CardTitle className="text-3xl font-headline font-bold">TaskFlow</CardTitle>
            <CardDescription>
              Organize your daily duties with ease and focus.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleAddTask} className="flex space-x-2">
          <Input
            placeholder="Add a new task..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            className="flex-grow"
          />
          <Button type="submit" size="icon" aria-label="Add Task">
            <Plus className="h-5 w-5" />
          </Button>
        </form>
        <Separator className="my-4" />
        <ScrollArea className="h-[300px] pr-4">
          {!isMounted ? <TaskSkeleton /> : (
            <div className="space-y-3">
              {sortedTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center space-x-3 rounded-md p-2 transition-colors hover:bg-accent"
                >
                  <Checkbox
                    id={`task-${task.id}`}
                    checked={task.completed}
                    onCheckedChange={() => handleToggleTask(task.id)}
                    aria-label={`Mark ${task.text} as ${task.completed ? 'incomplete' : 'complete'}`}
                  />
                  <label
                    htmlFor={`task-${task.id}`}
                    className={`flex-grow text-sm cursor-pointer transition-all ${
                      task.completed
                        ? 'text-muted-foreground line-through'
                        : 'text-foreground'
                    }`}
                  >
                    {task.text}
                  </label>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteTask(task.id)}
                    aria-label={`Delete task: ${task.text}`}
                    className="h-8 w-8 opacity-50 hover:opacity-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
               {tasks.length === 0 && (
                <div className="text-center text-muted-foreground py-10">
                  <p>No tasks yet. Add one to get started!</p>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </CardContent>
      <CardFooter>
        <Button
          onClick={handlePrioritizeTasks}
          disabled={isPrioritizing || tasks.filter(t => !t.completed).length < 2}
          className="w-full"
        >
          {isPrioritizing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          Prioritize with AI
        </Button>
      </CardFooter>
    </Card>
  );
}
