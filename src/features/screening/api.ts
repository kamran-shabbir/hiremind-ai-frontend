import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import type {
  ScreeningRankRequest,
  ScreeningRunResponse,
  ScreeningRunsListResponse,
} from './schemas';

export const screeningKeys = {
  all: ['screening'] as const,
  runs: () => [...screeningKeys.all, 'runs'] as const,
};

export function useScreeningRuns() {
  return useQuery({
    queryKey: screeningKeys.runs(),
    queryFn: () => apiRequest<ScreeningRunsListResponse>('/screening/runs'),
  });
}

export function useRankCandidates() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ScreeningRankRequest) =>
      apiRequest<ScreeningRunResponse>('/screening/rank', {
        method: 'POST',
        body: payload,
      }),
    onSuccess: (createdRun) => {
      queryClient.setQueryData<ScreeningRunsListResponse>(screeningKeys.runs(), (previous) => ({
        items: [
          createdRun,
          ...(previous?.items ?? []).filter((item) => item.id !== createdRun.id),
        ].slice(0, 20),
      }));
    },
  });
}
