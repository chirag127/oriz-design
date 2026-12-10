import type { Metadata } from 'next';
import { ToolPage } from '@/components/design/ToolPage';
import { ShadowTool } from '@/components/design/tools/ShadowTool';
import { pageMetadata } from '@/lib/site';
import { getTool, toolHref } from '@/lib/tools';

const tool = getTool('shadow');

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: toolHref(tool.slug),
  keywords: tool.keywords,
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <ShadowTool />
    </ToolPage>
  );
}
