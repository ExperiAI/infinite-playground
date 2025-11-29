'use client';

import { useMemo } from 'react';
import { getActiveBiome } from '@/lib/biomes';
import type { Biome } from '@/lib/biomes';

export default function Home() {
  // Initialize biome on mount using useMemo to avoid effect-based state updates
  const activeBiome = useMemo<Biome | null>(() => {
    if (typeof window === 'undefined') {
      return null;
    }
    try {
      return getActiveBiome('random');
    } catch (error) {
      console.error('Failed to get active biome:', error);
      return null;
    }
  }, []);

  if (!activeBiome) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <div className="text-center">
          <p className="text-lg text-zinc-600 dark:text-zinc-400">Loading biome...</p>
        </div>
      </div>
    );
  }

  // Apply biome theme to the page
  const theme = activeBiome.theme;

  return (
    <div 
      className="flex min-h-screen items-center justify-center font-sans"
      style={{ 
        backgroundColor: theme.backgroundColor,
        color: theme.textColor,
      }}
    >
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 sm:items-start">
        {/* Biome Indicator */}
        <div className="w-full mb-8">
          <div 
            className="inline-block px-4 py-2 rounded-lg border-2"
            style={{ 
              borderColor: theme.primaryColor,
              backgroundColor: `${theme.primaryColor}20`,
            }}
          >
            <h2 className="text-xl font-semibold" style={{ color: theme.primaryColor }}>
              {activeBiome.name}
            </h2>
            <p className="text-sm mt-1 opacity-80">
              {activeBiome.description}
            </p>
          </div>
        </div>

        {/* Biome Details */}
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight">
            Infinite Playground
          </h1>
          <p className="max-w-md text-lg leading-8 opacity-80">
            Active Biome: <strong>{activeBiome.name}</strong>
          </p>
          <div className="mt-4 space-y-2 text-sm opacity-70">
            <p><strong>Layout:</strong> {activeBiome.layout.type}</p>
            <p><strong>Theme:</strong> {theme.primaryColor}</p>
            <p><strong>Interactions:</strong> {activeBiome.interactions.onClick || 'none'}</p>
            <p><strong>Mutations:</strong> {
              [
                activeBiome.mutations.timeBased?.enabled && 'time-based',
                activeBiome.mutations.visitBased?.enabled && 'visit-based',
                activeBiome.mutations.actionBased?.enabled && 'action-based',
                activeBiome.mutations.random?.enabled && 'random',
              ].filter(Boolean).join(', ') || 'none'
            }</p>
          </div>
        </div>

        {/* Placeholder for future biome-specific content */}
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <div 
            className="flex h-12 w-full items-center justify-center rounded-full px-5 transition-opacity hover:opacity-80 md:w-[200px]"
            style={{ backgroundColor: theme.primaryColor }}
          >
            Biome: {activeBiome.id}
          </div>
        </div>
      </main>
    </div>
  );
}
