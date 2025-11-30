# Infinite Playground - Agent Task Board

This document tracks tasks for different agent roles working on the Infinite Playground.

**Role Tags:**
- `[ARCH]` - Architect: Overall system design, biome generation, core architecture
- `[LAYOUT]` - Layout & UX: Layout systems, responsive design, user flow
- `[VISUALS]` - Visuals & Atmosphere: Colors, themes, animations, visual effects
- `[PHYSICS]` - Interactions & Physics: User interactions, physics simulation, event handling

---

## 🎯 Current Sprint Focus: Dynamic Biome Generation

**Goal**: Rethink the biome concept and redesign how the page creates itself using LLM-generated biomes.

**Key Changes from v0.1**:
- Biomes are now **generated on-the-fly** using OpenAI, not selected from a static set
- Each visit creates a unique biome
- System uses LLM to write biome configuration code
- Focus on making the generation process robust, creative, and safe

---

## Current Tasks

### [ARCH] Dynamic Biome Generation System ⚡ PRIORITY
- [x] Redesign spec for LLM-generated biomes (v0.2)
- [x] Create biome generator service (`src/lib/biomes/generator.ts`)
- [x] Set up OpenAI API integration
- [x] Implement prompt engineering for biome generation
- [x] Add biome validation and normalization
- [x] Create fallback biome system
- [ ] Wire generator into state management (replace static registry)
- [ ] Add generation context collection (timestamp, viewport, seed)
- [ ] Implement session caching for generated biomes
- [ ] Add error handling and rate limiting
- [ ] Test generation with various prompts and contexts
- [ ] Optimize prompt for better biome creativity

### [ARCH] State Management Updates
- [ ] Update `getInitialState()` to call generator instead of registry
- [ ] Modify URL encoding to handle generated biome IDs
- [ ] Update session storage to cache generated biomes
- [ ] Ensure backward compatibility with static biomes (as fallback)
- [ ] Add biome generation loading states

### [ARCH] Interaction Bug Fixes ✅ COMPLETED
- [x] Fix Flow biome: implement mouse movement tracking for attraction/repulsion
- [x] Fix Void biome: prevent gravity accumulation on hover
- [x] Fix Grid biome: resolve drag vs sticky physics conflict

### [ARCH] Documentation
- [x] Update infinite-playground-spec.md for v0.2 (dynamic generation)
- [x] Update agent-tasks.md with new sprint focus
- [ ] Document biome generation API
- [ ] Create prompt engineering guide
- [ ] Document validation rules and safety constraints

### [LAYOUT] Dynamic Layout Rendering
- [ ] Ensure layout system works with any generated biome layout config
- [ ] Test layout rendering with various generated layout types
- [ ] Add responsive handling for generated layouts
- [ ] Handle custom layout parameters from LLM

### [VISUALS] Dynamic Theme Application
- [ ] Ensure theme system handles any generated color palette
- [ ] Test theme rendering with various generated themes
- [ ] Validate generated typography configs
- [ ] Handle edge cases in generated motion profiles

### [PHYSICS] Dynamic Interaction Handling
- [ ] Ensure physics system works with any generated interaction config
- [ ] Test interactions with various generated physics behaviors
- [ ] Handle custom interaction handlers from LLM
- [ ] Validate generated physics parameters

### [ARCH] Testing & Validation
- [ ] Test biome generation with various contexts
- [ ] Validate generated biomes meet safety requirements
- [ ] Test fallback behavior when generation fails
- [ ] Performance testing: generation time, caching effectiveness
- [ ] Test URL sharing of generated biomes

---

## Completed Tasks

- [x] [ARCH] Create feature branch `feat/infinite-playground-v1`
- [x] [ARCH] Create docs folder structure
- [x] [ARCH] Write v0.1 specification
- [x] [ARCH] Implement basic biome model and registry
- [x] [ARCH] Wire biome system into main page
- [x] [ARCH] Redesign spec for dynamic biome generation (v0.2)
- [x] [ARCH] Create biome generator service
- [x] [ARCH] Set up OpenAI API integration
- [x] [PHYSICS] Fix Flow biome mouse tracking
- [x] [PHYSICS] Fix Void biome gravity accumulation
- [x] [PHYSICS] Fix Grid biome drag conflicts

---

## Notes

- **All agents should work on the `feat/infinite-playground-v1` branch**
- Use worktrees for parallel development (see `.cursor/worktrees.json`)
- Update this file when starting/completing tasks
- Keep spec.md in sync with architectural decisions
- **NEW**: OpenAI API key is stored in `.env.local` (not committed)
- **NEW**: Generated biomes are cached per session to avoid re-generation
- **NEW**: Static biomes (Grid, Flow, Void) serve as fallback if generation fails

---

## Next Steps for This Sprint

1. **Wire generator into app**: Replace static registry calls with generator calls
2. **Test generation**: Generate several biomes and validate they work
3. **Refine prompts**: Improve prompt engineering for better, more creative biomes
4. **Handle edge cases**: Test with various viewport sizes, times, seeds
5. **Performance**: Optimize generation time and caching
