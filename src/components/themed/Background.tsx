/**
 * Themed Background Component
 * 
 * Applies biome-specific background effects and styling.
 * Provides a visual primitive that can be reused across biomes.
 */

'use client';

import React, { useEffect, useRef } from 'react';
import type { ThemeConfig } from '@/lib/biomes/types';
import { shouldAnimate } from '@/lib/themes';

interface BackgroundProps {
  theme: ThemeConfig;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export function ThemedBackground({ theme, className = '', style, children }: BackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animated = shouldAnimate(theme);

  useEffect(() => {
    if (!containerRef.current || !animated) return;

    const container = containerRef.current;
    const effectType = theme.animations.backgroundEffects?.type;

    // Apply background effects based on biome type
    if (effectType === 'grid' && theme.animations.backgroundEffects) {
      // Subtle grid pattern overlay
      container.style.backgroundImage = `
        linear-gradient(${theme.borderColor || theme.primaryColor}15 1px, transparent 1px),
        linear-gradient(90deg, ${theme.borderColor || theme.primaryColor}15 1px, transparent 1px)
      `;
      container.style.backgroundSize = '40px 40px';
    } else if (effectType === 'flow' && theme.animations.backgroundEffects) {
      // Gradient flow effect
      const intensity = theme.animations.backgroundEffects.intensity;
      const opacity = intensity === 'high' ? 0.1 : intensity === 'medium' ? 0.05 : 0.02;
      container.style.backgroundImage = `
        radial-gradient(circle at 20% 50%, ${theme.primaryColor}${Math.round(opacity * 255).toString(16)} 0%, transparent 50%),
        radial-gradient(circle at 80% 80%, ${theme.secondaryColor || theme.primaryColor}${Math.round(opacity * 255).toString(16)} 0%, transparent 50%)
      `;
    }

    return () => {
      // Cleanup
      if (container) {
        container.style.backgroundImage = '';
        container.style.backgroundSize = '';
      }
    };
  }, [theme, animated]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        backgroundColor: theme.backgroundColor,
        color: theme.textColor,
        transition: animated ? `background-color ${theme.motion.duration.normal}ms ${theme.motion.easing.default}` : 'none',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
