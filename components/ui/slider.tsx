'use client';

import { Slider as BaseSlider } from '@base-ui/react/slider';
import { cn } from '@/lib/utils';

interface SliderProps {
  readonly id?: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step?: number;
  readonly ariaLabel: string;
  readonly onChange: (value: number) => void;
  readonly className?: string;
}

export function Slider({
  id,
  value,
  min,
  max,
  step = 1,
  ariaLabel,
  onChange,
  className,
}: SliderProps) {
  return (
    <BaseSlider.Root
      id={id}
      value={value}
      min={min}
      max={max}
      step={step}
      onValueChange={(next) => {
        if (typeof next === 'number') onChange(next);
      }}
      className={cn('relative flex w-full touch-none items-center py-2 select-none', className)}
    >
      <BaseSlider.Control className="flex w-full items-center">
        <BaseSlider.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted">
          <BaseSlider.Indicator className="h-full bg-primary" />
          <BaseSlider.Thumb
            getAriaLabel={() => ariaLabel}
            className="block size-4 rounded-full border border-primary bg-background shadow-sm transition-shadow focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
