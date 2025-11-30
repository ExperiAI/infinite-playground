/**
 * Playground State Management
 * 
 * Manages the state of the Infinite Playground, including:
 * - Active biome
 * - Locked state (prevents regeneration)
 * - State encoding/decoding for URL sharing
 */

import { biomeRegistry, type Biome, type BiomeSelectionStrategy } from '@/lib/biomes';
import { generateBiomeFromAPI, getCachedBiome, cacheBiome, getGenerationContext } from '@/lib/biomes/client-generator';

/**
 * Playground state that can be encoded in URL parameters
 */
export interface PlaygroundState {
  biomeId: string;
  locked: boolean;
  seed?: string; // Optional seed for deterministic generation (now string for generated biomes)
}

/**
 * Get the initial playground state from URL params or generate a new one
 * 
 * Now uses dynamic biome generation via LLM instead of static registry.
 */
export async function getInitialState(strategy: BiomeSelectionStrategy = 'random'): Promise<PlaygroundState> {
  if (typeof window === 'undefined') {
    // Server-side: return default state
    return {
      biomeId: 'generating',
      locked: false,
    };
  }

  // Check URL parameters first
  const urlParams = new URLSearchParams(window.location.search);
  const biomeId = urlParams.get('biome');
  const locked = urlParams.get('locked') === 'true';
  const seedParam = urlParams.get('seed');
  const seed = seedParam || undefined;

  // If biome ID is provided, try to use cached version
  if (biomeId) {
    const cachedBiome = getCachedBiome(biomeId);
    if (cachedBiome) {
      return {
        biomeId,
        locked,
        seed: seed || Date.now().toString(),
      };
    }
    
    // If it's a static biome ID, use it
    if (biomeRegistry.has(biomeId)) {
      return {
        biomeId,
        locked,
        seed: seed || Date.now().toString(),
      };
    }
  }

  // Check session storage for locked state
  const storedState = sessionStorage.getItem('infinite-playground-state');
  if (storedState) {
    try {
      const parsed = JSON.parse(storedState) as PlaygroundState;
      if (parsed.locked) {
        // Check if biome is cached
        const cachedBiome = getCachedBiome(parsed.biomeId);
        if (cachedBiome || biomeRegistry.has(parsed.biomeId)) {
          return parsed;
        }
      }
    } catch (error) {
      console.warn('Failed to parse stored state:', error);
    }
  }

  // Generate new biome using LLM
  const context = getGenerationContext(seed);
  const generatedBiome = await generateBiomeFromAPI(context);
  
  // Cache the generated biome
  cacheBiome(generatedBiome);

  const newState: PlaygroundState = {
    biomeId: generatedBiome.id,
    locked: false,
    seed: context.seed,
  };

  // Store in session storage
  sessionStorage.setItem('infinite-playground-state', JSON.stringify(newState));

  return newState;
}

/**
 * Get the active biome from state
 * Checks cache first, then static registry, then throws error
 */
export function getBiomeFromState(state: PlaygroundState): Biome {
  // Try cached biome first (for generated biomes)
  const cachedBiome = getCachedBiome(state.biomeId);
  if (cachedBiome) {
    return cachedBiome;
  }

  // Fall back to static registry
  const biome = biomeRegistry.get(state.biomeId);
  if (biome) {
    return biome;
  }

  throw new Error(`Biome with id "${state.biomeId}" not found in cache or registry.`);
}

/**
 * Generate a new playground state (only if not locked)
 * Now uses dynamic biome generation
 */
export async function generateNewState(
  currentState: PlaygroundState,
  strategy: BiomeSelectionStrategy = 'random'
): Promise<PlaygroundState> {
  if (currentState.locked) {
    return currentState; // Don't regenerate if locked
  }

  // Generate new biome using LLM
  const context = getGenerationContext();
  const generatedBiome = await generateBiomeFromAPI(context);
  
  // Cache the generated biome
  cacheBiome(generatedBiome);

  const newState: PlaygroundState = {
    biomeId: generatedBiome.id,
    locked: false,
    seed: context.seed,
  };

  // Store in session storage
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('infinite-playground-state', JSON.stringify(newState));
  }

  return newState;
}

/**
 * Lock the current state (prevents regeneration)
 */
export function lockState(state: PlaygroundState): PlaygroundState {
  const lockedState: PlaygroundState = {
    ...state,
    locked: true,
  };

  // Store in session storage
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('infinite-playground-state', JSON.stringify(lockedState));
  }

  return lockedState;
}

/**
 * Unlock the current state (allows regeneration)
 */
export function unlockState(state: PlaygroundState): PlaygroundState {
  const unlockedState: PlaygroundState = {
    ...state,
    locked: false,
  };

  // Store in session storage
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('infinite-playground-state', JSON.stringify(unlockedState));
  }

  return unlockedState;
}

/**
 * Switch to a specific biome
 * Supports both generated (cached) and static biomes
 */
export function switchBiome(state: PlaygroundState, biomeId: string): PlaygroundState {
  if (state.locked) {
    return state; // Don't switch if locked
  }

  // Check if biome exists (cached or static)
  const cachedBiome = getCachedBiome(biomeId);
  const staticBiome = biomeRegistry.get(biomeId);
  
  if (!cachedBiome && !staticBiome) {
    throw new Error(`Biome with id "${biomeId}" not found in cache or registry.`);
  }

  const newState: PlaygroundState = {
    ...state,
    biomeId,
    seed: Date.now().toString(),
  };

  // Store in session storage
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('infinite-playground-state', JSON.stringify(newState));
  }

  return newState;
}

/**
 * Encode state to URL parameters
 */
export function encodeStateToUrl(state: PlaygroundState): string {
  const params = new URLSearchParams();
  params.set('biome', state.biomeId);
  if (state.locked) {
    params.set('locked', 'true');
  }
  if (state.seed) {
    params.set('seed', state.seed.toString());
  }
  return params.toString();
}

/**
 * Get shareable URL for the current state
 */
export function getShareableUrl(state: PlaygroundState): string {
  if (typeof window === 'undefined') {
    return '';
  }
  const params = encodeStateToUrl(state);
  return `${window.location.origin}${window.location.pathname}?${params}`;
}
