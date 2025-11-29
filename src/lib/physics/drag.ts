/**
 * Drag and Throw Behavior Engine
 * 
 * Handles drag interactions and throw physics based on biome configuration.
 */

import type { DragBehavior } from '@/lib/biomes/types';

export interface DragState {
  isDragging: boolean;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  lastX: number;
  lastY: number;
  lastTime: number;
}

export interface DragConstraints {
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
  gridSize?: number;
}

/**
 * Get initial drag state
 */
export function getInitialDragState(): DragState {
  return {
    isDragging: false,
    x: 0,
    y: 0,
    velocityX: 0,
    velocityY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: Date.now(),
  };
}

/**
 * Calculate velocity from drag movement
 */
export function calculateVelocity(
  currentX: number,
  currentY: number,
  lastX: number,
  lastY: number,
  lastTime: number
): { velocityX: number; velocityY: number } {
  const now = Date.now();
  const deltaTime = now - lastTime;
  
  if (deltaTime === 0) {
    return { velocityX: 0, velocityY: 0 };
  }

  const velocityX = (currentX - lastX) / deltaTime;
  const velocityY = (currentY - lastY) / deltaTime;

  return { velocityX, velocityY };
}

/**
 * Apply drag constraints based on biome config
 */
export function applyDragConstraints(
  config: DragBehavior | undefined,
  x: number,
  y: number,
  constraints?: DragConstraints
): { x: number; y: number } {
  if (!config?.enabled) {
    return { x, y };
  }

  let constrainedX = x;
  let constrainedY = y;

  // Apply grid snapping
  if (config.snap && constraints?.gridSize) {
    constrainedX = Math.round(x / constraints.gridSize) * constraints.gridSize;
    constrainedY = Math.round(y / constraints.gridSize) * constraints.gridSize;
  }

  // Apply constraint type
  switch (config.constraint) {
    case 'grid':
      // Already handled by snap
      break;

    case 'horizontal':
      constrainedY = constraints?.minY ?? y;
      break;

    case 'vertical':
      constrainedX = constraints?.minX ?? x;
      break;

    case 'circular':
      // Constrain to circular boundary
      const centerX = (constraints?.minX ?? 0) + ((constraints?.maxX ?? 0) - (constraints?.minX ?? 0)) / 2;
      const centerY = (constraints?.minY ?? 0) + ((constraints?.maxY ?? 0) - (constraints?.minY ?? 0)) / 2;
      const radius = Math.min(
        ((constraints?.maxX ?? 0) - (constraints?.minX ?? 0)) / 2,
        ((constraints?.maxY ?? 0) - (constraints?.minY ?? 0)) / 2
      );
      const distance = Math.sqrt(
        Math.pow(constrainedX - centerX, 2) + Math.pow(constrainedY - centerY, 2)
      );
      if (distance > radius) {
        const angle = Math.atan2(constrainedY - centerY, constrainedX - centerX);
        constrainedX = centerX + Math.cos(angle) * radius;
        constrainedY = centerY + Math.sin(angle) * radius;
      }
      break;

    case 'boundary':
      if (constraints) {
        constrainedX = Math.max(constraints.minX ?? 0, Math.min(constraints.maxX ?? 0, constrainedX));
        constrainedY = Math.max(constraints.minY ?? 0, Math.min(constraints.maxY ?? 0, constrainedY));
      }
      break;

    case 'none':
    default:
      // No constraints
      break;
  }

  return { x: constrainedX, y: constrainedY };
}

/**
 * Apply throw physics (momentum after drag release)
 */
export function applyThrowPhysics(
  config: DragBehavior | undefined,
  velocityX: number,
  velocityY: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _deltaTime: number
): { velocityX: number; velocityY: number; isActive: boolean } {
  if (!config?.throw?.enabled) {
    return { velocityX: 0, velocityY: 0, isActive: false };
  }

  const friction = config.throw.friction ?? 0.95;
  const maxVelocity = config.throw.maxVelocity ?? 10;
  const decay = config.throw.decay ?? 0.98;

  // Clamp velocity to max
  let newVelocityX = Math.max(-maxVelocity, Math.min(maxVelocity, velocityX));
  let newVelocityY = Math.max(-maxVelocity, Math.min(maxVelocity, velocityY));

  // Apply friction and decay
  newVelocityX *= friction * decay;
  newVelocityY *= friction * decay;

  // Check if velocity is negligible
  const threshold = 0.1;
  const isActive = Math.abs(newVelocityX) > threshold || Math.abs(newVelocityY) > threshold;

  return {
    velocityX: isActive ? newVelocityX : 0,
    velocityY: isActive ? newVelocityY : 0,
    isActive,
  };
}
