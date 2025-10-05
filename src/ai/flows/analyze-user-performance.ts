'use server';

/**
 * @fileOverview A user performance analysis AI agent.
 *
 * - analyzeUserPerformance - A function that handles the quiz performance analysis process.
 * - AnalyzeUserPerformanceInput - The input type for the analyzeUserPerformance function.
 * - AnalyzeUserPerformanceOutput - The return type for the analyzeUserPerformance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUserPerformanceInputSchema = z.object({
  quizData: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()),
      correctAnswer: z.string(),
      userAnswer: z.string().optional(),
      isCorrect: z.boolean().optional(),
    })
  ).describe('An array of quiz questions, options, correct answers, and user responses.'),
});
export type AnalyzeUserPerformanceInput = z.infer<typeof AnalyzeUserPerformanceInputSchema>;

const AnalyzeUserPerformanceOutputSchema = z.object({
  lowestCorrectRateQuestions: z.array(
    z.object({
      question: z.string(),
      correctAnswer: z.string(),
      percentageCorrect: z.number().describe('The percentage of times the user answered this question correctly.'),
    })
  ).describe('The questions with the lowest percentage correct rate.'),
  reviewQuestions: z.array(z.string()).describe('Questions recommended for review.'),
});
export type AnalyzeUserPerformanceOutput = z.infer<typeof AnalyzeUserPerformanceOutputSchema>;

export async function analyzeUserPerformance(input: AnalyzeUserPerformanceInput): Promise<AnalyzeUserPerformanceOutput> {
  return analyzeUserPerformanceFlow(input);
}

const analyzeUserPerformancePrompt = ai.definePrompt({
  name: 'analyzeUserPerformancePrompt',
  input: {schema: AnalyzeUserPerformanceInputSchema},
  output: {schema: AnalyzeUserPerformanceOutputSchema},
  prompt: `You are an AI quiz performance analyst. You are provided with data from a user's quiz performance, including the questions, options, correct answers, user answers, and whether the user was correct.

  Analyze the quiz data and identify questions where the user consistently struggles (lowest percentage correct rate). Recommend questions for review based on this analysis. Prioritize questions that the user gets wrong and that are in categories where they also have demonstrated proficiency.

  Quiz Data:
  {{#each quizData}}
  Question: {{this.question}}
  Options: {{this.options}}
  Correct Answer: {{this.correctAnswer}}
  User Answer: {{this.userAnswer}}
  Is Correct: {{this.isCorrect}}
  {{/each}}
  `,
});

const analyzeUserPerformanceFlow = ai.defineFlow(
  {
    name: 'analyzeUserPerformanceFlow',
    inputSchema: AnalyzeUserPerformanceInputSchema,
    outputSchema: AnalyzeUserPerformanceOutputSchema,
  },
  async input => {
    // Calculate percentage correct for each question
    const questionPerformance = input.quizData.reduce((acc: {[key: string]: {correctCount: number, totalCount: number}}, question) => {
      if (!acc[question.question]) {
        acc[question.question] = {correctCount: 0, totalCount: 0};
      }
      if (question.isCorrect) {
        acc[question.question].correctCount++;
      }
      acc[question.question].totalCount++;
      return acc;
    }, {});

    const lowestCorrectRateQuestions = Object.entries(questionPerformance)
      .sort(([, a], [, b]) => (a.correctCount / a.totalCount) - (b.correctCount / b.totalCount))
      .slice(0, 5) // Get top 5 lowest performing questions
      .map(([question, performance]) => ({
        question,
        correctAnswer: input.quizData.find(q => q.question === question)!.correctAnswer,
        percentageCorrect: performance.correctCount / performance.totalCount,
      }));

    const {output} = await analyzeUserPerformancePrompt(input);

    //If the prompt did not return review questions, return some questions based on the lowestCorrectRateQuestions
    if (!output?.reviewQuestions || output.reviewQuestions.length === 0) {
      const reviewQuestions = lowestCorrectRateQuestions.map(q => q.question);
      return {
        lowestCorrectRateQuestions,
        reviewQuestions,
      };
    }

    return {
      ...output,
      lowestCorrectRateQuestions: lowestCorrectRateQuestions
    };
  }
);
