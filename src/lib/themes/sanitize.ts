/**
 * Theme Sanitization
 * 
 * Sanitizes and validates entire theme configurations from generated biomes.
 * Ensures all values are safe and have proper fallbacks.
 */

import type { ThemeConfig, TypographyConfig, MotionProfile, AnimationConfig } from '@/lib/biomes/types';
import {
  validateColor,
  validateFontFamily,
  validateDuration,
  validateFontSize,
  validateFontWeight,
  validateLetterSpacing,
  validateLineHeight,
  validateEasing,
} from './validation';

const DEFAULT_COLORS = {
  primary: '#3b82f6',
  secondary: '#8b5cf6',
  background: '#ffffff',
  text: '#1f2937',
  accent: '#ec4899',
  border: '#e5e7eb',
  surface: '#f9fafb',
};

const DEFAULT_FONTS = {
  primary: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  secondary: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: 'ui-monospace, SFMono-Regular, "SF Mono", monospace',
};

/**
 * Sanitizes a typography configuration.
 */
function sanitizeTypography(typography: TypographyConfig | undefined | null): TypographyConfig {
  if (!typography) {
    return {
      fontFamily: {
        primary: DEFAULT_FONTS.primary,
        mono: DEFAULT_FONTS.mono,
      },
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
      },
      fontWeight: {
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '-0.025em',
        normal: '0em',
        wide: '0.025em',
      },
      lineHeight: {
        tight: 1.25,
        normal: 1.5,
        relaxed: 1.75,
      },
    };
  }

  return {
    fontFamily: {
      primary: validateFontFamily(typography.fontFamily?.primary, DEFAULT_FONTS.primary),
      secondary: typography.fontFamily?.secondary 
        ? validateFontFamily(typography.fontFamily.secondary, DEFAULT_FONTS.secondary)
        : undefined,
      mono: typography.fontFamily?.mono
        ? validateFontFamily(typography.fontFamily.mono, DEFAULT_FONTS.mono)
        : undefined,
    },
    fontSize: {
      xs: validateFontSize(typography.fontSize?.xs, '0.75rem'),
      sm: validateFontSize(typography.fontSize?.sm, '0.875rem'),
      base: validateFontSize(typography.fontSize?.base, '1rem'),
      lg: validateFontSize(typography.fontSize?.lg, '1.125rem'),
      xl: validateFontSize(typography.fontSize?.xl, '1.25rem'),
      '2xl': validateFontSize(typography.fontSize?.['2xl'], '1.5rem'),
      '3xl': validateFontSize(typography.fontSize?.['3xl'], '1.875rem'),
    },
    fontWeight: {
      normal: validateFontWeight(typography.fontWeight?.normal, 400),
      medium: validateFontWeight(typography.fontWeight?.medium, 500),
      semibold: validateFontWeight(typography.fontWeight?.semibold, 600),
      bold: validateFontWeight(typography.fontWeight?.bold, 700),
    },
    letterSpacing: {
      tight: validateLetterSpacing(typography.letterSpacing?.tight, '-0.025em'),
      normal: validateLetterSpacing(typography.letterSpacing?.normal, '0em'),
      wide: validateLetterSpacing(typography.letterSpacing?.wide, '0.025em'),
    },
    lineHeight: {
      tight: validateLineHeight(typography.lineHeight?.tight, 1.25),
      normal: validateLineHeight(typography.lineHeight?.normal, 1.5),
      relaxed: validateLineHeight(typography.lineHeight?.relaxed, 1.75),
    },
  };
}

/**
 * Sanitizes a motion profile.
 */
function sanitizeMotion(motion: MotionProfile | undefined | null): MotionProfile {
  if (!motion) {
    return {
      duration: {
        fast: 150,
        normal: 300,
        slow: 500,
      },
      easing: {
        default: 'ease-in-out',
        enter: 'ease-out',
        exit: 'ease-in',
      },
      stagger: {
        fast: 50,
        normal: 100,
        slow: 200,
      },
    };
  }

  return {
    duration: {
      fast: validateDuration(motion.duration?.fast, 150),
      normal: validateDuration(motion.duration?.normal, 300),
      slow: validateDuration(motion.duration?.slow, 500),
    },
    easing: {
      default: validateEasing(motion.easing?.default, 'ease-in-out'),
      enter: validateEasing(motion.easing?.enter, 'ease-out'),
      exit: validateEasing(motion.easing?.exit, 'ease-in'),
      bounce: motion.easing?.bounce ? validateEasing(motion.easing.bounce, 'ease-in-out') : undefined,
    },
    stagger: {
      fast: validateDuration(motion.stagger?.fast, 50),
      normal: validateDuration(motion.stagger?.normal, 100),
      slow: validateDuration(motion.stagger?.slow, 200),
    },
  };
}

