'use client';

import { useMemo } from 'react';
import { biomeRegistry, type Biome } from '@/lib/biomes';
import { getAllCachedBiomes } from '@/lib/biomes/client-generator';
import type { PlaygroundState } from '@/lib/state';

interface BiomeNavigationProps {
  activeBiome: Biome;
  state: PlaygroundState;
  onBiomeSwitch: (biomeId: string) => void;
}

export function BiomeNavigation({ activeBiome, state, onBiomeSwitch }: BiomeNavigationProps) {
  // Get both static and generated (cached) biomes
  const allBiomes = useMemo(() => {
    const staticBiomes = biomeRegistry.getAll();
    const cachedBiomes = getAllCachedBiomes();
    
    // Combine and deduplicate by ID (cached biomes take precedence)
    const biomeMap = new Map<string, Biome>();
    
    // Add static biomes first
    staticBiomes.forEach(biome => {
      biomeMap.set(biome.id, biome);
    });
    
    // Add cached biomes (will overwrite static if same ID)
    cachedBiomes.forEach(biome => {
      biomeMap.set(biome.id, biome);
    });
    
    return Array.from(biomeMap.values());
  }, []); // Re-compute when component mounts or when needed
  
  const theme = activeBiome.theme;

  return (
    <nav className="w-full">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {allBiomes.map((biome) => {
          const isActive = biome.id === activeBiome.id;
          const isDisabled = state.locked && !isActive;

          return (
            <button
              key={biome.id}
              onClick={() => !isDisabled && onBiomeSwitch(biome.id)}
              disabled={isDisabled}
              className={`
                px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-sm sm:text-base font-medium
                transition-all duration-200
                ${isActive 
                  ? 'ring-2 ring-offset-2' 
                  : 'opacity-70 hover:opacity-100'
                }
                ${isDisabled 
                  ? 'cursor-not-allowed opacity-40' 
                  : 'cursor-pointer'
                }
              `}
              style={{
                backgroundColor: isActive 
                  ? theme.primaryColor 
                  : `${theme.primaryColor}15`,
                color: isActive 
                  ? theme.backgroundColor 
                  : theme.textColor,
                borderColor: theme.primaryColor,
              }}
              data-ring-color={theme.primaryColor}
              title={isDisabled ? 'Unlock to switch biomes' : biome.description}
            >
              {biome.name}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
