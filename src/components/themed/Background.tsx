/**
 * Themed Background Component
 * 
 * Applies biome-specific background effects and styling.
 * Provides a visual primitive that can be reused across biomes.
 */

'use client';

import React, { useEffect, useRef } from 'react';
import type { ThemeConfig } from '@/lib/biomes/types';
import { shouldAnimate, sanitizeTheme } from '@/lib/themes';

interface BackgroundProps {
  theme: ThemeConfig;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export function ThemedBackground({ theme, className = '', style, children }: BackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Sanitize theme to ensure all values are valid
  const safeTheme = sanitizeTheme(theme);
  const animated = shouldAnimate(safeTheme);

  useEffect(() => {
    if (!containerRef.current || !animated) return;

    const container = containerRef.current;
    const effectType = safeTheme.animations.backgroundEffects?.type;

    // Apply background effects based on biome type
    if (effectType === 'grid' && safeTheme.animations.backgroundEffects) {
      // Subtle grid pattern overlay
      const gridColor = safeTheme.borderColor || safeTheme.primaryColor;
      container.style.backgroundImage = `
        linear-gradient(${gridColor}15 1px, transparent 1px),
        linear-gradient(90deg, ${gridColor}15 1px, transparent 1px)
      `;
      container.style.backgroundSize = '40px 40px';
    } else if (effectType === 'flow' && safeTheme.animations.backgroundEffects) {
      // Gradient flow effect
      const intensity = safeTheme.animations.backgroundEffects.intensity;
      const opacity = intensity === 'high' ? 0.1 : intensity === 'medium' ? 0.05 : 0.02;
      const opacityHex = Math.round(opacity * 255).toString(16).padStart(2, '0');
      container.style.backgroundImage = `
        radial-gradient(circle at 20% 50%, ${safeTheme.primaryColor}${opacityHex} 0%, transparent 50%),
        radial-gradient(circle at 80% 80%, ${safeTheme.secondaryColor || safeTheme.primaryColor}${opacityHex} 0%, transparent 50%)
      `;
    }

    return () => {
      // Cleanup
      if (container) {
        container.style.backgroundImage = '';
        container.style.backgroundSize = '';
      }
    };
  }, [safeTheme, animated]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        backgroundColor: safeTheme.backgroundColor,
        color: safeTheme.textColor,
        transition: animated 
          ? `background-color ${safeTheme.motion.duration.normal}ms ${safeTheme.motion.easing.default}` 
          : 'none',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
