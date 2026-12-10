'use client';

import { AdsProvider } from '@chirag127/ads';
import { ConsentBanner, ConsentSettingsButton } from '@chirag127/consent';
import { SiteShell as KitShell, type SiteFooterProps, type SiteNav } from '@chirag127/layout';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { BASE_PATH } from '@/lib/site';

interface DesignShellProps {
  readonly nav: SiteNav;
  readonly footer: Omit<SiteFooterProps, 'linkComponent'>;
  readonly brandIcon: ReactNode;
  readonly children: ReactNode;
}

/** Client wrapper around the oriz-kit shell, ads provider and consent banner. */
export function DesignShell({ nav, footer, brandIcon, children }: DesignShellProps) {
  const pathname = usePathname() ?? '/';
  return (
    <AdsProvider
      enabled={process.env.NEXT_PUBLIC_ADS_ENABLED}
      client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT}
    >
      <div className="oriz-shell">
        <KitShell
          brand={{ name: 'Oriz Design', href: '/', icon: brandIcon }}
          nav={nav}
          currentPath={pathname}
          linkComponent={Link}
          footer={{
            ...footer,
            bottom: (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>{footer.bottom}</span>
                <ConsentSettingsButton className="underline underline-offset-4 hover:text-foreground" />
              </div>
            ),
          }}
          search={false}
          mainClassName="block"
        >
          {children}
        </KitShell>
      </div>
      <ConsentBanner privacyHref={`${BASE_PATH}/privacy/`} />
    </AdsProvider>
  );
}
