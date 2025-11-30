/**
 * Themed Button Component
 * 
 * Applies biome-specific button styling with microinteractions.
 * Provides a visual primitive that can be reused across biomes.
 */

'use client';

import { useState } from 'react';
import type { ThemeConfig } from '@/lib/biomes/types';
import { getVisualStateStyles, getTransition, shouldAnimate, sanitizeTheme } from '@/lib/themes';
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
  // Sanitize theme to ensure all values are valid
  const safeTheme = sanitizeTheme(theme);
  const [isHovered, setIsHovered] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const animated = shouldAnimate(safeTheme);
  const microinteractions = safeTheme.animations.microinteractions;

  // Determine text color based on background contrast
  const getTextColor = (bgColor: string): string => {
    const normalizedBg = bgColor.toLowerCase();
    if (normalizedBg === '#000000' || normalizedBg === 'black') {
      return '#ffffff';
    }
    if (normalizedBg === '#ffffff' || normalizedBg === 'white') {
      return '#000000';
    }
    // For other colors, use theme text color
    return safeTheme.textColor;
  };

  const getVariantStyles = (): React.CSSProperties => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: safeTheme.primaryColor,
          color: getTextColor(safeTheme.primaryColor),
          border: 'none',
        };
      case 'secondary':
        return {
          backgroundColor: safeTheme.secondaryColor || safeTheme.primaryColor,
          color: getTextColor(safeTheme.secondaryColor || safeTheme.primaryColor),
          border: 'none',
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          color: safeTheme.primaryColor,
          border: `2px solid ${safeTheme.primaryColor}`,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          color: safeTheme.primaryColor,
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

  const stateStyles = getVisualStateStyles(safeTheme, visualState);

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
          ? getTransition(safeTheme, ['transform', 'opacity', 'background-color'], 'fast')
          : 'none',
      }}
    >
      {children}
    </button>
  );
}
