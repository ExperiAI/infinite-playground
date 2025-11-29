/**
 * Themed Text Component
 * 
 * Applies biome-specific typography styling.
 * Provides a visual primitive for text that respects biome themes.
 */

'use client';

import type { ThemeConfig } from '@/lib/biomes/types';
import { getVisualStateStyles, shouldAnimate } from '@/lib/themes';
import type { VisualState } from '@/lib/themes';

interface ThemedTextProps {
  theme: ThemeConfig;
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'caption';
  className?: string;
  visualState?: VisualState;
  children: React.ReactNode;
}

const variantStyles = {
  h1: {
    fontSize: 'var(--font-size-3xl)',
    fontWeight: 'var(--font-weight-bold)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--letter-spacing-tight)',
  },
  h2: {
    fontSize: 'var(--font-size-2xl)',
    fontWeight: 'var(--font-weight-semibold)',
    lineHeight: 'var(--line-height-tight)',
    letterSpacing: 'var(--letter-spacing-tight)',
  },
  h3: {
    fontSize: 'var(--font-size-xl)',
    fontWeight: 'var(--font-weight-semibold)',
    lineHeight: 'var(--line-height-normal)',
    letterSpacing: 'var(--letter-spacing-normal)',
  },
  body: {
    fontSize: 'var(--font-size-base)',
    fontWeight: 'var(--font-weight-normal)',
    lineHeight: 'var(--line-height-normal)',
    letterSpacing: 'var(--letter-spacing-normal)',
  },
  small: {
    fontSize: 'var(--font-size-sm)',
    fontWeight: 'var(--font-weight-normal)',
    lineHeight: 'var(--line-height-normal)',
    letterSpacing: 'var(--letter-spacing-normal)',
  },
  caption: {
    fontSize: 'var(--font-size-xs)',
    fontWeight: 'var(--font-weight-normal)',
    lineHeight: 'var(--line-height-relaxed)',
    letterSpacing: 'var(--letter-spacing-wide)',
  },
};

export function ThemedText({ 
  theme, 
  variant = 'body', 
  className = '', 
  visualState,
  children 
}: ThemedTextProps) {
  const stateStyles = visualState ? getVisualStateStyles(theme, visualState) : {};
  const animated = shouldAnimate(theme);

  return (
    <span
      className={className}
      style={{
        fontFamily: `var(--font-primary)`,
        color: theme.textColor,
        ...variantStyles[variant],
        ...stateStyles,
        transition: animated && visualState?.animated !== false
          ? `color ${theme.motion.duration.fast}ms ${theme.motion.easing.default}, opacity ${theme.motion.duration.fast}ms ${theme.motion.easing.default}`
          : 'none',
      }}
    >
      {children}
    </span>
  );
}
