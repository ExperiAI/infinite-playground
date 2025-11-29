/**
 * Interactive Playground Component
 * 
 * Demonstrates biome-specific physics and interactions.
 * Applies hover, drag, scroll, and physics behaviors based on active biome.
 */

'use client';

import { useMemo } from 'react';
import type { Biome } from '@/lib/biomes/types';
import {
  useBiomeHover,
  useBiomeDrag,
  useBiomeScroll,
  useBiomePhysics,
} from '@/lib/physics/hooks';

interface InteractivePlaygroundProps {
  biome: Biome | null;
  elementCount?: number;
}

export function InteractivePlayground({ biome, elementCount = 5 }: InteractivePlaygroundProps) {
  const elements = useMemo(
    () => Array.from({ length: elementCount }, (_, i) => i),
    [elementCount]
  );

  if (!biome) {
    return null;
  }

  return (
    <div className="w-full min-h-screen py-16 px-8">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold mb-8" style={{ color: biome.theme.primaryColor }}>
          Interactive Elements
        </h2>
        <p className="mb-8 opacity-80">
          Hover, drag, and scroll to experience {biome.name} physics
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {elements.map((index) => (
            <InteractiveElement key={index} biome={biome} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}

interface InteractiveElementProps {
  biome: Biome;
  index: number;
}

function InteractiveElement({ biome, index }: InteractiveElementProps) {
  const hover = useBiomeHover(biome);
  const drag = useBiomeDrag(biome, {
    minX: 0,
    maxX: typeof window !== 'undefined' ? window.innerWidth - 200 : 1000,
    minY: 0,
    maxY: typeof window !== 'undefined' ? window.innerHeight - 200 : 1000,
    gridSize: biome.layout.type === 'grid' ? 20 : undefined,
  });
  const scroll = useBiomeScroll(biome, index);
  const physics = useBiomePhysics(
    biome,
    { x: 0, y: 0 },
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : undefined
  );

  // Combine all transforms
  const combinedTransform = [
    hover.style.transform,
    scroll.style.transform,
    physics.style.transform,
  ]
    .filter(Boolean)
    .join(' ');

  const combinedStyle: React.CSSProperties = {
    ...hover.style,
    ...drag.style,
    ...scroll.style,
    ...physics.style,
    transform: combinedTransform || 'none',
    backgroundColor: biome.theme.primaryColor,
    color: biome.theme.textColor,
    padding: '2rem',
    borderRadius: '0.5rem',
    minHeight: '150px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    userSelect: 'none',
    position: (drag.style.position as React.CSSProperties['position']) || 'relative',
  };

  return (
    <div
      className="interactive-element"
      style={combinedStyle}
      onMouseEnter={hover.handleMouseEnter}
      onMouseLeave={hover.handleMouseLeave}
      onMouseDown={drag.handleMouseDown}
    >
      <div className="text-center">
        <div className="text-sm opacity-70 mb-2">Element {index + 1}</div>
        <div className="text-xs opacity-50">{biome.name}</div>
      </div>
    </div>
  );
}
