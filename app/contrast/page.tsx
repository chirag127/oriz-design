import type { Metadata } from 'next';
import { ToolPage } from '@/components/design/ToolPage';
import { ContrastTool } from '@/components/design/tools/ContrastTool';
import { pageMetadata } from '@/lib/site';
import { getTool, toolHref } from '@/lib/tools';

const tool = getTool('contrast');

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: toolHref(tool.slug),
  keywords: tool.keywords,
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <ContrastTool />
    </ToolPage>
  );
}
