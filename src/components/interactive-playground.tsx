/**
 * Interactive Playground Component
 * 
 * Demonstrates biome-specific physics and interactions.
 * Applies hover, drag, scroll, and physics behaviors based on active biome.
 */

'use client';

import { useMemo, useRef } from 'react';
import type { Biome } from '@/lib/biomes/types';
import {
  useBiomeHover,
  useBiomeDrag,
  useBiomeScroll,
  useBiomePhysics,
} from '@/lib/physics/hooks';
import { useMousePosition, calculateMouseForce } from '@/lib/physics/mouse-tracking';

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
  const elementRef = useRef<HTMLDivElement>(null);
  const hover = useBiomeHover(biome);
  const drag = useBiomeDrag(biome, {
    minX: 0,
    maxX: typeof window !== 'undefined' ? window.innerWidth - 200 : 1000,
    minY: 0,
    maxY: typeof window !== 'undefined' ? window.innerHeight - 200 : 1000,
    gridSize: biome.layout.type === 'grid' ? 20 : undefined,
  });
  const scroll = useBiomeScroll(biome, index);
  
  // For Grid: disable physics during drag to avoid conflicts
  // For Void: track hover to prevent gravity accumulation
  const shouldUsePhysics = biome.id !== 'grid' || !drag.dragState.isDragging;
  const physics = useBiomePhysics(
    shouldUsePhysics ? biome : null,
    { x: 0, y: 0 },
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : undefined
  );

  // Mouse tracking for Flow biome
  const mousePos = useMousePosition();
  const mouseForce = useMemo(() => {
    if (biome.id !== 'flow' || !elementRef.current || !mousePos.isActive) {
      return { x: 0, y: 0 };
    }
    const rect = elementRef.current.getBoundingClientRect();
    return calculateMouseForce(mousePos, rect, 0.3, 400);
  }, [biome.id, mousePos, elementRef.current]);

  // Combine all transforms
  // For Flow: add mouse attraction transform
  const flowTransform = biome.id === 'flow' && mouseForce.x !== 0
    ? `translate(${mouseForce.x}px, ${mouseForce.y}px)`
    : '';

  // For Grid: prioritize drag transform over physics when dragging
  const gridDragTransform = biome.id === 'grid' && drag.dragState.isDragging
    ? drag.style.transform
    : '';

  const combinedTransform = [
    gridDragTransform || drag.style.transform, // Drag transform (only for Grid when dragging)
    hover.style.transform,
    scroll.style.transform,
    biome.id === 'grid' && !drag.dragState.isDragging ? physics.style.transform : '', // Physics only when not dragging (Grid)
    biome.id !== 'grid' ? physics.style.transform : '', // Physics for non-Grid biomes
    flowTransform,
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
    position: 'relative', // Always relative for transform-based positioning
  };

  // Handle hover for Void biome physics reset
  const handleMouseEnter = () => {
    hover.handleMouseEnter();
    if (biome.id === 'void' && physics.setIsHovered) {
      physics.setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    hover.handleMouseLeave();
    if (biome.id === 'void' && physics.setIsHovered) {
      physics.setIsHovered(false);
    }
  };

  return (
    <div
      ref={elementRef}
      className="interactive-element"
      style={combinedStyle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={drag.handleMouseDown}
    >
      <div className="text-center">
        <div className="text-sm opacity-70 mb-2">Element {index + 1}</div>
        <div className="text-xs opacity-50">{biome.name}</div>
      </div>
    </div>
  );
}
