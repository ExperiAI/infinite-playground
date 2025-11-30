/**
 * Theme System
 * 
 * Utilities for applying biome themes to components and generating CSS variables.
 * Provides a consistent interface for the Interactions & Physics agent to trigger
 * visual states without directly manipulating styles.
 */

import React from 'react';
import type { ThemeConfig } from '@/lib/biomes/types';
import { sanitizeTheme } from './sanitize';

/**
 * Generate CSS custom properties from a theme configuration.
 * Returns an object that can be spread into a style prop.
 * Automatically sanitizes the theme to ensure all values are valid.
 */
export function generateThemeCSS(theme: ThemeConfig): React.CSSProperties {
  // Sanitize theme first to ensure all values are valid
  const safeTheme = sanitizeTheme(theme);
  const {
    primaryColor,
    secondaryColor,
    backgroundColor,
    textColor,
    accentColor,
    borderColor,
    surfaceColor,
    typography,
    motion,
  } = safeTheme;

  return {
    // Color variables
    '--theme-primary': primaryColor,
    '--theme-secondary': secondaryColor || primaryColor,
    '--theme-background': backgroundColor,
    '--theme-text': textColor,
    '--theme-accent': accentColor || primaryColor,
    '--theme-border': borderColor || primaryColor,
    '--theme-surface': surfaceColor || backgroundColor,
    // Typography variables
    '--font-primary': typography.fontFamily.primary,
    '--font-secondary': typography.fontFamily.secondary || typography.fontFamily.primary,
    '--font-mono': typography.fontFamily.mono || 'monospace',
    '--font-size-xs': typography.fontSize.xs,
    '--font-size-sm': typography.fontSize.sm,
    '--font-size-base': typography.fontSize.base,
    '--font-size-lg': typography.fontSize.lg,
    '--font-size-xl': typography.fontSize.xl,
    '--font-size-2xl': typography.fontSize['2xl'],
    '--font-size-3xl': typography.fontSize['3xl'],
    '--font-weight-normal': typography.fontWeight.normal,
    '--font-weight-medium': typography.fontWeight.medium,
    '--font-weight-semibold': typography.fontWeight.semibold,
    '--font-weight-bold': typography.fontWeight.bold,
    '--letter-spacing-tight': typography.letterSpacing.tight,
    '--letter-spacing-normal': typography.letterSpacing.normal,
    '--letter-spacing-wide': typography.letterSpacing.wide,
    '--line-height-tight': typography.lineHeight.tight,
    '--line-height-normal': typography.lineHeight.normal,
    '--line-height-relaxed': typography.lineHeight.relaxed,
    // Motion variables
    '--motion-duration-fast': `${motion.duration.fast}ms`,
    '--motion-duration-normal': `${motion.duration.normal}ms`,
    '--motion-duration-slow': `${motion.duration.slow}ms`,
    '--motion-easing-default': motion.easing.default,
    '--motion-easing-enter': motion.easing.enter,
    '--motion-easing-exit': motion.easing.exit,
    '--motion-easing-bounce': motion.easing.bounce || motion.easing.default,
    '--motion-stagger-fast': `${motion.stagger.fast}ms`,
    '--motion-stagger-normal': `${motion.stagger.normal}ms`,
    '--motion-stagger-slow': `${motion.stagger.slow}ms`,
  } as React.CSSProperties;
}

/**
 * Get animation duration class based on motion profile.
 */
export function getAnimationDuration(motion: ThemeConfig['motion'], speed: 'fast' | 'normal' | 'slow' = 'normal'): string {
  return `var(--motion-duration-${speed})`;
}

/**
 * Get easing function class based on motion profile.
 */
export function getEasing(motion: ThemeConfig['motion'], type: 'default' | 'enter' | 'exit' | 'bounce' = 'default'): string {
  return `var(--motion-easing-${type})`;
}

/**
 * Check if animations should be enabled based on theme and user preferences.
 */
export function shouldAnimate(theme: ThemeConfig): boolean {
  if (!theme.animations.enabled) {
    return false;
  }

  if (theme.animations.respectReducedMotion && typeof window !== 'undefined') {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return false;
    }
  }

  return true;
}

/**
 * Get transition string for smooth animations.
 * Optimized for transform and opacity properties.
 */
export function getTransition(
  theme: ThemeConfig,
  properties: string[] = ['transform', 'opacity'],
  speed: 'fast' | 'normal' | 'slow' = 'normal'
): string {
  if (!shouldAnimate(theme)) {
    return 'none';
  }

  const duration = getAnimationDuration(theme.motion, speed);
  const easing = getEasing(theme.motion, 'default');

  return properties.map(prop => `${prop} ${duration} ${easing}`).join(', ');
}

/**
 * Visual state interface for components.
 * Allows the Interactions & Physics agent to trigger visual states.
 */
export interface VisualState {
  variant?: 'default' | 'hover' | 'active' | 'focus' | 'loading' | 'error';
  intensity?: 'low' | 'medium' | 'high';
  animated?: boolean;
}

/**
 * Get style props for a visual state.
 */
export function getVisualStateStyles(
  theme: ThemeConfig,
  state: VisualState = {}
): React.CSSProperties {
  // Sanitize theme to ensure colors are valid
  const safeTheme = sanitizeTheme(theme);
  const { variant = 'default', intensity = 'medium', animated = true } = state;
  const styles: React.CSSProperties = {};

  switch (variant) {
    case 'hover':
      styles.opacity = intensity === 'high' ? 0.9 : intensity === 'medium' ? 0.85 : 0.8;
      styles.transform = 'scale(1.02)';
      break;
    case 'active':
      styles.opacity = 0.7;
      styles.transform = 'scale(0.98)';
      break;
    case 'focus':
      styles.outline = `2px solid ${safeTheme.accentColor || safeTheme.primaryColor}`;
      styles.outlineOffset = '2px';
      break;
    case 'loading':
      styles.opacity = 0.6;
      break;
    case 'error':
      styles.borderColor = safeTheme.accentColor || safeTheme.primaryColor;
      break;
    default:
      break;
  }

  if (animated && shouldAnimate(safeTheme)) {
    styles.transition = getTransition(safeTheme, ['transform', 'opacity'], 'fast');
  }

  return styles;
}

/**
 * Export sanitizeTheme for use in components that need to ensure theme safety
 */
export { sanitizeTheme } from './sanitize';
