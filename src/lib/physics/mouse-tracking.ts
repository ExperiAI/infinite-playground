/**
 * Mouse Movement Tracking
 * 
 * Tracks mouse position for Flow biome attraction/repulsion effects.
 */

import { useState, useEffect, useCallback } from 'react';

export interface MousePosition {
  x: number;
  y: number;
  isActive: boolean;
}

/**
 * Hook to track mouse position globally
 */
export function useMousePosition(): MousePosition {
  const [mousePos, setMousePos] = useState<MousePosition>({ x: 0, y: 0, isActive: false });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: e.clientX,
        y: e.clientY,
        isActive: true,
      });
    };

    const handleMouseLeave = () => {
      setMousePos((prev) => ({ ...prev, isActive: false }));
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return mousePos;
}

/**
 * Calculate attraction/repulsion force from mouse to element
 */
export function calculateMouseForce(
  mousePos: MousePosition,
  elementRect: DOMRect,
  attractionStrength: number = 0.5,
  maxDistance: number = 300
): { x: number; y: number } {
  if (!mousePos.isActive) {
    return { x: 0, y: 0 };
  }

  const elementCenterX = elementRect.left + elementRect.width / 2;
  const elementCenterY = elementRect.top + elementRect.height / 2;

  const dx = mousePos.x - elementCenterX;
  const dy = mousePos.y - elementCenterY;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance > maxDistance || distance < 1) {
    return { x: 0, y: 0 };
  }

  // Inverse square law for smooth attraction
  const force = attractionStrength / (distance / 50);
  const normalizedDx = dx / distance;
  const normalizedDy = dy / distance;

  return {
    x: normalizedDx * force,
    y: normalizedDy * force,
  };
}
