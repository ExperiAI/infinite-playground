# Infinite Playground Specification v0.1

## Overview

The Infinite Playground is a web experience that rewrites itself on every visit. Each session presents a unique, evolving environment that adapts based on time, location, user interactions, and internal mutation rules.

The core philosophy: **No two visits are the same.** The playground is alive, changing, and responsive.

## Core Concept: Biomes

A **biome** is a self-contained ruleset that defines the entire experience for a session. Each biome specifies:

- **Layout Logic**: How elements are arranged and structured
- **Color & Theme Rules**: Visual identity and atmosphere
- **Interaction/Physics Style**: How users interact with the environment
- **Mutation Rules**: How the biome evolves over time, between visits, or in response to user actions

Biomes are **pluggable**—new biomes can be added through configuration without modifying core code. The system selects a biome for each session based on deterministic or random factors.

## Initial Biomes (v0.1)

### 1. **The Grid**

**Mood/Theme**: Order, structure, precision. A minimalist world of clean lines and geometric patterns.

**Layout Style**: 
- Grid-based layout system
- Elements snap to grid positions
- Symmetrical, organized arrangement
- Responsive grid that adapts to viewport size

**Interaction Style**:
- Click/tap to create or modify grid cells
- Drag to rearrange elements within grid constraints (snaps to grid)
- Hover reveals grid structure with subtle scale and reveal effects
- Scroll creates parallax distortion
- Sticky behavior keeps elements aligned to grid
- Smooth, predictable animations

**Mutation Rules**:
- Grid density varies based on time of day (sparse at night, dense during day)
- Color palette shifts subtly with each visit (hue rotation)
- Grid size mutates based on viewport dimensions
- User interactions can "corrupt" grid sections, creating organic breaks

---

### 2. **The Flow**

**Mood/Theme**: Fluidity, movement, organic chaos. A dynamic world where everything flows and merges.

**Layout Style**:
- Fluid, non-linear layouts
- Elements float and drift
- Overlapping, layered compositions
- Curved paths and organic shapes

**Interaction Style**:
- Mouse/touch movement creates ripples and currents
- Elements are attracted/repelled by cursor
- Swipe gestures create flow patterns
- Physics-based movement with momentum
- Scroll creates warp distortion (rotation and scale effects)
- Floaty behavior: elements drift and float with random direction

**Mutation Rules**:
- Flow direction changes with each visit (clockwise/counterclockwise)
- Color gradients shift based on time of day (warm to cool)
- Flow speed varies with user activity (faster with more interaction)
- Elements merge and split based on proximity

---

### 3. **The Void**

**Mood/Theme**: Minimalism, space, emergence. A dark, empty space where elements appear and disappear.

**Layout Style**:
- Sparse, centered compositions
- Elements appear from nothing
- Large negative space
- Focus on individual elements

**Interaction Style**:
- Click creates new elements
- Elements fade in/out over time
- Minimal, subtle interactions
- Focus on presence/absence
- Hover creates subtle pulse effect
- Scroll creates glitch distortion (random perturbations)
- Gravity: elements have slight downward pull
- Glitchy behavior: subtle random position perturbations

**Mutation Rules**:
- Element count varies with each visit (1-5 elements)
- Colors are monochromatic with subtle variations
- Elements appear/disappear on a timer
- User inactivity causes elements to fade away
- Each visit introduces a new "void theme" (different base color)

---

## Biome Representation in Code

Biomes are represented as **configuration objects** that implement a common interface:

```typescript
interface Biome {
  id: string;
  name: string;
  description: string;
  
  // Layout configuration
  layout: LayoutConfig;
  
  // Visual configuration
  theme: ThemeConfig;
  
  // Interaction configuration
  interactions: InteractionConfig;
  
  // Mutation rules
  mutations: MutationRules;
}
```

The system maintains a **BiomeRegistry** that:
- Stores all available biomes
- Provides biome selection logic
- Allows runtime registration of new biomes
- Exposes biome metadata for UI/analytics

**Biome Selection**:
- For v0.1: Random selection or time-based selection
- Future: Deterministic selection based on user ID, visit count, time, location, etc.

**Pluggability**:
- Biomes are defined in separate config files/modules
- Core system imports and registers biomes
- New biomes can be added by creating a new config file and registering it

---

## Theme System

The theme system provides a comprehensive way to define visual identity, typography, motion, and animations for each biome. This allows biomes to be visually distinct while sharing common visual primitives.

### Theme Configuration Structure

Each biome's `ThemeConfig` includes:

1. **Colors**: Primary, secondary, accent, background, text, border, and surface colors
2. **Typography**: Font families, sizes, weights, letter spacing, and line heights
3. **Motion Profile**: Animation durations, easing functions, and stagger delays
4. **Animation Settings**: Enable/disable animations, background effects, and microinteractions

### Visual Primitives

The system provides reusable visual primitive components that respect biome themes:

- **ThemedBackground**: Applies biome-specific background effects (grid patterns, gradients, etc.)
- **ThemedText**: Typography component that respects biome font settings
- **ThemedButton**: Button component with biome-specific styling and microinteractions

### Theme Utilities

The theme system provides utilities for:

- Generating CSS custom properties from theme configs
- Checking if animations should be enabled (respects `prefers-reduced-motion`)
- Getting transition strings optimized for transform/opacity
- Applying visual states (hover, active, focus, etc.) without direct style manipulation

This allows the Interactions & Physics agent to trigger visual states through a clean interface without directly manipulating styles.

### Biome-Specific Visual Characteristics

**The Grid**:
- Clean, geometric typography (system fonts)
- Fast, precise animations (150-400ms)
- Subtle grid pattern background
- Light color palette with high contrast

**The Flow**:
- Fluid, organic typography (Inter/Poppins)
- Slower, bouncy animations (200-600ms)
- Gradient flow background effects
- Dark background with vibrant accent colors

**The Void**:
- Minimal, spacious typography (Helvetica)
- Very slow, smooth animations (300-1000ms)
- Static dark background
- Monochromatic color palette

---

## Architecture Principles

1. **Small, composable modules** over god-components
2. **Clear naming** and comments for non-obvious decisions
3. **Single source of truth** in this spec document
4. **Pluggable design** for extensibility
5. **Type safety** throughout (TypeScript)

---

## Next Steps

See `/docs/agent-tasks.md` for the current task board and ownership.
