'use client';

import { LockIcon, ShuffleIcon, UnlockIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import {
  HARMONY_KINDS,
  type HarmonyKind,
  harmony,
  normalizeHex,
  paletteToCss,
  randomPalette,
  seededRandom,
  tintsAndShades,
} from '@/lib/color/core';
import { CodeBlock, ColorField, SwatchCard } from '../shared';

export function PaletteTool() {
  const [base, setBase] = useState('#2563eb');
  const [kind, setKind] = useState<HarmonyKind>('triadic');
  const [seed, setSeed] = useState(42);
  const [locked, setLocked] = useState<(string | null)[]>([null, null, null, null, null]);

  const safeBase = normalizeHex(base) ?? '#2563eb';
  const harmonyColors = useMemo(() => harmony(safeBase, kind), [safeBase, kind]);
  const rampColors = useMemo(() => tintsAndShades(safeBase, 4), [safeBase]);
  const randomColors = useMemo(() => randomPalette(5, seededRandom(seed), locked), [seed, locked]);

  const toggleLock = (index: number, hex: string) => {
    setLocked((prev) => prev.map((item, i) => (i === index ? (item ? null : hex) : item)));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>OKLCH harmony palette</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <ColorField id="palette-base" label="Base color" value={base} onChange={setBase} />
            <div className="grid gap-1.5">
              <Label htmlFor="harmony-kind">Harmony</Label>
              <NativeSelect
                id="harmony-kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as HarmonyKind)}
              >
                {HARMONY_KINDS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-5" data-testid="harmony-swatches">
            {harmonyColors.map((hex, i) => (
              <SwatchCard key={`${hex}-${i}`} hex={hex} label={`Color ${i + 1}`} />
            ))}
          </div>

          <CodeBlock label="Harmony CSS custom properties" code={paletteToCss(harmonyColors, 'palette')} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tints and shades</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
            {rampColors.map((hex, i) => (
              <SwatchCard
                key={`${hex}-${i}`}
                hex={hex}
                label={i === 4 ? 'Base' : i < 4 ? `Shade ${4 - i}` : `Tint ${i - 4}`}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>Random palette with locks</CardTitle>
          <Button type="button" onClick={() => setSeed((s) => s + 1)}>
            <ShuffleIcon aria-hidden="true" />
            <span>Shuffle unlocked</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-5" data-testid="random-swatches">
            {randomColors.map((hex, i) => {
              const isLocked = locked[i] !== null;
              return (
                <SwatchCard
                  key={`rand-${i}`}
                  hex={hex}
                  label={isLocked ? 'Locked' : `Slot ${i + 1}`}
                  extra={
                    <Button
                      type="button"
                      size="sm"
                      variant={isLocked ? 'secondary' : 'ghost'}
                      onClick={() => toggleLock(i, hex)}
                      aria-pressed={isLocked}
                      aria-label={isLocked ? `Unlock slot ${i + 1}` : `Lock slot ${i + 1}`}
                    >
                      {isLocked ? <LockIcon aria-hidden="true" /> : <UnlockIcon aria-hidden="true" />}
                      <span>{isLocked ? 'Locked' : 'Lock'}</span>
                    </Button>
                  }
                />
              );
            })}
          </div>
          <CodeBlock label="Random palette CSS" code={paletteToCss(randomColors, 'random')} />
        </CardContent>
      </Card>
    </div>
  );
}
