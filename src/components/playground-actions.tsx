'use client';

import { useState } from 'react';
import type { Biome } from '@/lib/biomes';
import type { PlaygroundState } from '@/lib/state';
import { sanitizeTheme } from '@/lib/themes';
import { getShareableUrl } from '@/lib/state';

interface PlaygroundActionsProps {
  activeBiome: Biome;
  state: PlaygroundState;
  onNewPlayground: () => void;
  onLockToggle: () => void;
}

export function PlaygroundActions({
  activeBiome,
  state,
  onNewPlayground,
  onLockToggle,
}: PlaygroundActionsProps) {
  const [showShareFeedback, setShowShareFeedback] = useState(false);
  // Sanitize theme to ensure all values are valid
  const theme = sanitizeTheme(activeBiome.theme);

  const handleShare = async () => {
    const url = getShareableUrl(state);
    
    if (navigator.share && navigator.canShare?.({ url })) {
      try {
        await navigator.share({
          title: `${activeBiome.name} - Infinite Playground`,
          text: activeBiome.description,
          url,
        });
      } catch (error) {
        // User cancelled or error occurred
        console.log('Share cancelled or failed:', error);
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(url);
        setShowShareFeedback(true);
        setTimeout(() => setShowShareFeedback(false), 2000);
      } catch (error) {
        console.error('Failed to copy URL:', error);
        // Fallback: show URL in alert
        alert(`Share this URL:\n${url}`);
      }
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
      {/* New Playground Button */}
      <button
        onClick={onNewPlayground}
        disabled={state.locked}
        className={`
          px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium text-sm sm:text-base
          transition-all duration-200
          ${state.locked 
            ? 'opacity-50 cursor-not-allowed' 
            : 'hover:opacity-90 active:scale-95'
          }
        `}
        style={{
          backgroundColor: theme.primaryColor,
          color: theme.backgroundColor,
        }}
        title={state.locked ? 'Unlock to generate a new playground' : 'Generate a new playground experience'}
      >
        New Playground
      </button>

      {/* Lock/Unlock Button */}
      <button
        onClick={onLockToggle}
        className={`
          px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium text-sm sm:text-base
          transition-all duration-200 hover:opacity-90 active:scale-95
          border-2
        `}
        style={{
          backgroundColor: state.locked 
            ? `${theme.primaryColor}20` 
            : 'transparent',
          color: theme.textColor,
          borderColor: theme.primaryColor,
        }}
        title={state.locked ? 'Unlock to allow changes' : 'Lock this state'}
      >
        {state.locked ? '🔒 Locked' : '🔓 Unlocked'}
      </button>

      {/* Share Button */}
      <button
        onClick={handleShare}
        className={`
          px-4 py-2 sm:px-6 sm:py-3 rounded-lg font-medium text-sm sm:text-base
          transition-all duration-200 hover:opacity-90 active:scale-95
          border-2 relative
        `}
        style={{
          backgroundColor: 'transparent',
          color: theme.textColor,
          borderColor: theme.primaryColor,
        }}
        title="Share this playground state"
      >
        {showShareFeedback ? '✓ Copied!' : '📤 Share'}
      </button>
    </div>
  );
}
