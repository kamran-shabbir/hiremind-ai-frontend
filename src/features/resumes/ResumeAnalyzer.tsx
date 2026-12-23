import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/Badge';
import { ApiError } from '@/lib/api-client';
import { useAnalyzeResume } from './api';
import {
  analyzeResumeSchema,
  toAnalyzeResumeRequest,
  type AnalyzeResumeFormValues,
} from './schemas';

const SAMPLE_RESUME: AnalyzeResumeFormValues = {
  candidateName: 'Ada Lovelace',
  targetRole: 'Senior Full-Stack Engineer',
  resumeText:
    'Ada Lovelace is a full-stack software engineer with 6 years of experience building ' +
    'production web platforms using TypeScript, React, Tailwind, Node.js, NestJS, Prisma, ' +
    'PostgreSQL, Redis, Docker, and AWS. Led API design, automated testing, and CI/CD delivery.',
};

function getFitTone(score: number): 'success' | 'neutral' | 'danger' {
  if (score >= 75) return 'success';
  if (score >= 55) return 'neutral';
  return 'danger';
}

export function ResumeAnalyzer() {
  const formId = useId();
  const candidateId = `${formId}-candidate-name`;
  const roleId = `${formId}-target-role`;
  const resumeId = `${formId}-resume-text`;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AnalyzeResumeFormValues>({
    resolver: zodResolver(analyzeResumeSchema),
    defaultValues: {
      candidateName: '',
      targetRole: '',
      resumeText: '',
    },
  });

  const { mutate, data, error, isPending, isError } = useAnalyzeResume();

  const onSubmit = (values: AnalyzeResumeFormValues) => {
    mutate(toAnalyzeResumeRequest(values));
  };

  const handleFillSample = () => {
    setValue('candidateName', SAMPLE_RESUME.candidateName ?? '', { shouldValidate: true });
    setValue('targetRole', SAMPLE_RESUME.targetRole, { shouldValidate: true });
    setValue('resumeText', SAMPLE_RESUME.resumeText, { shouldValidate: true });
  };

  const errorMessage =
    error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to analyze resume right now.';

  return (
    <section
      aria-labelledby="resume-analyzer-heading"
      className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="resume-analyzer-heading" className="text-xl font-semibold text-slate-900">
              Resume Analyzer
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Extract a structured summary, technical skills, and role fit score.
            </p>
          </div>
          <button
            type="button"
            onClick={handleFillSample}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Fill sample resume
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor={candidateId} className="block text-sm font-medium text-slate-800">
              Candidate name <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id={candidateId}
              type="text"
              placeholder="Ada Lovelace"
              aria-invalid={Boolean(errors.candidateName)}
              aria-describedby={errors.candidateName ? `${candidateId}-error` : undefined}
              {...register('candidateName')}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.candidateName ? (
              <p id={`${candidateId}-error`} role="alert" className="mt-1 text-xs text-rose-600">
                {errors.candidateName.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor={roleId} className="block text-sm font-medium text-slate-800">
              Target role
            </label>
            <input
              id={roleId}
              type="text"
              required
              placeholder="Senior Full-Stack Engineer"
              aria-invalid={Boolean(errors.targetRole)}
              aria-describedby={errors.targetRole ? `${roleId}-error` : undefined}
              {...register('targetRole')}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.targetRole ? (
              <p id={`${roleId}-error`} role="alert" className="mt-1 text-xs text-rose-600">
                {errors.targetRole.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor={resumeId} className="block text-sm font-medium text-slate-800">
              Resume text
            </label>
            <textarea
              id={resumeId}
              rows={7}
              required
              placeholder="Paste the candidate's resume or experience summary (minimum 20 characters)..."
              aria-invalid={Boolean(errors.resumeText)}
              aria-describedby={errors.resumeText ? `${resumeId}-error` : undefined}
              {...register('resumeText')}
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.resumeText ? (
              <p id={`${resumeId}-error`} role="alert" className="mt-1 text-xs text-rose-600">
                {errors.resumeText.message}
              </p>
            ) : null}
          </div>

          {isError ? (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
            >
              {errorMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? 'Analyzing resume…' : 'Analyze resume'}
          </button>
        </form>
      </div>

      <div
        aria-live="polite"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {isPending ? (
          <div className="flex h-full min-h-64 flex-col items-center justify-center text-center text-sm text-slate-500">
            <p className="font-medium text-slate-700">Analyzing resume against target role…</p>
            <p className="mt-1">Extracting skills, experience, and highlights.</p>
          </div>
        ) : data ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {data.candidateName ?? 'Unnamed candidate'}
                </h3>
                <p className="text-sm text-slate-600">
                  {data.targetRole}
                  {data.experienceYears !== null ? ` · ${data.experienceYears} yrs exp` : ''}
                </p>
              </div>
              <Badge tone={getFitTone(data.fitScore)}>Fit score: {data.fitScore}/100</Badge>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Summary
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{data.summary}</p>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Extracted skills
              </h4>
              {data.skills.length > 0 ? (
                <ul className="mt-2 flex flex-wrap gap-2" aria-label="Extracted skills">
                  {data.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 ring-1 ring-indigo-200 ring-inset"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-sm text-slate-500">No core stack skills detected.</p>
              )}
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Highlights
              </h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                {data.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span>Model: {data.model}</span>
              <span className="mx-2">·</span>
              <span>Prompt: {data.promptVersion}</span>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
            <h3 className="text-base font-medium text-slate-800">Analysis results</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Submit a resume on the left or click &ldquo;Fill sample resume&rdquo; to preview the
              extracted summary, skills, and fit score.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
