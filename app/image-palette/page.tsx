import type { Metadata } from 'next';
import { ToolPage } from '@/components/design/ToolPage';
import { ImagePaletteTool } from '@/components/design/tools/ImagePaletteTool';
import { pageMetadata } from '@/lib/site';
import { getTool, toolHref } from '@/lib/tools';

const tool = getTool('image-palette');

export const metadata: Metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: toolHref(tool.slug),
  keywords: tool.keywords,
});

export default function Page() {
  return (
    <ToolPage tool={tool}>
      <ImagePaletteTool />
    </ToolPage>
  );
}
