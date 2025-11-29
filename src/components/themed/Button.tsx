/**
 * Themed Button Component
 * 
 * Applies biome-specific button styling with microinteractions.
 * Provides a visual primitive that can be reused across biomes.
 */

'use client';

import { useState } from 'react';
import type { ThemeConfig } from '@/lib/biomes/types';
import { getVisualStateStyles, getTransition, shouldAnimate } from '@/lib/themes';
import type { VisualState } from '@/lib/themes';

interface ThemedButtonProps {
  theme: ThemeConfig;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}

export function ThemedButton({
  theme,
  variant = 'primary',
  size = 'md',
  className = '',
  onClick,
  children,
}: ThemedButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const animated = shouldAnimate(theme);
  const microinteractions = theme.animations.microinteractions;

  const getVariantStyles = (): React.CSSProperties => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: theme.primaryColor,
          color: theme.backgroundColor === '#000000' || theme.backgroundColor === '#ffffff' 
            ? theme.backgroundColor 
            : theme.textColor,
          border: 'none',
        };
      case 'secondary':
        return {
          backgroundColor: theme.secondaryColor || theme.primaryColor,
          color: theme.backgroundColor === '#000000' || theme.backgroundColor === '#ffffff'
            ? theme.backgroundColor
            : theme.textColor,
          border: 'none',
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          color: theme.primaryColor,
          border: `2px solid ${theme.primaryColor}`,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          color: theme.primaryColor,
          border: 'none',
        };
      default:
        return {};
    }
  };

  const getSizeStyles = (): React.CSSProperties => {
    switch (size) {
      case 'sm':
        return {
          padding: '0.5rem 1rem',
          fontSize: 'var(--font-size-sm)',
        };
      case 'md':
        return {
          padding: '0.75rem 1.5rem',
          fontSize: 'var(--font-size-base)',
        };
      case 'lg':
        return {
          padding: '1rem 2rem',
          fontSize: 'var(--font-size-lg)',
        };
      default:
        return {};
    }
  };

  const visualState: VisualState = {
    variant: isActive ? 'active' : isHovered ? 'hover' : 'default',
    animated: microinteractions?.hover || microinteractions?.click,
  };

  const stateStyles = getVisualStateStyles(theme, visualState);

  return (
    <button
      className={className}
      onClick={onClick}
      onMouseEnter={() => microinteractions?.hover && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseDown={() => microinteractions?.click && setIsActive(true)}
      onMouseUp={() => setIsActive(false)}
      style={{
        fontFamily: `var(--font-primary)`,
        fontWeight: 'var(--font-weight-medium)',
        borderRadius: '0.5rem',
        cursor: 'pointer',
        ...getVariantStyles(),
        ...getSizeStyles(),
        ...stateStyles,
        transition: animated && (microinteractions?.hover || microinteractions?.click)
          ? getTransition(theme, ['transform', 'opacity', 'background-color'], 'fast')
          : 'none',
      }}
    >
      {children}
    </button>
  );
}
