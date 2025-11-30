'use client';

import type { Biome } from '@/lib/biomes';
import { getTransition, shouldAnimate, sanitizeTheme } from '@/lib/themes';

interface BiomeIndicatorProps {
  biome: Biome;
}

export function BiomeIndicator({ biome }: BiomeIndicatorProps) {
  // Sanitize theme to ensure all values are valid
  const safeTheme = sanitizeTheme(biome.theme);
  const animated = shouldAnimate(safeTheme);
  const microinteractions = safeTheme.animations.microinteractions;

  return (
    <div 
      className="inline-block px-4 py-3 sm:px-6 sm:py-4 rounded-lg border-2 w-full sm:w-auto"
      style={{ 
        borderColor: safeTheme.primaryColor,
        backgroundColor: safeTheme.surfaceColor || `${safeTheme.primaryColor}15`,
        fontFamily: `var(--font-primary)`,
        transition: animated && microinteractions?.hover
          ? getTransition(safeTheme, ['transform', 'border-color', 'background-color'], 'fast')
          : 'none',
      }}
      onMouseEnter={(e) => {
        if (animated && microinteractions?.hover) {
          e.currentTarget.style.transform = 'scale(1.02)';
          e.currentTarget.style.borderColor = safeTheme.accentColor || safeTheme.primaryColor;
        }
      }}
      onMouseLeave={(e) => {
        if (animated && microinteractions?.hover) {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.borderColor = safeTheme.primaryColor;
        }
      }}
    >
      <h2 
        className="text-xl sm:text-2xl font-semibold mb-1"
        style={{ 
          color: safeTheme.primaryColor,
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
          color: safeTheme.textColor,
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
