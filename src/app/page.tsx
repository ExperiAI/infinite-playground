'use client';

import { useState, useEffect } from 'react';
import { getBiomeFromState, getInitialState, generateNewState, lockState, unlockState, switchBiome, encodeStateToUrl } from '@/lib/state';
import type { PlaygroundState } from '@/lib/state';
import type { Biome } from '@/lib/biomes';
import { generateThemeCSS, shouldAnimate } from '@/lib/themes';
import { ThemedBackground } from '@/components/themed';
import { BiomeIndicator } from '@/components/biome-indicator';
import { BiomeNavigation } from '@/components/biome-navigation';
import { PlaygroundActions } from '@/components/playground-actions';
import { StateChip } from '@/components/state-chip';

export default function Home() {
  // Initialize state from URL params or generate new
  const [state, setState] = useState<PlaygroundState | null>(null);
  const [activeBiome, setActiveBiome] = useState<Biome | null>(null);

  // Initialize state on mount
  useEffect(() => {
    try {
      const initialState = getInitialState('random');
      setState(initialState);
      setActiveBiome(getBiomeFromState(initialState));
    } catch (error) {
      console.error('Failed to initialize playground state:', error);
    }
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
  const handleNewPlayground = () => {
    if (!state) return;
    try {
      const newState = generateNewState(state);
      setState(newState);
      setActiveBiome(getBiomeFromState(newState));
    } catch (error) {
      console.error('Failed to generate new playground:', error);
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
      setActiveBiome(getBiomeFromState(newState));
    } catch (error) {
      console.error('Failed to switch biome:', error);
    }
  };

  if (!state || !activeBiome) {
    return (
      <div className="flex min-h-screen items-center justify-center font-sans bg-zinc-50 dark:bg-black">
        <div className="text-center">
          <p className="text-lg text-zinc-600 dark:text-zinc-400">Loading playground...</p>
        </div>
      </div>
    );
  }

  // Apply biome theme to the page
  const theme = activeBiome.theme;
  const themeCSS = generateThemeCSS(theme);
  const animated = shouldAnimate(theme);

  return (
    <ThemedBackground 
      theme={theme}
      className="flex min-h-screen font-sans"
      style={themeCSS}
    >
      <main className="flex min-h-screen w-full flex-col">
        {/* Header Section - Responsive */}
        <header className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6 border-b" style={{ borderColor: `${theme.primaryColor}30` }}>
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              {/* Title */}
              <div 
                style={{
                  opacity: animated && theme.animations.microinteractions?.load ? 0 : 1,
                  animation: animated && theme.animations.microinteractions?.load
                    ? `fadeIn ${theme.motion.duration.normal}ms ${theme.motion.easing.enter} forwards`
                    : 'none',
                }}
              >
                <h1 
                  className="text-2xl sm:text-3xl font-bold mb-1"
                  style={{ 
                    color: theme.textColor,
                    fontFamily: `var(--font-primary)`,
                    fontWeight: 'var(--font-weight-bold)',
                    letterSpacing: 'var(--letter-spacing-tight)',
                  }}
                >
                  Infinite Playground
                </h1>
                <StateChip state={state} theme={theme} />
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

              {/* Biome Content Area - Placeholder for future biome-specific content */}
              <div 
                className="w-full min-h-[400px] sm:min-h-[500px] rounded-lg border-2 border-dashed flex items-center justify-center p-8"
                style={{ 
                  borderColor: `${theme.primaryColor}40`,
                  backgroundColor: `${theme.surfaceColor || theme.backgroundColor}`,
                  transition: animated 
                    ? `border-color ${theme.motion.duration.normal}ms ${theme.motion.easing.default}, background-color ${theme.motion.duration.normal}ms ${theme.motion.easing.default}`
                    : 'none',
                }}
              >
                <div className="text-center max-w-md">
                  <p className="text-lg sm:text-xl font-medium mb-2 opacity-80">
                    {activeBiome.name} Playground
                  </p>
                  <p className="text-sm sm:text-base opacity-60">
                    Biome-specific content will appear here
                  </p>
                  <div className="mt-4 text-xs sm:text-sm opacity-50 space-y-1">
                    <p><strong>Layout:</strong> {activeBiome.layout.type}</p>
                    <p><strong>Interactions:</strong> {activeBiome.interactions.onClick || 'none'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </ThemedBackground>
  );
}
