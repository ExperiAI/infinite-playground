'use client';

import type { Biome } from '@/lib/biomes';
import { getTransition, shouldAnimate } from '@/lib/themes';

interface BiomeIndicatorProps {
  biome: Biome;
}

export function BiomeIndicator({ biome }: BiomeIndicatorProps) {
  const theme = biome.theme;
  const animated = shouldAnimate(theme);
  const microinteractions = theme.animations.microinteractions;

  return (
    <div 
      className="inline-block px-4 py-3 sm:px-6 sm:py-4 rounded-lg border-2 w-full sm:w-auto"
      style={{ 
        borderColor: theme.primaryColor,
        backgroundColor: theme.surfaceColor || `${theme.primaryColor}15`,
        fontFamily: `var(--font-primary)`,
        transition: animated && microinteractions?.hover
          ? getTransition(theme, ['transform', 'border-color', 'background-color'], 'fast')
          : 'none',
      }}
      onMouseEnter={(e) => {
        if (animated && microinteractions?.hover) {
          e.currentTarget.style.transform = 'scale(1.02)';
          e.currentTarget.style.borderColor = theme.accentColor || theme.primaryColor;
        }
      }}
      onMouseLeave={(e) => {
        if (animated && microinteractions?.hover) {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.borderColor = theme.primaryColor;
        }
      }}
    >
      <h2 
        className="text-xl sm:text-2xl font-semibold mb-1"
        style={{ 
          color: theme.primaryColor,
          fontFamily: `var(--font-primary)`,
          fontWeight: 'var(--font-weight-semibold)',
          letterSpacing: 'var(--letter-spacing-tight)',
        }}
      >
        {biome.name}
      </h2>
      <p 
        className="text-sm sm:text-base opacity-80"
        style={{ 
          color: theme.textColor,
          fontFamily: `var(--font-primary)`,
          fontSize: 'var(--font-size-sm)',
          lineHeight: 'var(--line-height-normal)',
        }}
      >
        {biome.description}
      </p>
    </div>
  );
}
