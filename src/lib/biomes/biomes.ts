/**
 * Biome Definitions
 * 
 * This file contains the configuration for all available biomes.
 * Each biome is a self-contained ruleset defining layout, theme, interactions, and mutations.
 */

import type { Biome } from './types';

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
    palette: ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'],
    colorShift: 'hue',
    timeBasedShift: true,
  },
  interactions: {
    onClick: 'modify',
    draggable: true,
    hoverEffects: true,
    movementEffects: false,
    physics: 'none',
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
    palette: ['#06b6d4', '#10b981', '#8b5cf6', '#ec4899'],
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
    palette: ['#ffffff', '#a3a3a3', '#525252', '#262626'],
    colorShift: 'brightness',
    timeBasedShift: false,
  },
  interactions: {
    onClick: 'create',
    draggable: false,
    hoverEffects: false,
    movementEffects: false,
    physics: 'none',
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
