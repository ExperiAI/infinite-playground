/**
 * Biome Definitions
 * 
 * This file contains the configuration for all available biomes.
 * Each biome is a self-contained ruleset defining layout, theme, interactions, and mutations.
 */

import type { Biome } from './types';

// Default theme values for biomes that don't specify them
const defaultTypography = {
  fontFamily: {
    primary: 'system-ui, -apple-system, sans-serif',
    mono: 'ui-monospace, monospace',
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

const defaultMotion = {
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

const defaultAnimations = {
  enabled: true,
  respectReducedMotion: true,
  microinteractions: {
    hover: true,
    focus: true,
    click: true,
    load: true,
  },
};

/**
 * The Grid Biome
 * Order, structure, precision. A minimalist world of clean lines and geometric patterns.
 */
export const gridBiome: Biome = {
  id: 'grid',
  name: 'The Grid',
  description: 'Order, structure, precision. A minimalist world of clean lines and geometric patterns.',
  layout: {
    type: 'grid',
    gridColumns: 12,
    gridRows: 8,
    snapToGrid: true,
  },
  theme: {
    primaryColor: '#3b82f6', // blue
    secondaryColor: '#8b5cf6', // purple
    backgroundColor: '#ffffff',
    textColor: '#1f2937',
    accentColor: '#ec4899', // pink
    borderColor: '#e5e7eb', // light gray
    surfaceColor: '#f9fafb', // very light gray
    palette: ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'],
    typography: {
      fontFamily: {
        primary: 'system-ui, -apple-system, "Segoe UI", sans-serif',
        mono: '"SF Mono", "Monaco", "Cascadia Code", monospace',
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
    },
    motion: {
      duration: {
        fast: 150,
        normal: 250,
        slow: 400,
      },
      easing: {
        default: 'cubic-bezier(0.4, 0, 0.2, 1)',
        enter: 'cubic-bezier(0, 0, 0.2, 1)',
        exit: 'cubic-bezier(0.4, 0, 1, 1)',
      },
      stagger: {
        fast: 30,
        normal: 50,
        slow: 100,
      },
    },
    animations: {
      enabled: true,
      respectReducedMotion: true,
      backgroundEffects: {
        type: 'grid',
        intensity: 'low',
      },
      microinteractions: {
        hover: true,
        focus: true,
        click: true,
        load: true,
      },
    },
    colorShift: 'hue',
    timeBasedShift: true,
  },
  interactions: {
    onClick: 'modify',
    draggable: true,
    hoverEffects: true,
    movementEffects: false,
    physics: 'none',
    // Grid: Hover reveals grid structure, smooth drag with snapping
    hover: {
      enabled: true,
      type: 'reveal',
      intensity: 0.6,
      duration: 200,
      scale: 1.05,
    },
    drag: {
      enabled: true,
      constraint: 'grid',
      snap: true,
      throw: {
        enabled: false, // Grid doesn't use throw physics
      },
    },
    scroll: {
      enabled: true,
      type: 'parallax',
      intensity: 0.3,
      speed: 0.5,
    },
    physicsBehavior: {
      gravity: 'none',
      sticky: {
        enabled: true,
        strength: 0.8,
        targets: ['grid'],
      },
    },
  },
  mutations: {
    timeBased: {
      enabled: true,
      factors: ['hour'],
    },
    visitBased: {
      enabled: true,
      factors: ['count'],
    },
    actionBased: {
      enabled: true,
      triggers: ['click', 'drag'],
    },
    random: {
      enabled: true,
      intensity: 'low',
    },
  },
};

/**
 * The Flow Biome
 * Fluidity, movement, organic chaos. A dynamic world where everything flows and merges.
 */
export const flowBiome: Biome = {
  id: 'flow',
  name: 'The Flow',
  description: 'Fluidity, movement, organic chaos. A dynamic world where everything flows and merges.',
  layout: {
    type: 'flow',
    fluid: true,
    allowOverlap: true,
  },
  theme: {
    primaryColor: '#06b6d4', // cyan
    secondaryColor: '#10b981', // green
    backgroundColor: '#0f172a', // dark blue
    textColor: '#f1f5f9',
    accentColor: '#8b5cf6', // purple
    borderColor: '#1e293b', // darker blue
    surfaceColor: '#1e293b', // darker blue
    palette: ['#06b6d4', '#10b981', '#8b5cf6', '#ec4899'],
    typography: {
      fontFamily: {
        primary: '"Inter", system-ui, sans-serif',
        secondary: '"Poppins", sans-serif',
      },
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      fontWeight: {
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '-0.02em',
        normal: '0em',
        wide: '0.05em',
      },
      lineHeight: {
        tight: 1.2,
        normal: 1.6,
        relaxed: 2,
      },
    },
    motion: {
      duration: {
        fast: 200,
        normal: 400,
        slow: 600,
      },
      easing: {
        default: 'cubic-bezier(0.4, 0, 0.2, 1)',
        enter: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        exit: 'cubic-bezier(0.4, 0, 1, 1)',
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      },
      stagger: {
        fast: 50,
        normal: 100,
        slow: 150,
      },
    },
    animations: {
      enabled: true,
      respectReducedMotion: true,
      backgroundEffects: {
        type: 'flow',
        intensity: 'medium',
      },
      microinteractions: {
        hover: true,
        focus: true,
        click: true,
        load: true,
      },
    },
    colorShift: 'saturation',
    timeBasedShift: true,
  },
  interactions: {
    onClick: 'create',
    draggable: false,
    hoverEffects: false,
    movementEffects: true,
    physics: 'attraction',
  },
  mutations: {
    timeBased: {
      enabled: true,
      factors: ['hour', 'day'],
    },
    visitBased: {
      enabled: true,
      factors: ['count', 'frequency'],
    },
    actionBased: {
      enabled: true,
      triggers: ['movement', 'swipe'],
    },
    random: {
      enabled: true,
      intensity: 'medium',
    },
  },
};

/**
 * The Void Biome
 * Minimalism, space, emergence. A dark, empty space where elements appear and disappear.
 */
export const voidBiome: Biome = {
  id: 'void',
  name: 'The Void',
  description: 'Minimalism, space, emergence. A dark, empty space where elements appear and disappear.',
  layout: {
    type: 'void',
    sparse: true,
    centered: true,
  },
  theme: {
    primaryColor: '#ffffff',
    backgroundColor: '#000000',
    textColor: '#ffffff',
    accentColor: '#a3a3a3', // gray
    borderColor: '#262626', // dark gray
    surfaceColor: '#0a0a0a', // very dark gray
    palette: ['#ffffff', '#a3a3a3', '#525252', '#262626'],
    typography: {
      fontFamily: {
        primary: '"Helvetica Neue", Helvetica, Arial, sans-serif',
        mono: '"Courier New", monospace',
      },
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.5rem',
        '2xl': '2rem',
        '3xl': '3rem',
      },
      fontWeight: {
        normal: 300,
        medium: 400,
        semibold: 500,
        bold: 600,
      },
      letterSpacing: {
        tight: '-0.03em',
        normal: '0em',
        wide: '0.1em',
      },
      lineHeight: {
        tight: 1.1,
        normal: 1.5,
        relaxed: 2,
      },
    },
    motion: {
      duration: {
        fast: 300,
        normal: 600,
        slow: 1000,
      },
      easing: {
        default: 'ease-in-out',
        enter: 'ease-out',
        exit: 'ease-in',
      },
      stagger: {
        fast: 100,
        normal: 200,
        slow: 300,
      },
    },
    animations: {
      enabled: true,
      respectReducedMotion: true,
      backgroundEffects: {
        type: 'static',
        intensity: 'low',
      },
      microinteractions: {
        hover: false,
        focus: true,
        click: true,
        load: true,
      },
    },
    colorShift: 'brightness',
    timeBasedShift: false,
  },
  interactions: {
    onClick: 'create',
    draggable: false,
    hoverEffects: false,
    movementEffects: false,
    physics: 'none',
    // Void: Minimal interactions, subtle glitchy effects, gravity-like fade
    hover: {
      enabled: true,
      type: 'pulse',
      intensity: 0.3,
      duration: 1000,
      scale: 1.02,
    },
    drag: {
      enabled: false,
    },
    scroll: {
      enabled: true,
      type: 'glitch',
      intensity: 0.2,
      speed: 0.3,
    },
    physicsBehavior: {
      gravity: 'down',
      gravityStrength: 0.1,
      floaty: {
        enabled: false,
      },
      sticky: {
        enabled: false,
      },
      glitchy: {
        enabled: true,
        intensity: 0.15,
        frequency: 0.5,
        type: 'position',
      },
    },
  },
  mutations: {
    timeBased: {
      enabled: false,
      factors: [],
    },
    visitBased: {
      enabled: true,
      factors: ['count'],
    },
    actionBased: {
      enabled: true,
      triggers: ['click', 'inactivity'],
    },
    random: {
      enabled: true,
      intensity: 'high',
    },
  },
};

/**
 * Array of all available biomes.
 * Add new biomes here, then register them in the registry.
 */
export const allBiomes: Biome[] = [
  gridBiome,
  flowBiome,
  voidBiome,
];
