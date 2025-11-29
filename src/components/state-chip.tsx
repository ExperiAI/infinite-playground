'use client';

import type { PlaygroundState } from '@/lib/state';

interface StateChipProps {
  state: PlaygroundState;
  theme: {
    primaryColor: string;
    textColor: string;
    backgroundColor: string;
  };
}

export function StateChip({ state, theme }: StateChipProps) {
  return (
    <div 
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs sm:text-sm"
      style={{
        backgroundColor: `${theme.primaryColor}20`,
        color: theme.textColor,
      }}
      title={`Biome: ${state.biomeId}${state.locked ? ' (Locked)' : ''}${state.seed ? ` | Seed: ${state.seed}` : ''}`}
    >
      <span className="opacity-70">State:</span>
      <code className="font-mono opacity-90">{state.biomeId}</code>
      {state.locked && (
        <span className="opacity-70" title="This state is locked">🔒</span>
      )}
    </div>
  );
}
