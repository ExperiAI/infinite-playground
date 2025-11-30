/**
 * React Hooks for Biome Interactions
 * 
 * Provides hooks for applying biome-specific physics and interactions.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import type { Biome } from '@/lib/biomes/types';
import {
  applyHoverBehavior,
  getInitialHoverState,
  getHoverTransition,
  type HoverState,
} from './hover';
import {
  applyDragConstraints,
  applyThrowPhysics,
  getInitialDragState,
  calculateVelocity,
  type DragState,
  type DragConstraints,
} from './drag';
import {
  applyScrollDistortion,
  getInitialScrollState,
  getScrollTransform,
  type ScrollState,
} from './scroll';
import {
  applyGravity,
  applyFloaty,
  applyGlitchy,
  getInitialPhysicsState,
  type PhysicsState,
} from './physics-behavior';
import {
  validateHoverBehavior,
  validateDragBehavior,
  validateScrollDistortion,
  validatePhysicsBehavior,
} from './validation';

/**
 * Hook for hover interactions
 */
export function useBiomeHover(biome: Biome | null) {
  const [hoverState, setHoverState] = useState<HoverState>(getInitialHoverState());
  // Validate and normalize hover config to handle extreme LLM-generated values
  const hoverConfig = validateHoverBehavior(biome?.interactions.hover);

  const handleMouseEnter = useCallback(() => {
    if (hoverConfig?.enabled) {
      setHoverState(applyHoverBehavior(hoverConfig, true));
    }
  }, [hoverConfig]);

  const handleMouseLeave = useCallback(() => {
    setHoverState(getInitialHoverState());
  }, []);

  const transition = hoverConfig ? getHoverTransition(hoverConfig) : 'none';

  return {
    hoverState,
    handleMouseEnter,
    handleMouseLeave,
    transition,
    style: {
      transform: hoverState.transform,
      opacity: hoverState.opacity,
      transition: transition,
    },
  };
}

/**
 * Hook for drag interactions
 */
