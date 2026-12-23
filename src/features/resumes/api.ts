import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import type { AnalyzeResumeRequest, AnalyzeResumeResponse } from './schemas';

export function analyzeResume(payload: AnalyzeResumeRequest): Promise<AnalyzeResumeResponse> {
  return apiRequest<AnalyzeResumeResponse>('/resumes/analyze', {
    method: 'POST',
    body: payload,
  });
}

export function useAnalyzeResume() {
  return useMutation({
    mutationFn: analyzeResume,
  });
}
