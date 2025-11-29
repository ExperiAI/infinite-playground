/**
 * Core types for the Infinite Playground biome system.
 * 
 * A biome is a self-contained ruleset that defines the entire experience
 * for a session, including layout, visuals, interactions, and mutations.
 */

/**
 * Layout configuration for a biome.
 * Defines how elements are arranged and structured.
 */
export interface LayoutConfig {
  type: 'grid' | 'flow' | 'void' | 'custom';
  // Grid-specific options
  gridColumns?: number;
  gridRows?: number;
  snapToGrid?: boolean;
  // Flow-specific options
  fluid?: boolean;
  allowOverlap?: boolean;
  // Void-specific options
  sparse?: boolean;
  centered?: boolean;
  // Custom layout parameters
  customParams?: Record<string, unknown>;
}

/**
 * Theme configuration for a biome.
 * Defines colors, visual identity, and atmosphere.
 */
export interface ThemeConfig {
  primaryColor: string;
  secondaryColor?: string;
  backgroundColor: string;
  textColor: string;
  // Color palette variations
  palette?: string[];
  // Theme mutation rules
  colorShift?: 'hue' | 'saturation' | 'brightness' | 'none';
  // Time-based variations
  timeBasedShift?: boolean;
}

/**
 * Interaction configuration for a biome.
 * Defines how users interact with the environment.
 */
export interface InteractionConfig {
  // Click/tap behavior
  onClick?: 'create' | 'modify' | 'remove' | 'none';
  // Drag behavior
  draggable?: boolean;
  // Hover effects
  hoverEffects?: boolean;
  // Mouse/touch movement effects
  movementEffects?: boolean;
  // Physics style
  physics?: 'none' | 'momentum' | 'attraction' | 'repulsion';
  // Custom interaction handlers
  customHandlers?: Record<string, unknown>;
}

/**
 * Mutation rules for a biome.
 * Defines how the biome evolves over time, between visits, or in response to actions.
 */
export interface MutationRules {
  // Time-based mutations
  timeBased?: {
    enabled: boolean;
    factors: Array<'hour' | 'day' | 'week' | 'month'>;
  };
  // Visit-based mutations
  visitBased?: {
    enabled: boolean;
    factors: Array<'count' | 'frequency' | 'lastVisit'>;
  };
  // User action mutations
  actionBased?: {
    enabled: boolean;
    triggers: string[];
  };
  // Random mutations
  random?: {
    enabled: boolean;
    intensity: 'low' | 'medium' | 'high';
  };
  // Custom mutation logic
  custom?: Record<string, unknown>;
}

/**
 * Complete biome definition.
 * This is the core interface that all biomes must implement.
 */
export interface Biome {
  id: string;
  name: string;
  description: string;
  layout: LayoutConfig;
  theme: ThemeConfig;
  interactions: InteractionConfig;
  mutations: MutationRules;
}

/**
 * Biome selection strategy.
 * Determines how a biome is chosen for a session.
 */
export type BiomeSelectionStrategy = 
  | 'random'
  | 'time-based'
  | 'round-robin'
  | 'weighted-random'
  | 'deterministic';