export function useBiomeDrag(
  biome: Biome | null,
  constraints?: DragConstraints,
  onDragEnd?: (x: number, y: number) => void
) {
  const [dragState, setDragState] = useState<DragState>(getInitialDragState());
  // Validate and normalize drag config to handle extreme LLM-generated values
  const dragConfig = validateDragBehavior(biome?.interactions.drag);
  const isDraggingRef = useRef(false);
  const animationFrameRef = useRef<number | undefined>(undefined);

  const elementRef = useRef<HTMLElement | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const dragConfigRef = useRef(dragConfig);
  const constraintsRef = useRef(constraints);
  const onDragEndRef = useRef(onDragEnd);

  // Keep refs updated
  useEffect(() => {
    dragConfigRef.current = dragConfig;
    constraintsRef.current = constraints;
    onDragEndRef.current = onDragEnd;
  }, [dragConfig, constraints, onDragEnd]);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!dragConfigRef.current?.enabled) return;
      e.preventDefault();

      isDraggingRef.current = true;
      elementRef.current = e.currentTarget as HTMLElement;
      const rect = elementRef.current.getBoundingClientRect();
      const startX = e.clientX - rect.left;
      const startY = e.clientY - rect.top;
      startPosRef.current = { x: startX, y: startY };

      setDragState({
        isDragging: true,
        x: startX,
        y: startY,
        velocityX: 0,
        velocityY: 0,
        lastX: startX,
        lastY: startY,
        lastTime: Date.now(),
      });

      // Set up mouse move and up listeners
      const handleMouseMove = (e: MouseEvent) => {
        if (!elementRef.current || !startPosRef.current || !isDraggingRef.current) return;

        const rect = elementRef.current.getBoundingClientRect();
        const newX = e.clientX - rect.left;
        const newY = e.clientY - rect.top;

        setDragState((prev) => {
          const { velocityX, velocityY } = calculateVelocity(
            newX,
            newY,
            prev.lastX,
            prev.lastY,
            prev.lastTime
          );

          const constrained = applyDragConstraints(
            dragConfigRef.current,
            newX,
            newY,
            constraintsRef.current
          );

          return {
            ...prev,
            x: constrained.x,
            y: constrained.y,
            velocityX,
            velocityY,
            lastX: constrained.x,
            lastY: constrained.y,
            lastTime: Date.now(),
          };
        });
      };

      const handleMouseUp = () => {
        if (!isDraggingRef.current) return;

        isDraggingRef.current = false;
        setDragState((prev) => {
          const finalState = { ...prev, isDragging: false };

          if (onDragEndRef.current) {
            onDragEndRef.current(prev.x, prev.y);
          }

          // Apply throw physics if enabled
          if (dragConfigRef.current?.throw?.enabled) {
            const applyThrow = () => {
              setDragState((current) => {
                const result = applyThrowPhysics(
                  dragConfigRef.current,
                  current.velocityX,
                  current.velocityY,
                  16 // ~60fps
                );

                if (result.isActive) {
                  const constrained = applyDragConstraints(
                    dragConfigRef.current,
                    current.x + result.velocityX * 16,
                    current.y + result.velocityY * 16,
                    constraintsRef.current
                  );

                  animationFrameRef.current = requestAnimationFrame(applyThrow);

                  return {
                    ...current,
                    x: constrained.x,
                    y: constrained.y,
                    velocityX: result.velocityX,
                    velocityY: result.velocityY,
                  };
                }

                return { ...current, velocityX: 0, velocityY: 0 };
              });
            };

            animationFrameRef.current = requestAnimationFrame(applyThrow);
          }

          return finalState;
        });

        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Use transforms instead of left/top to avoid conflicts with physics
  const dragTransform = dragState.isDragging
    ? `translate(${dragState.x}px, ${dragState.y}px)`
    : '';

  return {
    dragState,
    handleMouseDown,
    style: {
      transform: dragTransform,
      cursor: dragConfig?.enabled ? (dragState.isDragging ? 'grabbing' : 'grab') : 'default',
    },
  };
}

/**
 * Hook for scroll distortions
 */
