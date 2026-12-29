import { HealthStatus } from '@/features/health/HealthStatus';
import { ResumeAnalyzer } from '@/features/resumes/ResumeAnalyzer';
import { env } from '@/lib/env';

export function HomePage() {
  return (
    <div className="space-y-8">
      <section aria-labelledby="home-title" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 id="home-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
            {env.VITE_APP_NAME}
          </h1>
          <div role="status" aria-live="polite">
            <HealthStatus />
          </div>
        </div>
        <p className="max-w-2xl text-slate-600">
          AI-powered hiring, resume parsing and candidate evaluation platform.
        </p>
      </section>

      <ResumeAnalyzer />
    </div>
  );
}
