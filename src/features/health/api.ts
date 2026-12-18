import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';

export interface HealthResponse {
  status: 'ok';
  service: string;
  version: string;
}

export const healthKeys = { all: ['health'] as const };

export function useHealth() {
  return useQuery({
    queryKey: healthKeys.all,
    queryFn: () => apiRequest<HealthResponse>('/health'),
  });
}
