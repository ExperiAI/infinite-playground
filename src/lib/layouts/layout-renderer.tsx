/**
 * Layout Renderer
 * 
 * Flexible layout system that can render any biome layout configuration,
 * including custom layout types and customParams.
 */

import type { LayoutConfig } from '@/lib/biomes/types';
import { useMemo, useState, useEffect } from 'react';

export interface LayoutRendererProps {
  layout: LayoutConfig;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Calculate responsive grid columns based on layout config and viewport
 * Returns Tailwind classes that work with arbitrary values
 */
function getResponsiveGridColumns(
  layout: LayoutConfig,
  defaultColumns: number = 12
): string {
  const columns = layout.gridColumns || defaultColumns;
  
  // Use Tailwind's arbitrary value syntax for dynamic columns
  // This works better than trying to generate class names dynamically
  // We'll use inline styles for the grid template columns instead
  return 'grid-cols-1 sm:grid-cols-2';
}

/**
 * Get grid template columns CSS for custom grid sizes
 */
function getGridTemplateColumns(layout: LayoutConfig): string | undefined {
  if (layout.type !== 'grid' && layout.type !== 'custom') {
    return undefined;
  }

  const columns = layout.gridColumns;
  if (!columns) return undefined;

  // Use CSS Grid with explicit column sizing
  return `repeat(${columns}, minmax(0, 1fr))`;
}

/**
 * Get gap size from customParams or use default
 */
function getGapSize(layout: LayoutConfig): string {
  const customGap = layout.customParams?.gap as string | number | undefined;
  if (customGap) {
    if (typeof customGap === 'number') {
      return `${customGap}px`;
    }
    return String(customGap);
  }
  
  // Default gaps based on layout type
  switch (layout.type) {
    case 'grid':
      return '1rem';
    case 'flow':
      return '1.5rem';
    case 'void':
      return '2rem';
    default:
      return '1rem';
  }
}

/**
 * Render layout based on configuration
 */
/**
 * Hook to get responsive grid columns based on viewport
 */
function useResponsiveGridColumns(columns: number): number {
  const [gridColumns, setGridColumns] = useState(columns);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateColumns = () => {
      const width = window.innerWidth;
      if (width < 640) {
        // Mobile: 1 column
        setGridColumns(1);
      } else if (width < 1024) {
        // Tablet: 2 columns or half of specified columns
        setGridColumns(Math.min(2, Math.floor(columns / 2)));
      } else {
        // Desktop: full columns
        setGridColumns(columns);
      }
    };

    updateColumns();
    window.addEventListener('resize', updateColumns);
    return () => window.removeEventListener('resize', updateColumns);
  }, [columns]);

  return gridColumns;
}

export function LayoutRenderer({ 
  layout, 
  children, 
  className = '',
  style = {}
}: LayoutRendererProps) {
  const columns = layout.gridColumns || 12;
  const responsiveColumns = layout.type === 'grid' 
    ? useResponsiveGridColumns(columns)
    : columns;

  const layoutStyle = useMemo(() => {
    const baseStyle: React.CSSProperties = { ...style };
    
    switch (layout.type) {
      case 'grid': {
        baseStyle.display = 'grid';
        baseStyle.gridTemplateColumns = `repeat(${responsiveColumns}, minmax(0, 1fr))`;
        baseStyle.gap = getGapSize(layout);
        
        // Handle grid rows if specified
        if (layout.gridRows) {
          baseStyle.gridTemplateRows = `repeat(${layout.gridRows}, minmax(0, 1fr))`;
        }
        
        // Handle snap to grid
        if (layout.snapToGrid) {
          baseStyle.scrollSnapType = 'both mandatory';
        }
        break;
      }
      
      case 'flow': {
        baseStyle.display = 'flex';
        baseStyle.flexWrap = 'wrap';
        baseStyle.gap = getGapSize(layout);
        
        // Flow layouts are fluid
        if (layout.fluid) {
          baseStyle.flexDirection = 'row';
        }
        
        // Allow overlap if specified
        if (layout.allowOverlap) {
          baseStyle.position = 'relative';
        }
        break;
      }
      
      case 'void': {
        baseStyle.display = 'flex';
        baseStyle.flexDirection = 'column';
        baseStyle.alignItems = layout.centered ? 'center' : 'flex-start';
        baseStyle.justifyContent = layout.centered ? 'center' : 'flex-start';
        baseStyle.gap = getGapSize(layout);
        
        // Sparse layouts have more spacing
        if (layout.sparse) {
          baseStyle.gap = '3rem';
        }
        break;
      }
      
      case 'custom': {
        // Apply custom layout parameters
        const customStyle = layout.customParams?.style as Record<string, unknown> | undefined;
        if (customStyle) {
          Object.assign(baseStyle, customStyle);
        }
        
        // Support common custom layout patterns
        const layoutType = layout.customParams?.layoutType as string | undefined;
        
        if (layoutType === 'masonry') {
          baseStyle.display = 'grid';
          baseStyle.gridTemplateColumns = 'repeat(auto-fill, minmax(200px, 1fr))';
          baseStyle.gridAutoRows = '10px';
          baseStyle.gap = getGapSize(layout);
        } else if (layoutType === 'radial') {
          baseStyle.display = 'flex';
          baseStyle.flexWrap = 'wrap';
          baseStyle.justifyContent = 'center';
          baseStyle.alignItems = 'center';
          baseStyle.gap = getGapSize(layout);
        } else if (layoutType === 'spiral') {
          baseStyle.display = 'grid';
          baseStyle.gridTemplateColumns = 'repeat(auto-fit, minmax(150px, 1fr))';
          baseStyle.gap = getGapSize(layout);
        } else {
          // Default custom: try to infer from customParams
          baseStyle.display = layout.customParams?.display as string || 'grid';
          baseStyle.gap = getGapSize(layout);
        }
        break;
      }
    }
    
    return baseStyle;
  }, [layout, style, responsiveColumns]);

  const layoutClasses = useMemo(() => {
    const classes: string[] = [className];
    
    // Add responsive classes for grid layouts
    if (layout.type === 'grid') {
      // Use Tailwind grid classes for responsive behavior
      classes.push('grid');
      const responsiveCols = getResponsiveGridColumns(layout);
      classes.push(responsiveCols);
    } else if (layout.type === 'flow') {
      classes.push('flex', 'flex-wrap');
    } else if (layout.type === 'void') {
      classes.push('flex', 'flex-col');
      if (layout.centered) {
        classes.push('items-center', 'justify-center');
      }
    }
    
    // Add custom classes from customParams
    const customClasses = layout.customParams?.className as string | string[] | undefined;
    if (customClasses) {
      if (Array.isArray(customClasses)) {
        classes.push(...customClasses);
      } else {
        classes.push(customClasses);
      }
    }
    
    return classes.filter(Boolean).join(' ');
  }, [layout, className]);

  return (
    <div 
      className={layoutClasses}
      style={layoutStyle}
    >
      {children}
    </div>
  );
}

/**
 * Get layout-specific container styles
 */
export function getLayoutContainerStyle(layout: LayoutConfig): React.CSSProperties {
  const style: React.CSSProperties = {};
  
  // Handle custom container parameters
  if (layout.customParams?.container) {
    const container = layout.customParams.container as Record<string, unknown>;
    Object.assign(style, container);
  }
  
  // Set min-height for void layouts
  if (layout.type === 'void' && layout.sparse) {
    style.minHeight = '400px';
  }
  
  return style;
}
