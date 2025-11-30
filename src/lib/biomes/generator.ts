/**
 * Biome Generator
 * 
 * Uses OpenAI to generate unique biomes on-the-fly.
 * Each visit gets a completely new, AI-generated experience.
 */

import type { Biome } from './types';

interface GenerationContext {
  timestamp: number;
  viewport: { width: number; height: number };
  seed: string;
  previousBiomes?: string[];
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

/**
 * Generate a unique biome using OpenAI
 * 
 * Note: This should be called from a server-side API route, not directly from the client.
 * The API key should only exist on the server.
 */
export async function generateBiome(context: GenerationContext): Promise<Biome> {
  // Only check server-side env var (not NEXT_PUBLIC_*)
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('OpenAI API key not configured. Set OPENAI_API_KEY in environment variables.');
  }

  const prompt = buildGenerationPrompt(context);

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini', // Using mini for cost efficiency, can upgrade to gpt-4o for better creativity
        messages: [
          {
            role: 'system',
            content: 'You are a creative biome designer for the Infinite Playground. Generate unique, engaging biome configurations in valid JSON format.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 1.2, // High creativity
        max_tokens: 2000,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const data = (await response.json()) as OpenAIResponse;
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content in OpenAI response');
    }

    // Parse the JSON response
    const biomeJson = JSON.parse(content);
    
    // Validate and normalize the biome
    const biome = validateAndNormalizeBiome(biomeJson, context);
    
    return biome;
  } catch (error) {
    console.error('Failed to generate biome:', error);
    // Return a fallback biome
    return getFallbackBiome(context);
  }
}

/**
 * Build the prompt for biome generation
 */
function buildGenerationPrompt(context: GenerationContext): string {
  const time = new Date(context.timestamp);
  const timeStr = time.toISOString();
  const hour = time.getHours();
  const timeOfDay = hour < 6 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';

  return `Create a unique, creative biome for the Infinite Playground.

Context:
- Time: ${timeStr} (${timeOfDay})
- Viewport: ${context.viewport.width}x${context.viewport.height}
- Seed: ${context.seed}
${context.previousBiomes && context.previousBiomes.length > 0 
  ? `- Previously seen: ${context.previousBiomes.slice(-3).join(', ')}`
  : ''
}

A biome defines the entire experience: layout, colors, interactions, and physics.

Requirements:
1. Create a unique name and description (be creative!)
2. Define layout style (grid, flow, void, or custom)
3. Choose a color palette that matches the mood
4. Set interaction behaviors (hover, drag, scroll effects)
5. Define physics rules (gravity, sticky, floaty, glitchy)
6. Add mutation rules for how it evolves

Output a JSON object matching this structure:
{
  "id": "generated-{timestamp}-{seed}",
  "name": "Creative Biome Name",
  "description": "What makes this biome unique",
  "layout": {
    "type": "grid|flow|void|custom",
    ...
  },
  "theme": {
    "primaryColor": "#hex",
    "backgroundColor": "#hex",
    "textColor": "#hex",
    "typography": { ... },
    "motion": { ... },
    "animations": { ... }
  },
  "interactions": {
    "hover": { ... },
    "drag": { ... },
    "scroll": { ... },
    "physicsBehavior": { ... }
  },
  "mutations": { ... }
}

Examples of good biomes:
1. "The Grid" - Order, structure, precision. Grid-based layout with snapping.
2. "The Flow" - Fluidity, movement. Elements attracted to cursor, smooth animations.
3. "The Void" - Minimalism, space. Dark background, subtle glitch effects.

Be creative! Generate something unique that hasn't been seen before.`;
}

/**
 * Validate and normalize a generated biome
 */
function validateAndNormalizeBiome(json: any, context: GenerationContext): Biome {
  // Ensure required fields
  const biome: Biome = {
    id: json.id || `generated-${context.timestamp}-${context.seed}`,
    name: json.name || 'Generated Biome',
    description: json.description || 'A uniquely generated experience',
    layout: normalizeLayout(json.layout),
    theme: normalizeTheme(json.theme),
    interactions: normalizeInteractions(json.interactions),
    mutations: normalizeMutations(json.mutations),
  };

  return biome;
}

