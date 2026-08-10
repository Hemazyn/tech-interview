import React, { Suspense } from 'react';
import QuestionsPage from '@/app/questions/QuestionsPage';
import { Loading } from '@/components';

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const role = params.role ? decodeURIComponent(params.role) : 'Technical';
  const category = params.category || '';
  const difficulty = params.difficulty || '';
  const numQuestions = params.numQuestions || '';

  const description = `Practice ${numQuestions ? `${numQuestions} ` : ''}${category} interview questions (${difficulty || 'any difficulty'}) for a ${role} role — with instant scoring, explanations, and progress tracking.`;

  return {
    title: `${role} Interview Questions`,
    description,
  };
}

export default function Questions() {
  return (
    <Suspense fallback={<Loading />}>
      <QuestionsPage />
    </Suspense>
  );
}
