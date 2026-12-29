import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { CandidateScreening } from './CandidateScreening';

describe('CandidateScreening', () => {
  it('fills sample data, submits screening request, and renders ranked cards', async () => {
    const user = userEvent.setup();
    const runResponse = {
      id: 'run-123',
      createdAt: '2026-12-28T05:40:00.000Z',
      jobTitle: 'Senior Backend Engineer',
      model: 'fake-model',
      promptVersion: 'candidate_rank@v1',
      rankings: [
        {
          id: 'cand-1',
          name: 'Ada Lovelace',
          matchScore: 100,
          matchedSkills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
          missingSkills: [],
          recommendation: 'strong_fit',
          rationale: 'Matched all 4 required skills.',
        },
        {
          id: 'cand-3',
          name: 'Grace Hopper',
          matchScore: 0,
          matchedSkills: [],
          missingSkills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
          recommendation: 'weak_fit',
          rationale: 'Matched 0 of 4 required skills.',
        },
      ],
    };

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      if (init?.method === 'POST') {
        return new Response(JSON.stringify(runResponse), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ items: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    renderWithProviders(<CandidateScreening />, { route: '/screening' });

    expect(await screen.findByText('No screening runs yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Fill Sample Data' }));
    await user.click(screen.getByRole('button', { name: 'Rank Candidates' }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining('/screening/rank'),
        expect.objectContaining({ method: 'POST' }),
      );
    });

    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('Strong Fit')).toBeInTheDocument();
    expect(screen.getByText('Grace Hopper')).toBeInTheDocument();
    expect(screen.getByText('Weak Fit')).toBeInTheDocument();
  });

  it('shows validation messages when submitted empty', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ items: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    renderWithProviders(<CandidateScreening />, { route: '/screening' });
    await user.click(screen.getByRole('button', { name: 'Rank Candidates' }));

    expect(await screen.findByText('Job title must be at least 2 characters')).toBeInTheDocument();
    expect(screen.getByText('Enter at least one required skill')).toBeInTheDocument();
  });
});
