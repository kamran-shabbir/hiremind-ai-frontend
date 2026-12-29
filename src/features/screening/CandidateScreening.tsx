import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/Badge';
import { useRankCandidates, useScreeningRuns } from './api';
import {
  type Recommendation,
  type ScreeningFormValues,
  type ScreeningRunResponse,
  parseRequiredSkills,
  screeningFormSchema,
} from './schemas';

const RECOMMENDATION_META: Record<
  Recommendation,
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  strong_fit: { label: 'Strong Fit', tone: 'success' },
  potential: { label: 'Potential', tone: 'warning' },
  weak_fit: { label: 'Weak Fit', tone: 'danger' },
};

const SAMPLE_FORM_VALUES: ScreeningFormValues = {
  jobTitle: 'Senior Backend Engineer',
  requiredSkillsInput: 'Python, FastAPI, PostgreSQL, Docker',
  candidates: [
    {
      id: 'cand-1',
      name: 'Ada Lovelace',
      resumeText:
        'Staff backend engineer with 7 years building Python and FastAPI microservices on PostgreSQL and Docker.',
    },
    {
      id: 'cand-2',
      name: 'Alan Turing',
      resumeText:
        'Distributed systems developer specializing in Python services and PostgreSQL data pipelines.',
    },
    {
      id: 'cand-3',
      name: 'Grace Hopper',
      resumeText:
        'Product designer focused on accessibility, Figma design systems, and CSS architecture.',
    },
  ],
};

function createEmptyCandidate(index: number) {
  return {
    id: `cand-${index}`,
    name: '',
    resumeText: '',
  };
}

