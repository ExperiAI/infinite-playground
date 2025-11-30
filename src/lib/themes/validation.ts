/**
 * Theme Validation Utilities
 * 
 * Validates and sanitizes theme values from generated biomes.
 * Provides safe fallbacks for invalid or extreme values.
 */

/**
 * Default safe theme values for fallbacks
 */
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
 * Validates and sanitizes a hex color string.
 * Returns a valid hex color or a fallback.
 */
export function validateColor(color: string | undefined | null, fallback: string = DEFAULT_COLORS.primary): string {
  if (!color || typeof color !== 'string') {
    return fallback;
  }

  // Remove whitespace
  const trimmed = color.trim();

  // Check if it's a valid hex color (3, 4, 6, or 8 digits)
  const hexPattern = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/;
  
  if (hexPattern.test(trimmed)) {
    return trimmed;
  }

  // Check if it's a named CSS color (basic check)
  const namedColors = [
    'black', 'white', 'red', 'green', 'blue', 'yellow', 'cyan', 'magenta',
    'transparent', 'currentColor', 'inherit', 'initial', 'unset'
  ];
  
  if (namedColors.includes(trimmed.toLowerCase())) {
    return trimmed;
  }

  // Check if it's an rgb/rgba/hsl/hsla value (basic validation)
  const cssColorPattern = /^(rgb|rgba|hsl|hsla)\(/i;
  if (cssColorPattern.test(trimmed)) {
    // Basic validation - could be more thorough
    return trimmed;
  }

  // Invalid color, return fallback
  console.warn(`Invalid color value: "${color}". Using fallback: "${fallback}"`);
  return fallback;
}

/**
 * Validates and sanitizes a font family string.
 * Ensures fallbacks are always present.
 */
export function validateFontFamily(font: string | undefined | null, fallback: string = DEFAULT_FONTS.primary): string {
  if (!font || typeof font !== 'string') {
    return fallback;
  }

  const trimmed = font.trim();
  
  if (trimmed.length === 0) {
    return fallback;
  }

  // Check for potentially dangerous values
  if (trimmed.includes('<') || trimmed.includes('>') || trimmed.includes('script')) {
    console.warn(`Potentially unsafe font value: "${font}". Using fallback.`);
    return fallback;
  }

  // Always append system fallbacks to ensure fonts work
  // If the font already has fallbacks, this is safe
  if (!trimmed.includes('system-ui') && !trimmed.includes('sans-serif') && !trimmed.includes('serif') && !trimmed.includes('monospace')) {
    return `${trimmed}, ${fallback}`;
  }

  return trimmed;
}

/**
 * Validates and clamps a numeric value to a range.
 */
export function clampValue(value: number | undefined | null, min: number, max: number, fallback: number): number {
  if (value === null || value === undefined || typeof value !== 'number' || isNaN(value)) {
    return fallback;
  }

  if (value < min) {
    console.warn(`Value ${value} below minimum ${min}. Clamping to ${min}.`);
    return min;
  }

  if (value > max) {
    console.warn(`Value ${value} above maximum ${max}. Clamping to ${max}.`);
    return max;
  }

  return value;
}

/**
 * Validates and sanitizes an animation duration in milliseconds.
 * Clamps to reasonable bounds (50ms - 5000ms).
 */
export function validateDuration(duration: number | undefined | null, fallback: number = 300): number {
  return clampValue(duration, 50, 5000, fallback);
}

/**
 * Validates and sanitizes a font size string.
 * Ensures it's a valid CSS size value.
 */
export function validateFontSize(size: string | undefined | null, fallback: string = '1rem'): string {
  if (!size || typeof size !== 'string') {
    return fallback;
  }

  const trimmed = size.trim();
  
  if (trimmed.length === 0) {
    return fallback;
  }

  // Check for valid CSS size units
  const validSizePattern = /^(\d+(\.\d+)?(px|rem|em|%|vh|vw|ch|ex|cm|mm|in|pt|pc)|0|calc\([^)]+\))$/i;
  
  if (validSizePattern.test(trimmed)) {
    return trimmed;
  }

  // Check for potentially dangerous values
  if (trimmed.includes('<') || trimmed.includes('>') || trimmed.includes('script')) {
    console.warn(`Potentially unsafe font size: "${size}". Using fallback.`);
    return fallback;
  }

  console.warn(`Invalid font size: "${size}". Using fallback: "${fallback}"`);
  return fallback;
}

