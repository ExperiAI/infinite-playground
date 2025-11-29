/**
 * Physics Behavior Engine
 * 
 * Handles gravity, sticky, floaty, and glitchy behaviors based on biome configuration.
 */

import type { PhysicsBehavior } from '@/lib/biomes/types';

export interface PhysicsState {
  position: { x: number; y: number };
  velocity: { x: number; y: number };
  rotation: number;
  scale: number;
  glitchOffset: { x: number; y: number };
}

/**
 * Get initial physics state
 */
export function getInitialPhysicsState(): PhysicsState {
  return {
    position: { x: 0, y: 0 },
    velocity: { x: 0, y: 0 },
    rotation: 0,
    scale: 1,
    glitchOffset: { x: 0, y: 0 },
  };
}

/**
 * Apply gravity based on biome config
 */
export function applyGravity(
  config: PhysicsBehavior | undefined,
  currentY: number,
  deltaTime: number,
  bounds?: { width: number; height: number }
): number {
  if (!config?.gravity || config.gravity === 'none') {
    return currentY;
  }

  const strength = config.gravityStrength ?? 0.5;
  const gravityForce = strength * 0.1; // Normalized gravity force

  let newY = currentY;

  switch (config.gravity) {
    case 'down':
      newY += gravityForce * deltaTime;
      // Constrain to bounds if provided
      if (bounds && newY > bounds.height) {
        newY = bounds.height;
      }
      break;

    case 'up':
      newY -= gravityForce * deltaTime;
      if (bounds && newY < 0) {
        newY = 0;
      }
      break;

    case 'center':
      // Gravity toward center
      if (bounds) {
        const centerY = bounds.height / 2;
        const distance = centerY - currentY;
        newY += distance * gravityForce * 0.01;
      }
      break;

    case 'random':
      // Random gravity direction (changes over time)
      const randomDir = Math.sin(Date.now() * 0.001) > 0 ? 1 : -1;
      newY += randomDir * gravityForce * deltaTime;
      break;

    case 'glitchy':
      // Glitchy gravity: random perturbations
      const glitchAmount = strength * 10;
      newY += (Math.random() - 0.5) * glitchAmount * deltaTime * 0.01;
      break;
  }

  return newY;
}

/**
 * Apply sticky behavior
 */
export function applySticky(
  config: PhysicsBehavior | undefined,
  position: { x: number; y: number },
  targetPosition: { x: number; y: number },
  strength?: number
): { x: number; y: number } {
  if (!config?.sticky?.enabled) {
    return position;
  }

  const stickyStrength = strength ?? config.sticky.strength ?? 0.5;
  const dx = targetPosition.x - position.x;
  const dy = targetPosition.y - position.y;

  return {
    x: position.x + dx * stickyStrength * 0.1,
    y: position.y + dy * stickyStrength * 0.1,
  };
}

/**
 * Apply floaty behavior (buoyancy/anti-gravity)
 */
export function applyFloaty(
  config: PhysicsBehavior | undefined,
  currentY: number,
  deltaTime: number
): number {
  if (!config?.floaty?.enabled) {
    return currentY;
  }

  const strength = config.floaty.strength ?? 0.5;
  const floatForce = strength * 0.05;

  switch (config.floaty.direction) {
    case 'up':
      return currentY - floatForce * deltaTime;

    case 'down':
      return currentY + floatForce * deltaTime;

    case 'random':
      const randomDir = Math.sin(Date.now() * 0.001) > 0 ? -1 : 1;
      return currentY + randomDir * floatForce * deltaTime;

    default:
      return currentY - floatForce * deltaTime;
  }
}

/**
 * Apply glitchy behavior (random perturbations)
 */
export function applyGlitchy(
  config: PhysicsBehavior | undefined,
  basePosition: { x: number; y: number },
  baseRotation: number = 0,
  baseScale: number = 1,
  time: number = Date.now()
): { position: { x: number; y: number }; rotation: number; scale: number } {
  if (!config?.glitchy?.enabled) {
    return {
      position: basePosition,
      rotation: baseRotation,
      scale: baseScale,
    };
  }

  const intensity = config.glitchy.intensity ?? 0.5;
  const frequency = config.glitchy.frequency ?? 1.0;
  const glitchTime = time * frequency * 0.001;

  let glitchX = 0;
  let glitchY = 0;
  let glitchRot = 0;
  let glitchScale = 0;

  // Use deterministic noise for glitch effects
  const noiseX = Math.sin(glitchTime * 2.3) * Math.cos(glitchTime * 1.7);
  const noiseY = Math.cos(glitchTime * 2.1) * Math.sin(glitchTime * 1.9);
  const noiseRot = Math.sin(glitchTime * 3.1) * Math.cos(glitchTime * 2.7);
  const noiseScale = Math.sin(glitchTime * 1.5) * Math.cos(glitchTime * 2.3);

  switch (config.glitchy.type) {
    case 'position':
      glitchX = noiseX * intensity * 5;
      glitchY = noiseY * intensity * 5;
      break;

    case 'rotation':
      glitchRot = noiseRot * intensity * 3;
      break;

    case 'scale':
      glitchScale = noiseScale * intensity * 0.1;
      break;

    case 'all':
      glitchX = noiseX * intensity * 5;
      glitchY = noiseY * intensity * 5;
      glitchRot = noiseRot * intensity * 3;
      glitchScale = noiseScale * intensity * 0.1;
      break;
  }

  return {
    position: {
      x: basePosition.x + glitchX,
      y: basePosition.y + glitchY,
    },
    rotation: baseRotation + glitchRot,
    scale: baseScale + glitchScale,
  };
}