/**
 * Normalize layout config with defaults
 */
function normalizeLayout(layout: any): Biome['layout'] {
  return {
    type: layout?.type || 'custom',
    gridColumns: layout?.gridColumns || 12,
    gridRows: layout?.gridRows || 8,
    snapToGrid: layout?.snapToGrid ?? false,
    fluid: layout?.fluid ?? false,
    allowOverlap: layout?.allowOverlap ?? false,
    sparse: layout?.sparse ?? false,
    centered: layout?.centered ?? false,
    customParams: layout?.customParams || {},
  };
}

/**
 * Normalize theme config with defaults and safety checks
 */
function normalizeTheme(theme: any): Biome['theme'] {
  // Validate colors (must be valid hex)
  const isValidHex = (color: string) => /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
  
  return {
    primaryColor: isValidHex(theme?.primaryColor) ? theme.primaryColor : '#3b82f6',
    secondaryColor: theme?.secondaryColor && isValidHex(theme.secondaryColor) ? theme.secondaryColor : undefined,
    backgroundColor: isValidHex(theme?.backgroundColor) ? theme.backgroundColor : '#ffffff',
    textColor: isValidHex(theme?.textColor) ? theme.textColor : '#1f2937',
    accentColor: theme?.accentColor && isValidHex(theme.accentColor) ? theme.accentColor : undefined,
    borderColor: theme?.borderColor && isValidHex(theme.borderColor) ? theme.borderColor : undefined,
    surfaceColor: theme?.surfaceColor && isValidHex(theme.surfaceColor) ? theme.surfaceColor : undefined,
    palette: Array.isArray(theme?.palette) ? theme.palette.filter(isValidHex).slice(0, 10) : [],
    typography: normalizeTypography(theme?.typography),
    motion: normalizeMotion(theme?.motion),
    animations: normalizeAnimations(theme?.animations),
    colorShift: theme?.colorShift || 'none',
    timeBasedShift: theme?.timeBasedShift ?? false,
  };
}

/**
 * Normalize typography config
 */
function normalizeTypography(typography: any): Biome['theme']['typography'] {
  return {
    fontFamily: {
      primary: typography?.fontFamily?.primary || 'system-ui, -apple-system, sans-serif',
      secondary: typography?.fontFamily?.secondary,
      mono: typography?.fontFamily?.mono || 'ui-monospace, monospace',
    },
    fontSize: {
      xs: typography?.fontSize?.xs || '0.75rem',
      sm: typography?.fontSize?.sm || '0.875rem',
      base: typography?.fontSize?.base || '1rem',
      lg: typography?.fontSize?.lg || '1.125rem',
      xl: typography?.fontSize?.xl || '1.25rem',
      '2xl': typography?.fontSize?.['2xl'] || '1.5rem',
      '3xl': typography?.fontSize?.['3xl'] || '1.875rem',
    },
    fontWeight: {
      normal: typography?.fontWeight?.normal || 400,
      medium: typography?.fontWeight?.medium || 500,
      semibold: typography?.fontWeight?.semibold || 600,
      bold: typography?.fontWeight?.bold || 700,
    },
    letterSpacing: {
      tight: typography?.letterSpacing?.tight || '-0.025em',
      normal: typography?.letterSpacing?.normal || '0em',
      wide: typography?.letterSpacing?.wide || '0.025em',
    },
    lineHeight: {
      tight: typography?.lineHeight?.tight || 1.25,
      normal: typography?.lineHeight?.normal || 1.5,
      relaxed: typography?.lineHeight?.relaxed || 1.75,
    },
  };
}

/**
 * Normalize motion config with safety bounds
 */
