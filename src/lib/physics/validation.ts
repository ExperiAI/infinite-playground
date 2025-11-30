/**
 * Physics Configuration Validation
 * 
 * Validates and normalizes biome interaction configs to ensure safe,
 * reasonable values even when LLM generates extreme or missing values.
 */

import type {
  HoverBehavior,
  DragBehavior,
  ScrollDistortion,
  PhysicsBehavior,
} from '@/lib/biomes/types';

/**
 * Safety bounds for physics values
 */
const SAFETY_BOUNDS = {
  // Hover
  hoverIntensity: { min: 0, max: 1 },
  hoverScale: { min: 0.5, max: 3 },
  hoverDuration: { min: 50, max: 2000 },
  
  // Drag
  dragFriction: { min: 0.1, max: 0.99 },
  dragMaxVelocity: { min: 0.1, max: 100 },
  dragDecay: { min: 0.5, max: 0.99 },
  
  // Scroll
  scrollIntensity: { min: 0, max: 2 },
  scrollSpeed: { min: 0.1, max: 5 },
  
  // Physics
  gravityStrength: { min: 0, max: 2 },
  stickyStrength: { min: 0, max: 1 },
  floatyStrength: { min: 0, max: 1 },
  glitchIntensity: { min: 0, max: 1 },
  glitchFrequency: { min: 0.01, max: 10 },
};

/**
 * Clamp a value between min and max
 */
function clamp(value: number, min: number, max: number): number {
  if (isNaN(value) || !isFinite(value)) {
    return (min + max) / 2; // Return middle value for invalid numbers
  }
  return Math.max(min, Math.min(max, value));
}

/**
 * Validate and normalize hover behavior config
 */
export function validateHoverBehavior(config: HoverBehavior | undefined): HoverBehavior | undefined {
  if (!config || !config.enabled) {
    return config;
  }

  return {
    ...config,
    intensity: clamp(
      config.intensity ?? 0.5,
      SAFETY_BOUNDS.hoverIntensity.min,
      SAFETY_BOUNDS.hoverIntensity.max
    ),
    scale: clamp(
      config.scale ?? 1.1,
      SAFETY_BOUNDS.hoverScale.min,
      SAFETY_BOUNDS.hoverScale.max
    ),
    duration: clamp(
      config.duration ?? 200,
      SAFETY_BOUNDS.hoverDuration.min,
      SAFETY_BOUNDS.hoverDuration.max
    ),
    type: config.type || 'reveal',
  };
}

/**
 * Validate and normalize drag behavior config
 */
export function validateDragBehavior(config: DragBehavior | undefined): DragBehavior | undefined {
  if (!config || !config.enabled) {
    return config;
  }

  const validated: DragBehavior = {
    ...config,
    constraint: config.constraint || 'none',
    snap: config.snap ?? false,
  };

  // Validate throw physics if enabled
  if (config.throw?.enabled) {
    validated.throw = {
      enabled: true,
      friction: clamp(
        config.throw.friction ?? 0.95,
        SAFETY_BOUNDS.dragFriction.min,
        SAFETY_BOUNDS.dragFriction.max
      ),
      maxVelocity: clamp(
        config.throw.maxVelocity ?? 10,
        SAFETY_BOUNDS.dragMaxVelocity.min,
        SAFETY_BOUNDS.dragMaxVelocity.max
      ),
      decay: clamp(
        config.throw.decay ?? 0.98,
        SAFETY_BOUNDS.dragDecay.min,
        SAFETY_BOUNDS.dragDecay.max
      ),
    };
  }

  return validated;
}

/**
 * Validate and normalize scroll distortion config
 */
export function validateScrollDistortion(config: ScrollDistortion | undefined): ScrollDistortion | undefined {
  if (!config || !config.enabled) {
    return config;
  }

  return {
    ...config,
    type: config.type || 'none',
    intensity: clamp(
      config.intensity ?? 0.5,
      SAFETY_BOUNDS.scrollIntensity.min,
      SAFETY_BOUNDS.scrollIntensity.max
    ),
    speed: clamp(
      config.speed ?? 1.0,
      SAFETY_BOUNDS.scrollSpeed.min,
      SAFETY_BOUNDS.scrollSpeed.max
    ),
  };
}

/**
 * Validate and normalize physics behavior config
 */
export function validatePhysicsBehavior(config: PhysicsBehavior | undefined): PhysicsBehavior | undefined {
  if (!config) {
    return config;
  }

  const validated: PhysicsBehavior = {
    ...config,
    gravity: config.gravity || 'none',
    gravityStrength: config.gravityStrength !== undefined
      ? clamp(
          config.gravityStrength,
          SAFETY_BOUNDS.gravityStrength.min,
          SAFETY_BOUNDS.gravityStrength.max
        )
      : 0.5,
  };

  // Validate sticky behavior
  if (config.sticky?.enabled) {
    validated.sticky = {
      enabled: true,
      strength: clamp(
        config.sticky.strength ?? 0.5,
        SAFETY_BOUNDS.stickyStrength.min,
        SAFETY_BOUNDS.stickyStrength.max
      ),
      targets: config.sticky.targets || [],
    };
  }

  // Validate floaty behavior
  if (config.floaty?.enabled) {
    validated.floaty = {
      enabled: true,
      strength: clamp(
        config.floaty.strength ?? 0.5,
        SAFETY_BOUNDS.floatyStrength.min,
        SAFETY_BOUNDS.floatyStrength.max
      ),
      direction: config.floaty.direction || 'up',
    };
  }

  // Validate glitchy behavior
  if (config.glitchy?.enabled) {
    validated.glitchy = {
      enabled: true,
      intensity: clamp(
        config.glitchy.intensity ?? 0.5,
        SAFETY_BOUNDS.glitchIntensity.min,
        SAFETY_BOUNDS.glitchIntensity.max
      ),
      frequency: clamp(
        config.glitchy.frequency ?? 1.0,
        SAFETY_BOUNDS.glitchFrequency.min,
        SAFETY_BOUNDS.glitchFrequency.max
      ),
      type: config.glitchy.type || 'position',
    };
  }

  return validated;
}

/**
 * Validate a complete interaction config
 */
export function validateInteractionConfig(interactions: {
  hover?: HoverBehavior;
  drag?: DragBehavior;
  scroll?: ScrollDistortion;
  physicsBehavior?: PhysicsBehavior;
}): {
  hover?: HoverBehavior;
  drag?: DragBehavior;
  scroll?: ScrollDistortion;
  physicsBehavior?: PhysicsBehavior;
} {
  return {
    hover: validateHoverBehavior(interactions.hover),
    drag: validateDragBehavior(interactions.drag),
    scroll: validateScrollDistortion(interactions.scroll),
    physicsBehavior: validatePhysicsBehavior(interactions.physicsBehavior),
  };
}
