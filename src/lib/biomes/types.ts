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
 * Typography configuration for a biome.
 * Defines font families, sizes, weights, and spacing.
 */
export interface TypographyConfig {
  fontFamily: {
    primary: string;
    secondary?: string;
    mono?: string;
  };
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
  };
  fontWeight: {
    normal: number;
    medium: number;
    semibold: number;
    bold: number;
  };
  letterSpacing: {
    tight: string;
    normal: string;
    wide: string;
  };
  lineHeight: {
    tight: number;
    normal: number;
    relaxed: number;
  };
}

/**
 * Motion/animation profile for a biome.
 * Defines timing functions, durations, and easing curves.
 */
export interface MotionProfile {
  // Animation durations (in milliseconds)
  duration: {
    fast: number;
    normal: number;
    slow: number;
  };
  // Timing functions (CSS easing functions)
  easing: {
    default: string;
    enter: string;
    exit: string;
    bounce?: string;
  };
  // Stagger delays for sequential animations
  stagger: {
    fast: number;
    normal: number;
    slow: number;
  };
}

/**
 * Animation configuration for a biome.
 * Defines which animations are enabled and their characteristics.
 */
export interface AnimationConfig {
  // Enable/disable animations
  enabled: boolean;
  // Reduce motion preference
  respectReducedMotion: boolean;
  // Background effects
  backgroundEffects?: {
    type: 'static' | 'gradient' | 'particles' | 'grid' | 'flow' | 'none';
    intensity: 'low' | 'medium' | 'high';
  };
  // Microinteractions
  microinteractions?: {
    hover: boolean;
    focus: boolean;
    click: boolean;
    load: boolean;
  };
}

/**
 * Theme configuration for a biome.
 * Defines colors, visual identity, typography, motion, and atmosphere.
 */
export interface ThemeConfig {
  // Core colors
  primaryColor: string;
  secondaryColor?: string;
  backgroundColor: string;
  textColor: string;
  // Accent and semantic colors
  accentColor?: string;
  borderColor?: string;
  surfaceColor?: string;
  // Color palette variations
  palette?: string[];
  // Typography
  typography: TypographyConfig;
  // Motion profile
  motion: MotionProfile;
  // Animation settings
  animations: AnimationConfig;
  // Theme mutation rules
  colorShift?: 'hue' | 'saturation' | 'brightness' | 'none';
  // Time-based variations
  timeBasedShift?: boolean;
}

/**
 * Hover behavior configuration.
 * Defines how elements respond to hover interactions.
 */
export interface HoverBehavior {
  enabled: boolean;
  // Hover effect type
  type?: 'reveal' | 'lift' | 'glow' | 'distort' | 'pulse' | 'none';
  // Intensity of hover effect (0-1)
  intensity?: number;
  // Transition duration in ms
  duration?: number;
  // Scale factor on hover
  scale?: number;
  // Additional hover parameters
  params?: Record<string, unknown>;
}

/**
 * Drag and throw behavior configuration.
 * Defines how elements respond to drag interactions.
 */
export interface DragBehavior {
  enabled: boolean;
  // Drag constraint type
  constraint?: 'none' | 'grid' | 'horizontal' | 'vertical' | 'circular' | 'boundary';
  // Whether to snap to grid/positions
  snap?: boolean;
  // Throw/momentum behavior
  throw?: {
    enabled: boolean;
    // Friction coefficient (0-1, lower = more friction)
    friction?: number;
    // Maximum throw velocity
    maxVelocity?: number;
    // Decay rate
    decay?: number;
  };
  // Additional drag parameters
  params?: Record<string, unknown>;
}

/**
 * Scroll-based distortion configuration.
 * Defines how the environment responds to scrolling.
 */
export interface ScrollDistortion {
  enabled: boolean;
  // Distortion type
  type?: 'none' | 'parallax' | 'warp' | 'glitch' | 'stretch' | 'rotate';
  // Intensity of scroll effect (0-1)
  intensity?: number;
  // Speed multiplier for scroll effects
  speed?: number;
  // Additional scroll parameters
  params?: Record<string, unknown>;
}

/**
 * Gravity/sticky/floaty/glitchy behavior configuration.
 * Defines the physics rules for element movement.
 */
export interface PhysicsBehavior {
  // Gravity type
  gravity?: 'none' | 'down' | 'up' | 'center' | 'random' | 'glitchy';
  // Gravity strength (0-1)
  gravityStrength?: number;
  // Sticky behavior
  sticky?: {
    enabled: boolean;
    // Sticky strength (0-1)
    strength?: number;
    // Sticky targets (e.g., 'edges', 'center', 'elements')
    targets?: string[];
  };
  // Floaty behavior (buoyancy/anti-gravity)
  floaty?: {
    enabled: boolean;
    // Float strength (0-1)
    strength?: number;
    // Float direction
    direction?: 'up' | 'down' | 'random';
  };
  // Glitchy behavior (random perturbations)
  glitchy?: {
    enabled: boolean;
    // Glitch intensity (0-1)
    intensity?: number;
    // Glitch frequency (per second)
    frequency?: number;
    // Glitch type
    type?: 'position' | 'rotation' | 'scale' | 'all';
  };
  // Additional physics parameters
  params?: Record<string, unknown>;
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
  // Physics style (legacy, use physicsBehavior for detailed config)
  physics?: 'none' | 'momentum' | 'attraction' | 'repulsion';
  // Detailed hover behavior
  hover?: HoverBehavior;
  // Detailed drag/throw behavior
  drag?: DragBehavior;
  // Scroll-based distortions
  scroll?: ScrollDistortion;
  // Physics behavior (gravity/sticky/floaty/glitchy)
  physicsBehavior?: PhysicsBehavior;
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
