/**
 * Playground State Management
 * 
 * Manages the state of the Infinite Playground, including:
 * - Active biome
 * - Locked state (prevents regeneration)
 * - State encoding/decoding for URL sharing
 */

import { biomeRegistry, type Biome, type BiomeSelectionStrategy } from '@/lib/biomes';

/**
 * Playground state that can be encoded in URL parameters
 */
export interface PlaygroundState {
  biomeId: string;
  locked: boolean;
  seed?: number; // Optional seed for deterministic generation
}

/**
 * Get the initial playground state from URL params or generate a new one
 */
export function getInitialState(strategy: BiomeSelectionStrategy = 'random'): PlaygroundState {
  if (typeof window === 'undefined') {
    // Server-side: return default state
    return {
      biomeId: 'grid',
      locked: false,
    };
  }

  // Check URL parameters first
  const urlParams = new URLSearchParams(window.location.search);
  const biomeId = urlParams.get('biome');
  const locked = urlParams.get('locked') === 'true';
  const seedParam = urlParams.get('seed');
  const seed = seedParam ? parseInt(seedParam, 10) : undefined;

  // If biome ID is provided and valid, use it
  if (biomeId && biomeRegistry.has(biomeId)) {
    return {
      biomeId,
      locked,
      seed,
    };
  }

  // Check session storage for locked state
  const storedState = sessionStorage.getItem('infinite-playground-state');
  if (storedState) {
    try {
      const parsed = JSON.parse(storedState) as PlaygroundState;
      if (parsed.locked && biomeRegistry.has(parsed.biomeId)) {
        return parsed;
      }
    } catch (error) {
      console.warn('Failed to parse stored state:', error);
    }
  }

  // Generate new state
  const selectedBiome = biomeRegistry.select(strategy);
  if (!selectedBiome) {
    throw new Error('Failed to select a biome. No biomes are registered.');
  }

  const newState: PlaygroundState = {
    biomeId: selectedBiome.id,
    locked: false,
    seed: Date.now(), // Use timestamp as seed for uniqueness
  };

  // Store in session storage
  sessionStorage.setItem('infinite-playground-state', JSON.stringify(newState));

  return newState;
}

/**
 * Get the active biome from state
 */
export function getBiomeFromState(state: PlaygroundState): Biome {
  const biome = biomeRegistry.get(state.biomeId);
  if (!biome) {
    throw new Error(`Biome with id "${state.biomeId}" not found.`);
  }
  return biome;
}

/**
 * Generate a new playground state (only if not locked)
 */
export function generateNewState(
  currentState: PlaygroundState,
  strategy: BiomeSelectionStrategy = 'random'
): PlaygroundState {
  if (currentState.locked) {
    return currentState; // Don't regenerate if locked
  }

  const selectedBiome = biomeRegistry.select(strategy);
  if (!selectedBiome) {
    throw new Error('Failed to select a biome. No biomes are registered.');
  }

  const newState: PlaygroundState = {
    biomeId: selectedBiome.id,
    locked: false,
    seed: Date.now(),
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
 */
export function switchBiome(state: PlaygroundState, biomeId: string): PlaygroundState {
  if (!biomeRegistry.has(biomeId)) {
    throw new Error(`Biome with id "${biomeId}" not found.`);
  }

  if (state.locked) {
    return state; // Don't switch if locked
  }

  const newState: PlaygroundState = {
    ...state,
    biomeId,
    seed: Date.now(),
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
