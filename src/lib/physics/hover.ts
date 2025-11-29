/**
 * Hover Behavior Engine
 * 
 * Handles hover interactions based on biome configuration.
 */

import type { HoverBehavior } from '@/lib/biomes/types';

export interface HoverState {
  isHovering: boolean;
  scale: number;
  opacity: number;
  transform: string;
}

/**
 * Get initial hover state
 */
export function getInitialHoverState(): HoverState {
  return {
    isHovering: false,
    scale: 1,
    opacity: 1,
    transform: 'none',
  };
}

/**
 * Apply hover behavior based on biome config
 */
export function applyHoverBehavior(
  config: HoverBehavior | undefined,
  isHovering: boolean,
  baseScale: number = 1
): HoverState {
  if (!config?.enabled) {
    return getInitialHoverState();
  }

  const intensity = config.intensity ?? 0.5;
  const scale = config.scale ?? 1.1;
  const duration = config.duration ?? 200;

  if (!isHovering) {
    return getInitialHoverState();
  }

  switch (config.type) {
    case 'reveal':
      // Reveal effect: subtle scale and opacity change
      return {
        isHovering: true,
        scale: baseScale + (scale - 1) * intensity,
        opacity: 0.9 + 0.1 * intensity,
        transform: `scale(${baseScale + (scale - 1) * intensity})`,
      };

    case 'lift':
      // Lift effect: scale and translate up
      return {
        isHovering: true,
        scale: baseScale + (scale - 1) * intensity,
        opacity: 1,
        transform: `scale(${baseScale + (scale - 1) * intensity}) translateY(-${4 * intensity}px)`,
      };

    case 'glow':
      // Glow effect: scale with opacity
      return {
        isHovering: true,
        scale: baseScale + (scale - 1) * intensity * 0.5,
        opacity: 0.8 + 0.2 * intensity,
        transform: `scale(${baseScale + (scale - 1) * intensity * 0.5})`,
      };

    case 'distort':
      // Distort effect: slight rotation and scale
      const rotation = intensity * 2;
      return {
        isHovering: true,
        scale: baseScale + (scale - 1) * intensity * 0.3,
        opacity: 1,
        transform: `scale(${baseScale + (scale - 1) * intensity * 0.3}) rotate(${rotation}deg)`,
      };

    case 'pulse':
      // Pulse effect: oscillating scale
      const pulseScale = baseScale + Math.sin(Date.now() / (duration / 2)) * (scale - 1) * intensity * 0.3;
      return {
        isHovering: true,
        scale: pulseScale,
        opacity: 1,
        transform: `scale(${pulseScale})`,
      };

    case 'none':
    default:
      return getInitialHoverState();
  }
}

/**
 * Get CSS transition string for hover effects
 */
export function getHoverTransition(config: HoverBehavior | undefined): string {
  if (!config?.enabled) {
    return 'none';
  }

  const duration = config.duration ?? 200;
  return `transform ${duration}ms ease-out, opacity ${duration}ms ease-out`;
}