/**
 * Validates and sanitizes a font weight value.
 * Clamps to valid range (100-900) or named weights.
 */
export function validateFontWeight(weight: number | string | undefined | null, fallback: number = 400): number {
  if (weight === null || weight === undefined) {
    return fallback;
  }

  if (typeof weight === 'string') {
    const namedWeights: Record<string, number> = {
      'normal': 400,
      'bold': 700,
      'lighter': 300,
      'bolder': 600,
    };
    
    if (namedWeights[weight.toLowerCase()]) {
      return namedWeights[weight.toLowerCase()];
    }
    
    // Try to parse as number
    const parsed = parseInt(weight, 10);
    if (!isNaN(parsed)) {
      return clampValue(parsed, 100, 900, fallback);
    }
    
    return fallback;
  }

  if (typeof weight === 'number') {
    return clampValue(weight, 100, 900, fallback);
  }

  return fallback;
}

/**
 * Validates and sanitizes a letter spacing value.
 */
export function validateLetterSpacing(spacing: string | undefined | null, fallback: string = '0em'): string {
  if (!spacing || typeof spacing !== 'string') {
    return fallback;
  }

  const trimmed = spacing.trim();
  
  if (trimmed.length === 0) {
    return fallback;
  }

  // Valid CSS letter-spacing values
  const validPattern = /^(-?\d+(\.\d+)?(px|em|rem|ch)|normal|inherit|initial|unset)$/i;
  
  if (validPattern.test(trimmed)) {
    return trimmed;
  }

  console.warn(`Invalid letter spacing: "${spacing}". Using fallback: "${fallback}"`);
  return fallback;
}

/**
 * Validates and sanitizes a line height value.
 */
export function validateLineHeight(height: number | string | undefined | null, fallback: number = 1.5): number {
  if (height === null || height === undefined) {
    return fallback;
  }

  if (typeof height === 'string') {
    // Check for unitless number
    const unitless = parseFloat(height);
    if (!isNaN(unitless) && height.trim().match(/^\d+(\.\d+)?$/)) {
      return clampValue(unitless, 0.5, 3, fallback);
    }
    
    // Check for valid CSS line-height values
    const validPattern = /^(\d+(\.\d+)?(px|em|rem|%|vh|vw)|normal|inherit|initial|unset)$/i;
    if (validPattern.test(height.trim())) {
      // For CSS values, we'll return the fallback and let CSS handle it
      // But we validate it's safe
      return fallback;
    }
  }

  if (typeof height === 'number') {
    return clampValue(height, 0.5, 3, fallback);
  }

  return fallback;
}

/**
 * Validates and sanitizes an easing function string.
 */
export function validateEasing(easing: string | undefined | null, fallback: string = 'ease-in-out'): string {
  if (!easing || typeof easing !== 'string') {
    return fallback;
  }

  const trimmed = easing.trim();
  
  if (trimmed.length === 0) {
    return fallback;
  }

  // Check for potentially dangerous values
  if (trimmed.includes('<') || trimmed.includes('>') || trimmed.includes('script') || trimmed.includes('url(')) {
    console.warn(`Potentially unsafe easing function: "${easing}". Using fallback.`);
    return fallback;
  }

  // Valid CSS easing functions
  const validEasing = [
    'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out',
    'step-start', 'step-end', 'inherit', 'initial', 'unset'
  ];
  
  if (validEasing.includes(trimmed.toLowerCase())) {
    return trimmed;
  }

  // Check for cubic-bezier() function
  const cubicBezierPattern = /^cubic-bezier\((-?\d+(\.\d+)?,\s*){3}-?\d+(\.\d+)?\)$/i;
  if (cubicBezierPattern.test(trimmed)) {
    return trimmed;
  }

  // Check for steps() function
  const stepsPattern = /^steps\(\d+(\s+,\s*(start|end))?\)$/i;
  if (stepsPattern.test(trimmed)) {
    return trimmed;
  }

  console.warn(`Invalid easing function: "${easing}". Using fallback: "${fallback}"`);
  return fallback;
}
