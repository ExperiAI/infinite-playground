/**
 * Client-Side Biome Generator
 * 
 * Calls the server-side API route to generate biomes.
 * Never calls OpenAI directly from the client.
 */

import type { Biome } from './types';

interface GenerationContext {
  timestamp: number;
  viewport: { width: number; height: number };
  seed: string;
  previousBiomes?: string[];
}

/**
 * Generate a biome by calling the server API
 */
export async function generateBiomeFromAPI(context: GenerationContext): Promise<Biome> {
  try {
    const response = await fetch('/api/generate-biome', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(context),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.biome;
  } catch (error) {
    console.error('Failed to generate biome from API:', error);
    throw error;
  }
}

/**
 * Get cached biome from session storage
 */
export function getCachedBiome(biomeId: string): Biome | null {
  if (typeof window === 'undefined') return null;

  try {
    const cached = sessionStorage.getItem(`infinite-playground-biome-${biomeId}`);
    if (cached) {
      return JSON.parse(cached) as Biome;
    }
  } catch (error) {
    console.warn('Failed to read cached biome:', error);
  }

  return null;
}

/**
 * Cache a biome in session storage
 */
export function cacheBiome(biome: Biome): void {
  if (typeof window === 'undefined') return;

  try {
    sessionStorage.setItem(
      `infinite-playground-biome-${biome.id}`,
      JSON.stringify(biome)
    );
  } catch (error) {
    console.warn('Failed to cache biome:', error);
  }
}

/**
 * Get generation context from current environment
 */
export function getGenerationContext(seed?: string): GenerationContext {
  return {
    timestamp: Date.now(),
    viewport: {
      width: typeof window !== 'undefined' ? window.innerWidth : 1920,
      height: typeof window !== 'undefined' ? window.innerHeight : 1080,
    },
    seed: seed || Math.random().toString(36).substring(7),
    previousBiomes: getPreviousBiomeIds(),
  };
}

/**
 * Get list of previously seen biome IDs from session storage
 */
function getPreviousBiomeIds(): string[] {
  if (typeof window === 'undefined') return [];

  const ids: string[] = [];
  try {
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key?.startsWith('infinite-playground-biome-')) {
        const biomeId = key.replace('infinite-playground-biome-', '');
        ids.push(biomeId);
      }
    }
  } catch (error) {
    console.warn('Failed to read previous biome IDs:', error);
  }

  return ids;
}

/**
 * Get all cached biomes from session storage
 */
export function getAllCachedBiomes(): Biome[] {
  if (typeof window === 'undefined') return [];

  const biomes: Biome[] = [];
  try {
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key?.startsWith('infinite-playground-biome-')) {
        const cached = sessionStorage.getItem(key);
        if (cached) {
          try {
            const biome = JSON.parse(cached) as Biome;
            biomes.push(biome);
          } catch (error) {
            console.warn(`Failed to parse cached biome from key ${key}:`, error);
          }
        }
      }
    }
  } catch (error) {
    console.warn('Failed to read cached biomes:', error);
  }

  return biomes;
}
