import type { Metadata } from 'next';
import { ToolPage } from '@/components/design/ToolPage';
import { FontPairsTool } from '@/components/design/tools/FontPairsTool';
import { pageMetadata } from '@/lib/site';
import { getTool, toolHref } from '@/lib/tools';

const tool = getTool('font-pairs');

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: toolHref(tool.slug),
  keywords: tool.keywords,
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <FontPairsTool />
    </ToolPage>
  );
}