export function useBiomeScroll(biome: Biome | null, elementIndex: number = 0) {
  const [scrollState, setScrollState] = useState<ScrollState>(getInitialScrollState());
  // Validate and normalize scroll config to handle extreme LLM-generated values
  const scrollConfig = validateScrollDistortion(biome?.interactions.scroll);

  useEffect(() => {
    if (!scrollConfig?.enabled) return;

    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const scrollX = window.scrollX || document.documentElement.scrollLeft;
      setScrollState(applyScrollDistortion(scrollConfig, scrollY, scrollX, elementIndex));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial call

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [scrollConfig, elementIndex]);

  const transform = getScrollTransform(scrollState.distortion);

  return {
    scrollState,
    style: {
      transform,
      transition: scrollConfig?.type === 'glitch' ? 'none' : 'transform 0.1s ease-out',
    },
  };
}

/**
 * Hook for physics behaviors (gravity, sticky, floaty, glitchy)
 */
export function useBiomePhysics(
  biome: Biome | null,
  initialPosition: { x: number; y: number } = { x: 0, y: 0 },
  bounds?: { width: number; height: number }
) {
  const [physicsState, setPhysicsState] = useState<PhysicsState>(() => ({
    ...getInitialPhysicsState(),
    position: initialPosition,
  }));

  // Validate and normalize physics config to handle extreme LLM-generated values
  const physicsConfig = validatePhysicsBehavior(biome?.interactions.physicsBehavior);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const lastTimeRef = useRef<number | undefined>(undefined);

  // Track if element is being hovered (to prevent gravity accumulation in Void)
  const isHoveredRef = useRef(false);

  useEffect(() => {
    if (!physicsConfig) return;

    // Initialize lastTimeRef on mount
    if (lastTimeRef.current === undefined) {
      lastTimeRef.current = Date.now();
    }

    // For Void biome: prevent gravity accumulation by resetting when not hovered
    const isVoidBiome = biome?.id === 'void';
    const shouldResetPosition = isVoidBiome && !isHoveredRef.current;

    const animate = () => {
      const now = Date.now();
      const deltaTime = now - (lastTimeRef.current ?? now);
      lastTimeRef.current = now;

      setPhysicsState((prev) => {
        // Reset position for Void when not hovered to prevent drift
        if (shouldResetPosition) {
          const resetThreshold = 10; // Reset if drifted more than 10px
          if (Math.abs(prev.position.x) > resetThreshold || Math.abs(prev.position.y) > resetThreshold) {
            return {
              ...prev,
              position: { x: 0, y: 0 },
              rotation: 0,
              scale: 1,
            };
          }
        }

        let newY = prev.position.y;
        let newX = prev.position.x;
        let newRotation = prev.rotation;
        let newScale = prev.scale;

        // Apply gravity (but not during hover for Void to prevent accumulation)
        if (physicsConfig?.gravity && physicsConfig.gravity !== 'none') {
          // For Void: only apply gravity when hovered, and cap it to prevent accumulation
          if (isVoidBiome) {
            if (isHoveredRef.current) {
              // Apply gravity but with a cap to prevent infinite accumulation
              const gravityY = applyGravity(physicsConfig, prev.position.y, deltaTime, bounds);
              const maxDrift = 50; // Maximum drift allowed
              newY = Math.max(-maxDrift, Math.min(maxDrift, gravityY));
            }
            // When not hovered, gravity is disabled (position resets above)
          } else {
            // For non-Void biomes, apply gravity normally
            newY = applyGravity(physicsConfig, prev.position.y, deltaTime, bounds);
          }
        }

        // Apply floaty (skip for Void when not hovered to prevent drift)
        if (physicsConfig?.floaty?.enabled) {
          if (!isVoidBiome || isHoveredRef.current) {
            newY = applyFloaty(physicsConfig, newY, deltaTime);
          }
        }

        // Apply glitchy (reduced intensity for Void during hover, disabled when not hovered)
        if (physicsConfig?.glitchy?.enabled) {
          if (isVoidBiome && !isHoveredRef.current) {
            // Skip glitchy when Void is not hovered
            // Keep base position/rotation/scale
          } else {
            // For Void during hover, reduce intensity; for others, use normal intensity
            const glitchIntensity = isVoidBiome && isHoveredRef.current ? 0.05 : undefined;
            const glitchConfig = glitchIntensity && physicsConfig.glitchy
              ? {
                  ...physicsConfig,
                  glitchy: {
                    ...physicsConfig.glitchy,
                    intensity: glitchIntensity,
                    enabled: true,
                  },
                }
              : physicsConfig;
            const glitchResult = applyGlitchy(
              glitchConfig,
              { x: newX, y: newY },
              newRotation,
              newScale,
              now
            );
            newX = glitchResult.position.x;
            newY = glitchResult.position.y;
            newRotation = glitchResult.rotation;
            newScale = glitchResult.scale;
          }
        }

        return {
          ...prev,
          position: { x: newX, y: newY },
          rotation: newRotation,
          scale: newScale,
        };
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [physicsConfig, bounds, biome?.id]);

  // Expose hover state tracking
  const setIsHovered = useCallback((hovered: boolean) => {
    isHoveredRef.current = hovered;
  }, []);

  return {
    physicsState,
    style: {
      transform: `translate(${physicsState.position.x}px, ${physicsState.position.y}px) rotate(${physicsState.rotation}deg) scale(${physicsState.scale})`,
      transition: physicsConfig?.glitchy?.enabled ? 'none' : 'transform 0.1s ease-out',
    },
    setIsHovered,
  };
}
