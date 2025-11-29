/**
 * Scroll Distortion Engine
 * 
 * Handles scroll-based distortions based on biome configuration.
 */

import type { ScrollDistortion } from '@/lib/biomes/types';

export interface ScrollState {
  scrollY: number;
  scrollX: number;
  distortion: {
    translateX: number;
    translateY: number;
    rotate: number;
    scale: number;
    scaleY?: number;
    skewX: number;
    skewY: number;
  };
}

/**
 * Get initial scroll state
 */
export function getInitialScrollState(): ScrollState {
  return {
    scrollY: 0,
    scrollX: 0,
    distortion: {
      translateX: 0,
      translateY: 0,
      rotate: 0,
      scale: 1,
      skewX: 0,
      skewY: 0,
    },
  };
}

/**
 * Apply scroll distortion based on biome config
 */
export function applyScrollDistortion(
  config: ScrollDistortion | undefined,
  scrollY: number,
  scrollX: number = 0,
  elementIndex: number = 0
): ScrollState {
  if (!config?.enabled) {
    return getInitialScrollState();
  }

  const intensity = config.intensity ?? 0.5;
  const speed = config.speed ?? 1.0;
  const normalizedScroll = scrollY * speed * 0.01; // Normalize scroll value

  const distortion: ScrollState['distortion'] = {
    translateX: 0,
    translateY: 0,
    rotate: 0,
    scale: 1,
    skewX: 0,
    skewY: 0,
  };

  switch (config.type) {
    case 'parallax':
      // Parallax effect: elements move at different speeds
      const parallaxOffset = normalizedScroll * intensity * (elementIndex + 1) * 0.5;
      distortion.translateY = parallaxOffset;
      break;

    case 'warp':
      // Warp effect: rotation and scale based on scroll
      distortion.rotate = normalizedScroll * intensity * 2;
      distortion.scale = 1 + Math.sin(normalizedScroll) * intensity * 0.1;
      distortion.translateX = Math.sin(normalizedScroll) * intensity * 20;
      break;

    case 'glitch':
      // Glitch effect: random perturbations
      const glitchAmount = intensity * 5;
      const randomSeed = (scrollY + elementIndex) % 100;
      distortion.translateX = (Math.sin(randomSeed) * glitchAmount);
      distortion.translateY = (Math.cos(randomSeed) * glitchAmount * 0.5);
      distortion.rotate = (Math.sin(randomSeed * 2) * intensity * 1);
      break;

    case 'stretch':
      // Stretch effect: scale and skew
      distortion.scaleY = 1 + normalizedScroll * intensity * 0.2;
      distortion.skewY = normalizedScroll * intensity * 0.5;
      break;

    case 'rotate':
      // Rotate effect: rotation based on scroll
      distortion.rotate = normalizedScroll * intensity * 3;
      break;

    case 'none':
    default:
      // No distortion
      break;
  }

  return {
    scrollY,
    scrollX,
    distortion,
  };
}

/**
 * Get CSS transform string from scroll distortion
 */
export function getScrollTransform(distortion: ScrollState['distortion']): string {
  const parts: string[] = [];

  if (distortion.translateX !== 0 || distortion.translateY !== 0) {
    parts.push(`translate(${distortion.translateX}px, ${distortion.translateY}px)`);
  }

  if (distortion.rotate !== 0) {
    parts.push(`rotate(${distortion.rotate}deg)`);
  }

  if (distortion.scale !== 1 || distortion.scaleY !== undefined) {
    if (distortion.scaleY !== undefined && distortion.scaleY !== distortion.scale) {
      parts.push(`scale(${distortion.scale}, ${distortion.scaleY})`);
    } else {
      parts.push(`scale(${distortion.scale})`);
    }
  }

  if (distortion.skewX !== 0 || distortion.skewY !== 0) {
    parts.push(`skew(${distortion.skewX}deg, ${distortion.skewY}deg)`);
  }

  return parts.length > 0 ? parts.join(' ') : 'none';
}