function normalizeMotion(motion: any): Biome['theme']['motion'] {
  const clampDuration = (ms: number) => Math.max(50, Math.min(2000, ms));
  
  return {
    duration: {
      fast: clampDuration(motion?.duration?.fast || 150),
      normal: clampDuration(motion?.duration?.normal || 300),
      slow: clampDuration(motion?.duration?.slow || 500),
    },
    easing: {
      default: motion?.easing?.default || 'ease-in-out',
      enter: motion?.easing?.enter || 'ease-out',
      exit: motion?.easing?.exit || 'ease-in',
      bounce: motion?.easing?.bounce,
    },
    stagger: {
      fast: clampDuration(motion?.stagger?.fast || 50),
      normal: clampDuration(motion?.stagger?.normal || 100),
      slow: clampDuration(motion?.stagger?.slow || 200),
    },
  };
}

/**
 * Normalize animations config
 */
function normalizeAnimations(animations: any): Biome['theme']['animations'] {
  return {
    enabled: animations?.enabled ?? true,
    respectReducedMotion: animations?.respectReducedMotion ?? true,
    backgroundEffects: animations?.backgroundEffects || {
      type: 'static',
      intensity: 'low',
    },
    microinteractions: {
      hover: animations?.microinteractions?.hover ?? true,
      focus: animations?.microinteractions?.focus ?? true,
      click: animations?.microinteractions?.click ?? true,
      load: animations?.microinteractions?.load ?? true,
    },
  };
}

/**
 * Normalize interactions config
 */
function normalizeInteractions(interactions: any): Biome['interactions'] {
  return {
    onClick: interactions?.onClick || 'none',
    draggable: interactions?.draggable ?? false,
    hoverEffects: interactions?.hoverEffects ?? true,
    movementEffects: interactions?.movementEffects ?? false,
    physics: interactions?.physics || 'none',
    hover: normalizeHover(interactions?.hover),
    drag: normalizeDrag(interactions?.drag),
    scroll: normalizeScroll(interactions?.scroll),
    physicsBehavior: normalizePhysics(interactions?.physicsBehavior),
    customHandlers: interactions?.customHandlers || {},
  };
}

function normalizeHover(hover: any): Biome['interactions']['hover'] {
  if (!hover) return { enabled: false };
  return {
    enabled: hover.enabled ?? true,
    type: hover.type || 'reveal',
    intensity: Math.max(0, Math.min(1, hover.intensity ?? 0.5)),
    duration: Math.max(50, Math.min(2000, hover.duration ?? 200)),
    scale: Math.max(1, Math.min(2, hover.scale ?? 1.05)),
    params: hover.params || {},
  };
}

function normalizeDrag(drag: any): Biome['interactions']['drag'] {
  if (!drag) return { enabled: false };
  return {
    enabled: drag.enabled ?? false,
    constraint: drag.constraint || 'none',
    snap: drag.snap ?? false,
    throw: drag.throw ? {
      enabled: drag.throw.enabled ?? false,
      friction: Math.max(0, Math.min(1, drag.throw.friction ?? 0.95)),
      maxVelocity: Math.max(0, Math.min(50, drag.throw.maxVelocity ?? 10)),
      decay: Math.max(0, Math.min(1, drag.throw.decay ?? 0.98)),
    } : { enabled: false },
    params: drag.params || {},
  };
}

function normalizeScroll(scroll: any): Biome['interactions']['scroll'] {
  if (!scroll) return { enabled: false };
  return {
    enabled: scroll.enabled ?? true,
    type: scroll.type || 'parallax',
    intensity: Math.max(0, Math.min(1, scroll.intensity ?? 0.5)),
    speed: Math.max(0, Math.min(5, scroll.speed ?? 1.0)),
    params: scroll.params || {},
  };
}

