import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import prisma from '@/lib/db';
import { compileResultSummary, evaluateAssessmentAttempt } from '@/lib/services/assessment-scoring';
import { getAssessmentHistoricalAttempts } from '@/lib/services/assessment';
import { AssessmentResults } from '@/components/assessments/assessment-results';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Assessment Diagnostic Scorecard | PrepOS',
  description:
    'Detailed diagnostic report with section breakdowns, testcase verdicts, code reviews, and performance analytics.',
};

interface PageProps {
  params: Promise<{
    id: string;
    attemptId: string;
  }>;
}

export default async function AssessmentResultPage({ params }: PageProps) {
  const user = await getSessionUser();
  if (!user) {
    redirect('/auth/sign-in');
  }

  const { attemptId } = await params;

  const attempt = await prisma.assessmentAttempt.findUnique({
    where: { id: attemptId },
    select: { id: true, userId: true, status: true },
  });

  if (!attempt || attempt.userId !== user.id) {
    notFound();
  }

  // If attempt was submitted or expired but not yet evaluated, evaluate now
  if (attempt.status === 'SUBMITTED' || attempt.status === 'EXPIRED' || attempt.status === 'EVALUATING') {
    await evaluateAssessmentAttempt(attemptId).catch(() => null);
  }

  let result;
  try {
    result = await compileResultSummary(attemptId);
  } catch (err) {
    notFound();
  }

  // Fetch real historical attempts for performance trend trajectory
  const historicalAttempts = await getAssessmentHistoricalAttempts(result.assessmentSlug, user.id);

  return <AssessmentResults result={result} historicalAttempts={historicalAttempts} />;
}
