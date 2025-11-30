'use client';

import { useState, useEffect, useMemo } from 'react';
import { getBiomeFromState, getInitialState, generateNewState, lockState, unlockState, switchBiome, encodeStateToUrl } from '@/lib/state';
import type { PlaygroundState } from '@/lib/state';
import type { Biome } from '@/lib/biomes';
import { generateThemeCSS, shouldAnimate, sanitizeTheme } from '@/lib/themes';
import { ThemedBackground } from '@/components/themed';
import { BiomeIndicator } from '@/components/biome-indicator';
import { BiomeNavigation } from '@/components/biome-navigation';
import { PlaygroundActions } from '@/components/playground-actions';
import { StateChip } from '@/components/state-chip';
import { InteractivePlayground } from '@/components/interactive-playground';

export default function Home() {
  // Initialize state from URL params or generate new
  const [state, setState] = useState<PlaygroundState | null>(null);
  const [activeBiome, setActiveBiome] = useState<Biome | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Initialize state on mount (async now due to LLM generation)
  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      setIsGenerating(true);
      try {
        const initialState = await getInitialState('random');
        if (cancelled) return;
        
        setState(initialState);
        const biome = getBiomeFromState(initialState);
        setActiveBiome(biome);
      } catch (error) {
        console.error('Failed to initialize playground state:', error);
        if (!cancelled) {
          // Fallback to a static biome
          const fallbackState: PlaygroundState = {
            biomeId: 'grid',
            locked: false,
            seed: Date.now().toString(),
          };
          setState(fallbackState);
          setActiveBiome(getBiomeFromState(fallbackState));
        }
      } finally {
        if (!cancelled) {
          setIsGenerating(false);
        }
      }
    }

    initialize();

    return () => {
      cancelled = true;
    };
  }, []);

  // Update URL when state changes
  useEffect(() => {
    if (!state || typeof window === 'undefined') return;

    const params = encodeStateToUrl(state);
    const newUrl = `${window.location.pathname}${params ? `?${params}` : ''}`;
    
    // Use replaceState to avoid adding to history on every change
    window.history.replaceState({}, '', newUrl);
  }, [state]);

  // Handle new playground generation
  const handleNewPlayground = async () => {
    if (!state) return;
    setIsGenerating(true);
    try {
      const newState = await generateNewState(state);
      setState(newState);
      const biome = getBiomeFromState(newState);
      setActiveBiome(biome);
    } catch (error) {
      console.error('Failed to generate new playground:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle lock/unlock toggle
  const handleLockToggle = () => {
    if (!state) return;
    try {
      const newState = state.locked ? unlockState(state) : lockState(state);
      setState(newState);
    } catch (error) {
      console.error('Failed to toggle lock:', error);
    }
  };

  // Handle biome switch
  const handleBiomeSwitch = (biomeId: string) => {
    if (!state) return;
    try {
      const newState = switchBiome(state, biomeId);
      setState(newState);
      const biome = getBiomeFromState(newState);
      setActiveBiome(biome);
    } catch (error) {
      console.error('Failed to switch biome:', error);
    }
  };

  if (!state || !activeBiome || isGenerating) {
    return (
      <div className="flex min-h-screen items-center justify-center font-sans bg-zinc-50 dark:bg-black">
        <div className="text-center">
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            {isGenerating ? 'Generating unique biome...' : 'Loading playground...'}
          </p>
          {isGenerating && (
            <p className="text-sm text-zinc-500 dark:text-zinc-500 mt-2">
              Creating your one-of-a-kind experience
            </p>
          )}
        </div>
      </div>
    );
  }

  // Apply biome theme to the page (generateThemeCSS automatically sanitizes)
  const theme = activeBiome.theme;
  const themeCSS = generateThemeCSS(theme);
  // Get sanitized theme for safe access to values
  const safeTheme = sanitizeTheme(theme);
  const animated = shouldAnimate(safeTheme);

  return (
    <ThemedBackground 
      theme={theme}
      className="flex min-h-screen font-sans"
      style={themeCSS}
    >
      <main className="flex min-h-screen w-full flex-col">
        {/* Header Section - Responsive */}
        <header className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6 border-b" style={{ borderColor: `${safeTheme.primaryColor}30` }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              {/* Title */}
              <div 
                className={animated && safeTheme.animations.microinteractions?.load ? 'animate-fade-in' : ''}
                style={{
                  '--animation-duration': `${safeTheme.motion.duration.normal}ms`,
                  '--animation-easing': safeTheme.motion.easing.enter,
                } as React.CSSProperties}
              >
                <h1 
                  className="text-2xl sm:text-3xl font-bold mb-1"
                  style={{ 
                    color: safeTheme.textColor,
                    fontFamily: `var(--font-primary)`,
                    fontWeight: 'var(--font-weight-bold)',
                    letterSpacing: 'var(--letter-spacing-tight)',
                  }}
                >
                  Infinite Playground
                </h1>
                <StateChip state={state} theme={safeTheme} />
              </div>

              {/* Actions */}
              <PlaygroundActions
                activeBiome={activeBiome}
                state={state}
                onNewPlayground={handleNewPlayground}
                onLockToggle={handleLockToggle}
              />
            </div>
          </div>
        </header>

        {/* Main Content Area - Responsive */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col gap-6 sm:gap-8">
              {/* Biome Indicator */}
              <div className="w-full">
                <BiomeIndicator biome={activeBiome} />
              </div>

              {/* Biome Navigation */}
              <div className="w-full">
                <BiomeNavigation
                  activeBiome={activeBiome}
                  state={state}
                  onBiomeSwitch={handleBiomeSwitch}
                />
              </div>

              {/* Interactive Playground - Biome-specific physics and interactions */}
              <div 
                className="w-full rounded-lg border-2 p-4 sm:p-6"
                style={{ 
                  borderColor: `${safeTheme.primaryColor}40`,
                  backgroundColor: `${safeTheme.surfaceColor || safeTheme.backgroundColor}`,
                  transition: animated 
                    ? `border-color ${safeTheme.motion.duration.normal}ms ${safeTheme.motion.easing.default}, background-color ${safeTheme.motion.duration.normal}ms ${safeTheme.motion.easing.default}`
                    : 'none',
                }}
              >
                <InteractivePlayground biome={activeBiome} elementCount={6} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </ThemedBackground>
  );
}
