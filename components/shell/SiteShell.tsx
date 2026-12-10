// Server component: builds the grouped sidebar nav from lib/tools.ts at build time so tool copy never ships
// to every page. Header, sidebar, drawer and footer come from @chirag127/layout (nothing is sticky).
import type { NavGroup, SiteNav } from '@chirag127/layout';
import type { ReactNode } from 'react';
import { TOOL_GROUPS, TOOLS, toolHref } from '@/lib/tools';
import { DesignShell } from './DesignShell';

const groups: NavGroup[] = TOOL_GROUPS.map((group) => ({
  title: group.title,
  defaultOpen: true,
  items: TOOLS.filter((tool) => tool.group === group.id).map((tool) => ({
    title: tool.shortName,
    href: toolHref(tool.slug),
  })),
}));

const NAV: SiteNav = {
  label: 'Design tools',
  items: [{ title: 'All design tools', href: '/' }],
  groups,
  bottomItems: [{ title: 'Privacy', href: '/privacy/' }],
};

const BRAND_ICON = (
  <span
    className="grid size-7 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
    aria-hidden="true"
  >
    DES
  </span>
);

interface SiteShellProps {
  readonly children: ReactNode;
}

export function SiteShell({ children }: SiteShellProps) {
  const year = new Date().getFullYear();
  return (
    <DesignShell
      nav={NAV}
      brandIcon={BRAND_ICON}
      footer={{
        brandName: 'Oriz Design',
        tagline:
          'Free color, accessibility, typography, CSS and brand design tools that run in your browser. Files stay on your device.',
        columns: [
          {
            title: 'Color and checks',
            items: [
              { title: 'Color converter', href: '/color/' },
              { title: 'Palette generator', href: '/palette/' },
              { title: 'Image palette', href: '/image-palette/' },
              { title: 'Contrast checker', href: '/contrast/' },
              { title: 'Color-blind simulator', href: '/color-blind/' },
            ],
          },
          {
            title: 'Type, CSS and brand',
            items: [
              { title: 'Type scale', href: '/type-scale/' },
              { title: 'Font pairs', href: '/font-pairs/' },
              { title: 'Box shadow', href: '/shadow/' },
              { title: 'Brand kit', href: '/brand-kit/' },
              { title: 'Favicon generator', href: '/favicon/' },
            ],
          },
          {
            title: 'More',
            items: [
              { title: 'Privacy policy', href: '/privacy/' },
              { title: 'Oriz home', href: 'https://oriz.in/' },
              { title: 'AI and account settings', href: 'https://oriz.in/settings/' },
              { title: 'Source code (MIT)', href: 'https://github.com/chirag127/oriz-design' },
            ],
          },
        ],
        bottom: `© ${year} Oriz by Chirag Singhal. Built with culori (MIT) and Base UI (MIT).`,
      }}
    >
      {children}
    </DesignShell>
  );
}
