import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { ResumeAnalyzer } from './ResumeAnalyzer';

describe('ResumeAnalyzer', () => {
  it('shows validation errors when submitting empty required fields', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    renderWithProviders(<ResumeAnalyzer />);

    await user.click(screen.getByRole('button', { name: /analyze resume/i }));

    expect(await screen.findByText(/target role must be at least 2 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/resume text must be at least 20 characters/i)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('fills sample resume, submits analysis request, and renders structured result', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          candidateName: 'Ada Lovelace',
          targetRole: 'Senior Full-Stack Engineer',
          summary:
            'Ada Lovelace is a Senior Full-Stack Engineer candidate with approximately 6 years of experience.',
          skills: ['TypeScript', 'React', 'NestJS', 'PostgreSQL'],
          experienceYears: 6,
          fitScore: 88,
          highlights: [
            'Matched technical stack: TypeScript, React, NestJS, PostgreSQL.',
            'Estimated 6 years of experience from resume text.',
          ],
          model: 'fake-model',
          promptVersion: 'resume_analyze@v1',
          requestId: 'req-abc',
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    );

    renderWithProviders(<ResumeAnalyzer />);

    await user.click(screen.getByRole('button', { name: /fill sample resume/i }));
    await user.click(screen.getByRole('button', { name: /analyze resume/i }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        'http://localhost:3000/api/v1/resumes/analyze',
        expect.objectContaining({ method: 'POST' }),
      );
    });

    expect(await screen.findByText('Fit score: 88/100')).toBeInTheDocument();
    expect(screen.getByText(/Ada Lovelace is a Senior Full-Stack Engineer/)).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
    expect(screen.getByText('NestJS')).toBeInTheDocument();
    expect(screen.getByText(/Estimated 6 years of experience/)).toBeInTheDocument();
    expect(screen.getByText('Model: fake-model')).toBeInTheDocument();
    expect(screen.getByText('Prompt: resume_analyze@v1')).toBeInTheDocument();
  });

  it('displays API error message when the backend returns an error envelope', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          error: { code: 'SERVICE_UNAVAILABLE', message: 'AI service is unavailable' },
        }),
        {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    );

    renderWithProviders(<ResumeAnalyzer />);

    await user.type(screen.getByLabelText(/target role/i), 'Backend Engineer');
    await user.type(
      screen.getByLabelText(/resume text/i),
      'Built Node.js and PostgreSQL services for 5 years.',
    );
    await user.click(screen.getByRole('button', { name: /analyze resume/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('AI service is unavailable');
  });
});
