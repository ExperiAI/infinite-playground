'use client';

import type { Biome } from '@/lib/biomes';

interface BiomeIndicatorProps {
  biome: Biome;
}

export function BiomeIndicator({ biome }: BiomeIndicatorProps) {
  const theme = biome.theme;

  return (
    <div 
      className="inline-block px-4 py-3 sm:px-6 sm:py-4 rounded-lg border-2 w-full sm:w-auto"
      style={{ 
        borderColor: theme.primaryColor,
        backgroundColor: `${theme.primaryColor}15`,
      }}
    >
      <h2 
        className="text-xl sm:text-2xl font-semibold mb-1"
        style={{ color: theme.primaryColor }}
      >
        {biome.name}
      </h2>
      <p 
        className="text-sm sm:text-base opacity-80"
        style={{ color: theme.textColor }}
      >
        {biome.description}
      </p>
    </div>
  );
}
