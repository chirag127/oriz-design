import type { Metadata } from 'next';
import Link from 'next/link';
import { TOOLS, toolHref } from '@/lib/tools';

export const metadata: Metadata = {
  title: 'Page not found | Oriz Design',
  description: 'This page does not exist. Pick one of the free design tools instead.',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted-foreground">This page does not exist. Try one of these tools instead:</p>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {TOOLS.map((tool) => (
          <li key={tool.slug}>
            <Link className="font-medium hover:underline" href={toolHref(tool.slug)}>
              {tool.name}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
