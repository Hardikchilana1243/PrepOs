import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getCoreCSHubData } from '@/lib/services/core-cs';
import { CoreCSView } from '@/components/core-cs/core-cs-view';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{
    quiz?: string;
    subject?: string;
    topic?: string;
  }>;
}

export default async function CoreCSPage({ searchParams }: PageProps) {
  const [user, resolvedSearchParams] = await Promise.all([
    getSessionUser(),
    searchParams,
  ]);

  if (!user) {
    redirect('/auth/sign-in');
  }

  const hubData = await getCoreCSHubData(user.id);

  return (
    <CoreCSView
      data={hubData}
      initialQuizSlug={resolvedSearchParams.quiz}
      initialSubject={resolvedSearchParams.subject}
      initialTopic={resolvedSearchParams.topic}
    />
  );
}