function normalizePhysics(physics: any): Biome['interactions']['physicsBehavior'] {
  if (!physics) return {};
  return {
    gravity: physics.gravity || 'none',
    gravityStrength: Math.max(0, Math.min(1, physics.gravityStrength ?? 0.5)),
    sticky: physics.sticky ? {
      enabled: physics.sticky.enabled ?? false,
      strength: Math.max(0, Math.min(1, physics.sticky.strength ?? 0.5)),
      targets: Array.isArray(physics.sticky.targets) ? physics.sticky.targets : [],
    } : undefined,
    floaty: physics.floaty ? {
      enabled: physics.floaty.enabled ?? false,
      strength: Math.max(0, Math.min(1, physics.floaty.strength ?? 0.5)),
      direction: physics.floaty.direction || 'up',
    } : undefined,
    glitchy: physics.glitchy ? {
      enabled: physics.glitchy.enabled ?? false,
      intensity: Math.max(0, Math.min(1, physics.glitchy.intensity ?? 0.5)),
      frequency: Math.max(0, Math.min(10, physics.glitchy.frequency ?? 1.0)),
      type: physics.glitchy.type || 'position',
    } : undefined,
    params: physics.params || {},
  };
}

/**
 * Normalize mutations config
 */
function normalizeMutations(mutations: any): Biome['mutations'] {
  return {
    timeBased: mutations?.timeBased ? {
      enabled: mutations.timeBased.enabled ?? false,
      factors: Array.isArray(mutations.timeBased.factors) ? mutations.timeBased.factors : [],
    } : { enabled: false, factors: [] },
    visitBased: mutations?.visitBased ? {
      enabled: mutations.visitBased.enabled ?? false,
      factors: Array.isArray(mutations.visitBased.factors) ? mutations.visitBased.factors : [],
    } : { enabled: false, factors: [] },
    actionBased: mutations?.actionBased ? {
      enabled: mutations.actionBased.enabled ?? false,
      triggers: Array.isArray(mutations.actionBased.triggers) ? mutations.actionBased.triggers : [],
    } : { enabled: false, triggers: [] },
    random: mutations?.random ? {
      enabled: mutations.random.enabled ?? false,
      intensity: mutations.random.intensity || 'low',
    } : { enabled: false, intensity: 'low' },
    custom: mutations?.custom || {},
  };
}

/**
 * Get a fallback biome if generation fails
 */
function getFallbackBiome(context: GenerationContext): Biome {
  // Import one of the static biomes as fallback
  // For now, return a simple default
  return {
    id: `fallback-${context.timestamp}`,
    name: 'The Default',
    description: 'A safe fallback biome when generation fails',
    layout: {
      type: 'custom',
    },
    theme: {
      primaryColor: '#3b82f6',
      backgroundColor: '#ffffff',
      textColor: '#1f2937',
      typography: {
        fontFamily: { primary: 'system-ui', mono: 'monospace' },
        fontSize: { xs: '0.75rem', sm: '0.875rem', base: '1rem', lg: '1.125rem', xl: '1.25rem', '2xl': '1.5rem', '3xl': '1.875rem' },
        fontWeight: { normal: 400, medium: 500, semibold: 600, bold: 700 },
        letterSpacing: { tight: '-0.025em', normal: '0em', wide: '0.025em' },
        lineHeight: { tight: 1.25, normal: 1.5, relaxed: 1.75 },
      },
      motion: {
        duration: { fast: 150, normal: 300, slow: 500 },
        easing: { default: 'ease-in-out', enter: 'ease-out', exit: 'ease-in' },
        stagger: { fast: 50, normal: 100, slow: 200 },
      },
      animations: {
        enabled: true,
        respectReducedMotion: true,
        microinteractions: { hover: true, focus: true, click: true, load: true },
      },
    },
    interactions: {
      hover: { enabled: true, type: 'reveal', intensity: 0.5, duration: 200, scale: 1.05 },
      drag: { enabled: false },
      scroll: { enabled: true, type: 'parallax', intensity: 0.3, speed: 1.0 },
    },
    mutations: {
      timeBased: { enabled: false, factors: [] },
      visitBased: { enabled: false, factors: [] },
      actionBased: { enabled: false, triggers: [] },
      random: { enabled: false, intensity: 'low' },
    },
  };
}