/**
 * Sanitizes an animation configuration.
 */
function sanitizeAnimations(animations: AnimationConfig | undefined | null): AnimationConfig {
  if (!animations) {
    return {
      enabled: true,
      respectReducedMotion: true,
      microinteractions: {
        hover: true,
        focus: true,
        click: true,
        load: true,
      },
    };
  }

  return {
    enabled: typeof animations.enabled === 'boolean' ? animations.enabled : true,
    respectReducedMotion: typeof animations.respectReducedMotion === 'boolean' 
      ? animations.respectReducedMotion 
      : true,
    backgroundEffects: animations.backgroundEffects ? {
      type: animations.backgroundEffects.type || 'static',
      intensity: animations.backgroundEffects.intensity || 'low',
    } : undefined,
    microinteractions: animations.microinteractions ? {
      hover: typeof animations.microinteractions.hover === 'boolean' 
        ? animations.microinteractions.hover 
        : true,
      focus: typeof animations.microinteractions.focus === 'boolean' 
        ? animations.microinteractions.focus 
        : true,
      click: typeof animations.microinteractions.click === 'boolean' 
        ? animations.microinteractions.click 
        : true,
      load: typeof animations.microinteractions.load === 'boolean' 
        ? animations.microinteractions.load 
        : true,
    } : {
      hover: true,
      focus: true,
      click: true,
      load: true,
    },
  };
}

/**
 * Sanitizes and validates an entire theme configuration.
 * Returns a safe, validated theme that will work even with invalid generated values.
 */
export function sanitizeTheme(theme: ThemeConfig | undefined | null): ThemeConfig {
  if (!theme) {
    // Return a safe default theme
    return {
      primaryColor: DEFAULT_COLORS.primary,
      secondaryColor: DEFAULT_COLORS.secondary,
      backgroundColor: DEFAULT_COLORS.background,
      textColor: DEFAULT_COLORS.text,
      accentColor: DEFAULT_COLORS.accent,
      borderColor: DEFAULT_COLORS.border,
      surfaceColor: DEFAULT_COLORS.surface,
      typography: sanitizeTypography(undefined),
      motion: sanitizeMotion(undefined),
      animations: sanitizeAnimations(undefined),
    };
  }

  // Ensure we have at least a primary color and background
  const primaryColor = validateColor(theme.primaryColor, DEFAULT_COLORS.primary);
  const backgroundColor = validateColor(theme.backgroundColor, DEFAULT_COLORS.background);
  
  // Calculate a safe text color if not provided or invalid
  const textColor = validateColor(
    theme.textColor,
    backgroundColor === '#000000' || backgroundColor.toLowerCase() === 'black'
      ? '#ffffff'
      : backgroundColor === '#ffffff' || backgroundColor.toLowerCase() === 'white'
      ? '#000000'
      : DEFAULT_COLORS.text
  );

  return {
    primaryColor,
    secondaryColor: theme.secondaryColor ? validateColor(theme.secondaryColor, primaryColor) : undefined,
    backgroundColor,
    textColor,
    accentColor: theme.accentColor ? validateColor(theme.accentColor, primaryColor) : undefined,
    borderColor: theme.borderColor ? validateColor(theme.borderColor, primaryColor) : undefined,
    surfaceColor: theme.surfaceColor ? validateColor(theme.surfaceColor, backgroundColor) : undefined,
    palette: theme.palette?.map(color => validateColor(color, primaryColor)).filter(Boolean),
    typography: sanitizeTypography(theme.typography),
    motion: sanitizeMotion(theme.motion),
    animations: sanitizeAnimations(theme.animations),
    colorShift: theme.colorShift || 'none',
    timeBasedShift: typeof theme.timeBasedShift === 'boolean' ? theme.timeBasedShift : false,
  };
}
