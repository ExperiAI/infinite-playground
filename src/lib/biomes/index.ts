/**
 * Biome System Entry Point
 * 
 * Exports all biome-related functionality and initializes the registry.
 */

import { biomeRegistry } from './registry';
import { allBiomes } from './biomes';
import type { Biome, BiomeSelectionStrategy } from './types';

// Register all biomes on module load
biomeRegistry.registerAll(allBiomes);

// Export types and interfaces
export type { 
  Biome, 
  BiomeSelectionStrategy, 
  LayoutConfig, 
  ThemeConfig, 
  TypographyConfig,
  MotionProfile,
  AnimationConfig,
  InteractionConfig, 
  MutationRules 
} from './types';

// Export registry
export { biomeRegistry };

// Export individual biomes (for direct access if needed)
export { gridBiome, flowBiome, voidBiome, allBiomes } from './biomes';

/**
 * Get the active biome for the current session.
 * Uses sessionStorage to persist biome selection across page reloads.
 */
export function getActiveBiome(strategy: BiomeSelectionStrategy = 'random'): Biome {
  // Check if we already have a biome for this session
  if (typeof window !== 'undefined') {
    const storedBiomeId = sessionStorage.getItem('infinite-playground-active-biome');
    if (storedBiomeId) {
      const biome = biomeRegistry.get(storedBiomeId);
      if (biome) {
        return biome;
      }
    }
  }

  // Select a new biome
  const selectedBiome = biomeRegistry.select(strategy);
  
  if (!selectedBiome) {
    throw new Error('Failed to select a biome. No biomes are registered.');
  }

  // Store the selected biome for this session
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('infinite-playground-active-biome', selectedBiome.id);
  }

  return selectedBiome;
}
