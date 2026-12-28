import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '@/components/layout/RootLayout';
import { CandidateScreening } from '@/features/screening/CandidateScreening';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'screening', element: <CandidateScreening /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
