import { z } from 'zod';

export const analyzeResumeSchema = z.object({
  candidateName: z
    .string()
    .trim()
    .max(120, 'Candidate name must be 120 characters or fewer')
    .optional(),
  targetRole: z
    .string()
    .trim()
    .min(2, 'Target role must be at least 2 characters')
    .max(200, 'Target role must be 200 characters or fewer'),
  resumeText: z
    .string()
    .trim()
    .min(20, 'Resume text must be at least 20 characters')
    .max(20000, 'Resume text must be 20,000 characters or fewer'),
});

export type AnalyzeResumeFormValues = z.infer<typeof analyzeResumeSchema>;

export interface AnalyzeResumeRequest {
  candidateName?: string;
  targetRole: string;
  resumeText: string;
}

export interface AnalyzeResumeResponse {
  candidateName: string | null;
  targetRole: string;
  summary: string;
  skills: string[];
  experienceYears: number | null;
  fitScore: number;
  highlights: string[];
  model: string;
  promptVersion: string;
  requestId?: string;
}

export function toAnalyzeResumeRequest(values: AnalyzeResumeFormValues): AnalyzeResumeRequest {
  const candidateName = values.candidateName?.trim();
  return {
    ...(candidateName ? { candidateName } : {}),
    targetRole: values.targetRole.trim(),
    resumeText: values.resumeText.trim(),
  };
}