export function CandidateScreening() {
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const runsQuery = useScreeningRuns();
  const rankMutation = useRankCandidates();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ScreeningFormValues>({
    resolver: zodResolver(screeningFormSchema),
    defaultValues: {
      jobTitle: '',
      requiredSkillsInput: '',
      candidates: [createEmptyCandidate(1)],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'candidates',
  });

  const onSubmit = (values: ScreeningFormValues) => {
    rankMutation.mutate(
      {
        jobTitle: values.jobTitle.trim(),
        requiredSkills: parseRequiredSkills(values.requiredSkillsInput),
        candidates: values.candidates.map((candidate) => ({
          id: candidate.id.trim(),
          name: candidate.name.trim(),
          resumeText: candidate.resumeText.trim(),
        })),
      },
      {
        onSuccess: (run) => {
          setSelectedRunId(run.id);
        },
      },
    );
  };

  const handleFillSample = () => {
    reset(SAMPLE_FORM_VALUES);
  };

  const runs = runsQuery.data?.items ?? [];
  const activeRun: ScreeningRunResponse | undefined =
    (selectedRunId ? runs.find((run) => run.id === selectedRunId) : undefined) ??
    rankMutation.data ??
    runs[0];

  return (
    <div className="space-y-8">
      <section aria-labelledby="screening-heading" className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 id="screening-heading" className="text-3xl font-bold tracking-tight">
              Candidate Screening
            </h1>
            <p className="text-slate-600">
              Score and rank candidate resumes against required skills for an open role.
            </p>
          </div>
          <button
            type="button"
            onClick={handleFillSample}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Fill Sample Data
          </button>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-12">
        <section
          aria-label="Screening request form"
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div>
              <label htmlFor="jobTitle" className="block text-sm font-medium text-slate-700">
                Job Title
              </label>
              <input
                id="jobTitle"
                type="text"
                placeholder="e.g. Senior Backend Engineer"
                {...register('jobTitle')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.jobTitle && (
                <p className="mt-1 text-xs text-rose-600">{errors.jobTitle.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="requiredSkillsInput"
                className="block text-sm font-medium text-slate-700"
              >
                Required Skills (comma-separated)
              </label>
              <input
                id="requiredSkillsInput"
                type="text"
                placeholder="Python, FastAPI, PostgreSQL, Docker"
                {...register('requiredSkillsInput')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.requiredSkillsInput && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.requiredSkillsInput.message}
                </p>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-800">
                  Candidates ({fields.length}/20)
                </h2>
                <button
                  type="button"
                  disabled={fields.length >= 20}
                  onClick={() => append(createEmptyCandidate(fields.length + 1))}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                >
                  + Add Candidate
                </button>
              </div>

              {fields.map((field, index) => {
                const candidateErrors = errors.candidates?.[index];
                return (
                  <fieldset
                    key={field.id}
                    className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <legend className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Candidate {index + 1}
                      </legend>
                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="text-xs font-medium text-rose-600 hover:text-rose-700"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <input type="hidden" {...register(`candidates.${index}.id`)} />

                    <div>
                      <label
                        htmlFor={`candidate-name-${index}`}
                        className="block text-xs font-medium text-slate-700"
                      >
                        Name
                      </label>
                      <input
                        id={`candidate-name-${index}`}
                        type="text"
                        placeholder="Candidate full name"
                        {...register(`candidates.${index}.name`)}
                        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      {candidateErrors?.name && (
                        <p className="mt-1 text-xs text-rose-600">
                          {candidateErrors.name.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`candidate-resume-${index}`}
                        className="block text-xs font-medium text-slate-700"
                      >
                        Resume Text
                      </label>
                      <textarea
                        id={`candidate-resume-${index}`}
                        rows={3}
                        placeholder="Paste candidate resume summary or experience (min 20 chars)..."
                        {...register(`candidates.${index}.resumeText`)}
                        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      {candidateErrors?.resumeText && (
                        <p className="mt-1 text-xs text-rose-600">
                          {candidateErrors.resumeText.message}
                        </p>
                      )}
                    </div>
                  </fieldset>
                );
              })}
            </div>

            {rankMutation.isError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
              >
                {rankMutation.error.message}
              </div>
            )}

            <button
              type="submit"
              disabled={rankMutation.isPending}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {rankMutation.isPending ? 'Screening Candidates…' : 'Rank Candidates'}
            </button>
          </form>
        </section>

        <section aria-label="Screening results" className="space-y-6 lg:col-span-7">
          {activeRun ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">{activeRun.jobTitle}</h2>
                  <p className="text-xs text-slate-500">
                    Model: {activeRun.model} · Prompt: {activeRun.promptVersion}
                  </p>
                </div>
                <span className="text-xs text-slate-500">
                  {new Date(activeRun.createdAt).toLocaleString()}
                </span>
              </div>

              <ul className="space-y-4">
                {activeRun.rankings.map((candidate, index) => {
                  const meta = RECOMMENDATION_META[candidate.recommendation];
                  return (
                    <li
                      key={candidate.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Rank #{index + 1}
                          </span>
                          <h3 className="text-lg font-semibold text-slate-900">{candidate.name}</h3>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-lg font-bold text-slate-900">
                            {candidate.matchScore}%
                          </span>
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                        </div>
                      </div>

                      <p className="mt-2 text-sm text-slate-600">{candidate.rationale}</p>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div>
                          <p className="text-xs font-medium text-slate-500">Matched Skills</p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {candidate.matchedSkills.length > 0 ? (
                              candidate.matchedSkills.map((skill) => (
                                <span
                                  key={skill}
                                  className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200"
                                >
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-slate-400">None</span>
                            )}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-medium text-slate-500">Missing Skills</p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {candidate.missingSkills.length > 0 ? (
                              candidate.missingSkills.map((skill) => (
                                <span
                                  key={skill}
                                  className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200"
                                >
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-slate-400">None</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm font-medium text-slate-700">No screening runs yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Fill out the form or click “Fill Sample Data” to rank candidates.
              </p>
            </div>
          )}

          {runs.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-semibold text-slate-800">Recent Screening Runs</h3>
              <ul className="mt-2 divide-y divide-slate-100">
                {runs.map((run) => (
                  <li key={run.id} className="py-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRunId(run.id)}
                      className="flex w-full items-center justify-between text-left text-sm hover:text-indigo-600"
                    >
                      <span className="font-medium">{run.jobTitle}</span>
                      <span className="text-xs text-slate-500">
                        {run.rankings.length} candidates
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
