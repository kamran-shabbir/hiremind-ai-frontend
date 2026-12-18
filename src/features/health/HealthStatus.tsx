import { Badge } from '@/components/ui/Badge';
import { useHealth } from './api';

export function HealthStatus() {
  const { data, isPending, isError } = useHealth();

  if (isPending) return <Badge>Checking API…</Badge>;
  if (isError) return <Badge tone="danger">API unavailable</Badge>;
  return (
    <Badge tone="success">
      {data.service} v{data.version}: {data.status}
    </Badge>
  );
}
