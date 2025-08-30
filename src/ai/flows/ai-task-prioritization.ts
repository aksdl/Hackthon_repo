'use server';
/**
 * @fileOverview An AI agent that suggests a daily task prioritization based on urgency and points.
 *
 * - prioritizeTasks - A function that handles the task prioritization process.
 * - PrioritizeTasksInput - The input type for the prioritizeTasks function.
 * - PrioritizeTasksOutput - The return type for the prioritizeTasks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TaskWithPointsSchema = z.object({
  text: z.string().describe('The description of the task.'),
  points: z.number().describe('The point value assigned to the task.'),
});
export type TaskWithPoints = z.infer<typeof TaskWithPointsSchema>;

const PrioritizeTasksInputSchema = z.object({
  tasks: z
    .array(TaskWithPointsSchema)
    .describe('A list of tasks to be prioritized based on urgency and points.'),
});
export type PrioritizeTasksInput = z.infer<typeof PrioritizeTasksInputSchema>;

const PrioritizeTasksOutputSchema = z.object({
  prioritizedTasks: z
    .array(TaskWithPointsSchema)
    .describe('A list of tasks prioritized based on urgency and points.'),
});
export type PrioritizeTasksOutput = z.infer<typeof PrioritizeTasksOutputSchema>;

export async function prioritizeTasks(input: PrioritizeTasksInput): Promise<PrioritizeTasksOutput> {
  return prioritizeTasksFlow(input);
}

const prioritizeTasksPrompt = ai.definePrompt({
  name: 'prioritizeTasksPrompt',
  input: {schema: PrioritizeTasksInputSchema},
  output: {schema: PrioritizeTasksOutputSchema},
  prompt: `You are a personal assistant helping a user prioritize their tasks for the day.

  Given the following list of tasks with associated points, please prioritize them based on urgency and importance (indicated by points). Higher points mean higher importance. List the most urgent and important tasks first. Respond with ONLY a list of the prioritized tasks. Do not add any commentary or conversation.

  Tasks:
  {{#each tasks}}- {{this.text}} ({{this.points}} points)\n{{/each}}`,
});

const prioritizeTasksFlow = ai.defineFlow(
  {
    name: 'prioritizeTasksFlow',
    inputSchema: PrioritizeTasksInputSchema,
    outputSchema: PrioritizeTasksOutputSchema,
  },
  async input => {
    const {output} = await prioritizeTasksPrompt(input);
    return output!;
  }
);
