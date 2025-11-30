# Infinite Playground Specification v0.2

## Overview

The Infinite Playground is a web experience that **rewrites itself on every visit**. Each session presents a **uniquely generated biome** created dynamically using AI, ensuring no two visits are ever the same.

The core philosophy: **Every visit is a new world.** The playground is alive, generative, and infinite.

## Core Concept: Dynamic Biome Generation

### The Old Model (v0.1 - Deprecated)
- Static biome registry with predefined biomes (Grid, Flow, Void)
- System selects from a fixed set
- Limited to what developers manually create

### The New Model (v0.2+)
- **Biomes are generated on-the-fly** using an LLM (OpenAI)
- Each visit triggers a unique biome generation
- The LLM writes biome configuration code based on:
  - Time of visit
  - User context (if available)
  - Random creative prompts
  - Previous visit patterns (optional)
- Biomes are **truly infinite** - not limited to a static set

## Biome Generation Process

### 1. Generation Trigger
When a user visits the playground:
1. System collects context:
   - Current timestamp
   - Viewport dimensions
   - User agent (optional)
   - Previous visit history (if available)
   - Random seed

2. System calls OpenAI API with a carefully crafted prompt that:
   - Describes the biome concept and structure
   - Provides examples of biome configurations
   - Asks for a unique, creative biome configuration
   - Requests JSON output matching the Biome interface

3. LLM generates a complete biome configuration including:
   - Unique name and description
   - Layout rules
   - Color palette and theme
   - Interaction behaviors
   - Physics rules
   - Mutation parameters

4. System validates and applies the generated biome:
   - Validates JSON structure
   - Ensures required fields are present
   - Applies safety constraints (e.g., readable colors, reasonable animation durations)
   - Caches the biome for the session

### 2. Biome Persistence
- Generated biomes are **cached per session** (sessionStorage)
- Biome configuration is **encoded in URL** for sharing
- Each biome gets a unique ID based on generation timestamp + seed
- Users can "lock" a biome to prevent regeneration

### 3. Biome Mutations
Even within a session, biomes can evolve:
- Time-based mutations (colors shift, animations speed up/slow)
- Interaction-based mutations (user actions trigger changes)
- The LLM can generate mutation rules that are more creative than static configs

## Biome Interface (Unchanged)

The biome structure remains the same, but now it's **generated** rather than hardcoded:

```typescript
interface Biome {
  id: string;              // Generated: timestamp + seed
  name: string;            // LLM-generated creative name
  description: string;     // LLM-generated description
  
  layout: LayoutConfig;    // LLM-generated layout rules
  theme: ThemeConfig;     // LLM-generated visual identity
  interactions: InteractionConfig;  // LLM-generated interaction rules
  mutations: MutationRules;        // LLM-generated mutation rules
}
```

## LLM Integration Architecture

### Service Layer: `src/lib/biomes/generator.ts`

```typescript
interface GenerationContext {
  timestamp: number;
  viewport: { width: number; height: number };
  seed: string;
  previousBiomes?: string[]; // IDs of previously seen biomes
}

async function generateBiome(context: GenerationContext): Promise<Biome> {
  // 1. Build prompt
  // 2. Call OpenAI API
  // 3. Parse and validate response
  // 4. Return biome
}
```

### Prompt Engineering

The system uses carefully crafted prompts that:
- Explain the biome concept clearly
- Provide 2-3 example biome configurations
- Request creative, unique outputs
- Specify JSON format requirements
- Include safety constraints

Example prompt structure:
```
You are creating a unique biome for the Infinite Playground...

Context:
- Time: {timestamp}
- Viewport: {width}x{height}
- Seed: {seed}

Create a biome that is:
- Visually distinct
- Interactive and engaging
- Thematically coherent
- Safe for web display

Output JSON matching this structure:
{Biome interface}

Examples:
{2-3 example biomes}
```

### Safety & Validation

Generated biomes must pass validation:
- ✅ Valid JSON structure
- ✅ All required fields present
- ✅ Colors are valid hex codes
- ✅ Animation durations are reasonable (50ms - 2000ms)
- ✅ No malicious code injection
- ✅ Typography values are valid CSS

Invalid generations fall back to a **default safe biome**.

## Caching & Performance

### Session Caching
- Generated biome stored in `sessionStorage`
- Key: `infinite-playground-biome-{id}`
- Prevents re-generation on page refresh

### URL Encoding
- Biome ID encoded in URL: `?biome={id}`
- Allows sharing of specific generated biomes
- System can attempt to restore from cache if ID matches

### API Rate Limiting
- Consider rate limits for OpenAI API
- Cache successful generations
- Fallback to default biome if API fails

## Migration from v0.1

### Backward Compatibility
- Old static biomes (Grid, Flow, Void) can serve as:
  - **Fallback biomes** if generation fails
  - **Example biomes** in LLM prompts
  - **Default biomes** for testing

### Gradual Rollout
1. **Phase 1**: Generate biomes, but keep static ones as fallback
2. **Phase 2**: Prefer generated, only use static if generation fails
3. **Phase 3**: Fully dynamic, static biomes only in examples

## Architecture Principles

1. **Generative over static** - Biomes are created, not selected
2. **LLM as creative engine** - AI generates unique experiences
3. **Validation & safety** - All generated content is validated
4. **Performance** - Cache aggressively, fallback gracefully
5. **Type safety** - Generated biomes still match TypeScript interfaces

## Next Steps

See `/docs/agent-tasks.md` for implementation tasks.
