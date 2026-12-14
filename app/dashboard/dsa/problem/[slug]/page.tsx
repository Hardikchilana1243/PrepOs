import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getProblemDetailData } from '@/lib/services/dsa-roadmap';
import { ProblemWorkspace } from '@/components/dsa/problem-workspace';

export const dynamic = 'force-dynamic';

interface ProblemPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function ProblemPage({ params }: ProblemPageProps) {
  const [user, { slug }] = await Promise.all([getSessionUser(), params]);

  if (!user) {
    redirect('/auth/sign-in');
  }

  const data = await getProblemDetailData(user.id, slug);

  if (!data) {
    notFound();
  }

  return <ProblemWorkspace key={data.problem.id} problem={data.problem} userState={data.userState} />;
}
