/**
 * Interactive Playground Component
 * 
 * Demonstrates biome-specific physics and interactions.
 * Applies hover, drag, scroll, and physics behaviors based on active biome.
 * Uses flexible layout system to handle any layout configuration.
 */

'use client';

import { useMemo, useRef } from 'react';
import type { Biome } from '@/lib/biomes/types';
import { sanitizeTheme } from '@/lib/themes';
import {
  useBiomeHover,
  useBiomeDrag,
  useBiomeScroll,
  useBiomePhysics,
} from '@/lib/physics/hooks';
import { useMousePosition, calculateMouseForce } from '@/lib/physics/mouse-tracking';
import { LayoutRenderer, getLayoutContainerStyle } from '@/lib/layouts';

interface InteractivePlaygroundProps {
  biome: Biome | null;
  elementCount?: number;
}

export function InteractivePlayground({ biome, elementCount = 6 }: InteractivePlaygroundProps) {
  if (!biome) {
    return <div className="text-center opacity-50">No biome selected</div>;
  }
  
  // Sanitize theme to ensure all values are valid
  const safeTheme = sanitizeTheme(biome.theme);

  const layout = biome.layout;
  const containerStyle = getLayoutContainerStyle(layout);

  // Calculate element count based on layout if specified in customParams
  const effectiveElementCount = useMemo(() => {
    const customCount = layout.customParams?.elementCount as number | undefined;
    if (customCount && typeof customCount === 'number') {
      return Math.max(1, Math.min(customCount, 20)); // Limit between 1-20
    }
    return elementCount;
  }, [layout.customParams, elementCount]);

  const effectiveElements = useMemo(
    () => Array.from({ length: effectiveElementCount }, (_, i) => i),
    [effectiveElementCount]
  );

  return (
    <div className="w-full py-4 sm:py-6 lg:py-8">
      <div className="mb-4 sm:mb-6">
        <h2 
          className="text-xl sm:text-2xl font-bold mb-2" 
          style={{ color: safeTheme.primaryColor }}
        >
          Interactive Elements
        </h2>
        <p className="text-sm sm:text-base opacity-80">
          Hover, drag, and scroll to experience {biome.name} physics
        </p>
      </div>

      <LayoutRenderer
        layout={layout}
        className="w-full"
        style={containerStyle}
      >
        {effectiveElements.map((index) => (
          <InteractiveElement 
            key={index} 
            biome={biome} 
            index={index}
            layout={layout}
          />
        ))}
      </LayoutRenderer>
    </div>
  );
}

interface InteractiveElementProps {
  biome: Biome;
  index: number;
  layout: Biome['layout'];
}

