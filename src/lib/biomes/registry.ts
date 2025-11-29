/**
 * Biome Registry
 * 
 * Central registry for all available biomes in the Infinite Playground.
 * Provides biome registration, lookup, and selection functionality.
 */

import type { Biome, BiomeSelectionStrategy } from './types';

/**
 * Registry that stores all available biomes.
 */
class BiomeRegistry {
  private biomes: Map<string, Biome> = new Map();

  /**
   * Register a biome in the registry.
   */
  register(biome: Biome): void {
    if (this.biomes.has(biome.id)) {
      console.warn(`Biome with id "${biome.id}" already exists. Overwriting.`);
    }
    this.biomes.set(biome.id, biome);
  }

  /**
   * Register multiple biomes at once.
   */
  registerAll(biomes: Biome[]): void {
    biomes.forEach(biome => this.register(biome));
  }

  /**
   * Get a biome by ID.
   */
  get(id: string): Biome | undefined {
    return this.biomes.get(id);
  }

  /**
   * Get all registered biomes.
   */
  getAll(): Biome[] {
    return Array.from(this.biomes.values());
  }

  /**
   * Get all biome IDs.
   */
  getIds(): string[] {
    return Array.from(this.biomes.keys());
  }

  /**
   * Check if a biome exists.
   */
  has(id: string): boolean {
    return this.biomes.has(id);
  }

  /**
   * Get the number of registered biomes.
   */
  size(): number {
    return this.biomes.size;
  }

  /**
   * Select a biome based on the given strategy.
   */
  select(strategy: BiomeSelectionStrategy = 'random'): Biome | null {
    const allBiomes = this.getAll();
    
    if (allBiomes.length === 0) {
      console.error('No biomes registered in registry.');
      return null;
    }

    switch (strategy) {
      case 'random':
        return this.selectRandom(allBiomes);
      
      case 'time-based':
        return this.selectTimeBased(allBiomes);
      
      case 'round-robin':
        // For v0.1, fall back to random
        // Future: implement session-based round-robin
        return this.selectRandom(allBiomes);
      
      case 'weighted-random':
        // For v0.1, fall back to random
        return this.selectRandom(allBiomes);
      
      case 'deterministic':
        // For v0.1, fall back to random
        // Future: implement deterministic selection based on user/time
        return this.selectRandom(allBiomes);
      
      default:
        return this.selectRandom(allBiomes);
    }
  }

  /**
   * Select a random biome.
   */
  private selectRandom(biomes: Biome[]): Biome {
    const index = Math.floor(Math.random() * biomes.length);
    return biomes[index];
  }

  /**
   * Select a biome based on time of day.
   * Maps different hours to different biomes.
   */
  private selectTimeBased(biomes: Biome[]): Biome {
    const hour = new Date().getHours();
    // Map 24 hours to biome indices
    const index = hour % biomes.length;
    return biomes[index];
  }
}

// Export a singleton instance
export const biomeRegistry = new BiomeRegistry();
