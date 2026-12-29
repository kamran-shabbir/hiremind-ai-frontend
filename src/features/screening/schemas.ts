import { z } from 'zod';

export function parseRequiredSkills(raw: string): string[] {
  return raw
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);
}

export const candidateInputSchema = z.object({
  id: z.string().trim().min(1, 'Candidate ID is required'),
  name: z.string().trim().min(1, 'Candidate name is required'),
  resumeText: z.string().trim().min(20, 'Resume text must be at least 20 characters'),
});

export const screeningFormSchema = z.object({
  jobTitle: z.string().trim().min(2, 'Job title must be at least 2 characters'),
  requiredSkillsInput: z
    .string()
    .trim()
    .refine((value) => parseRequiredSkills(value).length >= 1, 'Enter at least one required skill'),
  candidates: z
    .array(candidateInputSchema)
    .min(1, 'Add at least one candidate')
    .max(20, 'Maximum 20 candidates per run'),
});

export const screeningRankRequestSchema = z.object({
  jobTitle: z.string().trim().min(2),
  requiredSkills: z.array(z.string().trim().min(1)).min(1),
  candidates: z.array(candidateInputSchema).min(1).max(20),
});

export type CandidateInput = z.infer<typeof candidateInputSchema>;
export type ScreeningFormValues = z.infer<typeof screeningFormSchema>;
export type ScreeningRankRequest = z.infer<typeof screeningRankRequestSchema>;

export type Recommendation = 'strong_fit' | 'potential' | 'weak_fit';

export interface RankedCandidate {
  id: string;
  name: string;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  recommendation: Recommendation;
  rationale: string;
}

export interface ScreeningRunResponse {
  id: string;
  createdAt: string;
  jobTitle: string;
  rankings: RankedCandidate[];
  model: string;
  promptVersion: string;
}

export interface ScreeningRunsListResponse {
  items: ScreeningRunResponse[];
}