function InteractiveElement({ biome, index, layout }: InteractiveElementProps) {
  // Sanitize theme to ensure all values are valid
  const safeTheme = sanitizeTheme(biome.theme);
  const elementRef = useRef<HTMLDivElement>(null);
  const hover = useBiomeHover(biome);
  
  // Calculate grid size from layout config
  const gridSize = useMemo(() => {
    if (layout.type === 'grid' && layout.snapToGrid) {
      // Calculate grid size based on container width and columns
      if (typeof window !== 'undefined' && layout.gridColumns) {
        const containerWidth = Math.min(window.innerWidth - 64, 1200); // Account for padding
        return Math.floor(containerWidth / layout.gridColumns);
      }
      return 20; // Default grid size
    }
    return undefined;
  }, [layout]);

  const drag = useBiomeDrag(biome, {
    minX: 0,
    maxX: typeof window !== 'undefined' ? window.innerWidth - 200 : 1000,
    minY: 0,
    maxY: typeof window !== 'undefined' ? window.innerHeight - 200 : 1000,
    gridSize,
  });
  const scroll = useBiomeScroll(biome, index);
  
  // Determine if physics should be used based on layout type and biome
  const hasDragEnabled = biome.interactions.drag?.enabled ?? false;
  const shouldUsePhysics = useMemo(() => {
    // Grid layouts: disable physics during drag to avoid conflicts
    if (layout.type === 'grid' && drag.dragState.isDragging) {
      return false;
    }
    // Custom layouts: check customParams for physics preference
    if (layout.type === 'custom') {
      const usePhysics = layout.customParams?.usePhysics as boolean | undefined;
      if (usePhysics !== undefined) {
        return usePhysics && !drag.dragState.isDragging;
      }
    }
    // Default: use physics when not dragging
    return !hasDragEnabled || !drag.dragState.isDragging;
  }, [layout.type, layout.customParams, hasDragEnabled, drag.dragState.isDragging]);

  const physics = useBiomePhysics(
    shouldUsePhysics ? biome : null,
    { x: 0, y: 0 },
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : undefined
  );

  // Mouse tracking for Flow biome and custom layouts with movement effects
  const mousePos = useMousePosition();
  const mouseForce = useMemo(() => {
    const shouldTrackMouse = 
      layout.type === 'flow' || 
      biome.interactions.movementEffects ||
      (layout.type === 'custom' && layout.customParams?.movementEffects === true);
    
    if (!shouldTrackMouse || !elementRef.current || !mousePos.isActive) {
      return { x: 0, y: 0 };
    }
    
    try {
      const rect = elementRef.current.getBoundingClientRect();
      // Use customParams for intensity/distance, or fall back to biome config
      const intensity = (layout.customParams?.mouseIntensity as number) || 
                       (biome.interactions.physicsBehavior?.params?.attractionStrength as number) || 
                       0.3;
      const distance = (layout.customParams?.mouseDistance as number) || 
                      (biome.interactions.physicsBehavior?.params?.maxDistance as number) || 
                      400;
      
      return calculateMouseForce(
        mousePos,
        rect,
        Math.max(0, Math.min(1, intensity)), // Clamp to 0-1
        Math.max(50, Math.min(1000, distance)) // Clamp to reasonable range
      );
    } catch (error) {
      console.warn('Error calculating mouse force:', error);
      return { x: 0, y: 0 };
    }
  }, [
    layout.type, 
    layout.customParams, 
    biome.interactions.movementEffects, 
    biome.interactions.physicsBehavior?.params, 
    mousePos
  ]);

  // Combine all transforms
  // Priority: Drag > Mouse attraction > Physics > Hover > Scroll
  
  // Mouse attraction transform (for Flow, custom layouts, and biomes with movementEffects)
  const mouseTransform = mouseForce.x !== 0 || mouseForce.y !== 0
    ? `translate(${mouseForce.x}px, ${mouseForce.y}px)`
    : '';

  // Drag transform (highest priority when dragging)
  const dragTransform = drag.dragState.isDragging && hasDragEnabled
    ? drag.style.transform
    : '';

  // Physics transform (only when not dragging)
  const physicsTransform = shouldUsePhysics ? physics.style.transform : '';

  // Combine transforms in priority order
  const combinedTransform = [
    dragTransform,        // 1. Drag (when active)
    mouseTransform,       // 2. Mouse attraction (for Flow)
    physicsTransform,     // 3. Physics (when not dragging)
    hover.style.transform, // 4. Hover effects
    scroll.style.transform, // 5. Scroll distortions
  ]
    .filter(Boolean)
    .join(' ');

  // Get element size from customParams or use defaults
  const elementSize = useMemo(() => {
    const customSize = layout.customParams?.elementSize as 
      | { width?: string | number; height?: string | number }
      | undefined;
    
    if (customSize) {
      return {
        width: typeof customSize.width === 'number' 
          ? `${customSize.width}px` 
          : customSize.width || 'auto',
        height: typeof customSize.height === 'number'
          ? `${customSize.height}px`
          : customSize.height || 'auto',
      };
    }
    
    // Default sizes based on layout type
    switch (layout.type) {
      case 'grid':
        return { width: '100%', height: '150px' };
      case 'flow':
        return { width: '200px', height: '200px' };
      case 'void':
        return { width: '150px', height: '150px' };
      default:
        return { width: '100%', minHeight: '150px' };
    }
  }, [layout]);

  const combinedStyle: React.CSSProperties = {
    ...hover.style,
    ...drag.style,
    ...scroll.style,
    ...physics.style,
    transform: combinedTransform || 'none',
    backgroundColor: safeTheme.primaryColor,
    color: safeTheme.textColor,
    padding: layout.customParams?.padding as string || '1.5rem',
    borderRadius: layout.customParams?.borderRadius as string || '0.5rem',
    width: elementSize.width,
    height: elementSize.height,
    minHeight: layout.type === 'void' ? '120px' : '150px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    userSelect: 'none',
    position: layout.type === 'flow' && layout.allowOverlap ? 'absolute' : 'relative',
    // Handle custom positioning
    ...(layout.customParams?.position as React.CSSProperties),
  };

  // Handle hover for physics reset (void and custom layouts)
  const handleMouseEnter = () => {
    hover.handleMouseEnter();
    const shouldResetPhysics = 
      layout.type === 'void' || 
      (layout.type === 'custom' && layout.customParams?.resetPhysicsOnHover === true);
    if (physics.setIsHovered) {
      physics.setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    hover.handleMouseLeave();
    const shouldResetPhysics = 
      layout.type === 'void' || 
      (layout.type === 'custom' && layout.customParams?.resetPhysicsOnHover === true);
    
    if (shouldResetPhysics && physics.setIsHovered) {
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
