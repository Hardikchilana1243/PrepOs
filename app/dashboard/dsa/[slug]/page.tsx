import { redirect } from 'next/navigation';

interface SlugRedirectProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function SlugRedirectPage({ params }: SlugRedirectProps) {
  const { slug } = await params;
  redirect(`/dashboard/dsa/problem/${slug}`);
}
