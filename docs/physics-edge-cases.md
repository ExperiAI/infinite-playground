# Physics System Edge Cases & Robustness

This document outlines edge cases handled by the physics system to ensure it works correctly with LLM-generated biome configurations.

## Validation & Safety Bounds

All physics configurations are validated and normalized through `src/lib/physics/validation.ts`:

### Hover Behavior
- **Intensity**: Clamped to 0-1
- **Scale**: Clamped to 0.5-3 (prevents extreme scaling)
- **Duration**: Clamped to 50-2000ms (prevents instant or extremely slow animations)

### Drag Behavior
- **Friction**: Clamped to 0.1-0.99 (prevents zero friction or negative friction)
- **Max Velocity**: Clamped to 0.1-100 (prevents infinite or zero velocity)
- **Decay**: Clamped to 0.5-0.99 (ensures reasonable decay rates)

### Scroll Distortion
- **Intensity**: Clamped to 0-2 (allows some exaggeration but prevents extreme values)
- **Speed**: Clamped to 0.1-5 (prevents instant or extremely slow scroll effects)

### Physics Behavior
- **Gravity Strength**: Clamped to 0-2
- **Sticky Strength**: Clamped to 0-1
- **Floaty Strength**: Clamped to 0-1
- **Glitch Intensity**: Clamped to 0-1
- **Glitch Frequency**: Clamped to 0.01-10 (prevents zero or extreme frequencies)

## Missing Optional Fields

The system gracefully handles missing optional fields:

1. **Default Values**: All validation functions provide sensible defaults
2. **Null Checks**: All hooks check for `undefined` or `null` configs
3. **Optional Chaining**: Extensive use of `?.` operator throughout
4. **Fallback Behaviors**: When configs are missing, systems default to safe, no-op behaviors

## Biome-Specific Edge Cases

### Grid Biome
- **Drag/Physics Conflict**: Physics is disabled during drag to prevent conflicts
- **Grid Snapping**: Grid size is calculated from layout config or defaults to 20px
- **Transform Priority**: Drag transform takes priority over physics when dragging

### Flow Biome
- **Mouse Tracking**: Works for any biome with `movementEffects: true`, not just Flow
- **Attraction Parameters**: Configurable via `physicsBehavior.params.attractionStrength` and `maxDistance`
- **Safety Clamping**: Attraction strength clamped to 0-1, max distance to 50-1000px
- **Error Handling**: Try-catch around mouse force calculation with fallback to zero

### Void Biome
- **Gravity Accumulation**: 
  - Gravity only applies when element is hovered
  - Maximum drift capped at 50px to prevent infinite accumulation
  - Position resets when not hovered if drift exceeds 10px threshold
- **Glitchy Behavior**: 
  - Reduced intensity (0.05) during hover
  - Completely disabled when not hovered
- **Floaty Behavior**: Disabled when not hovered to prevent drift

## Transform Priority System

Transforms are applied in strict priority order to prevent conflicts:

1. **Drag Transform** (highest priority when dragging)
2. **Mouse Attraction Transform** (for Flow/movementEffects biomes)
3. **Physics Transform** (gravity, floaty, glitchy)
4. **Hover Transform** (scale, lift, etc.)
5. **Scroll Transform** (lowest priority)

This ensures drag interactions always take precedence, followed by mouse attraction, then physics.

## Error Handling

1. **Invalid Numbers**: NaN and Infinity values are detected and replaced with safe defaults
2. **Missing Refs**: Element refs are checked before use
3. **Calculation Errors**: Try-catch blocks around complex calculations with fallback values
4. **Console Warnings**: Non-fatal errors are logged as warnings, not thrown

## Performance Considerations

1. **Animation Frames**: Proper cleanup of requestAnimationFrame on unmount
2. **Event Listeners**: Proper cleanup of document-level event listeners
3. **Memoization**: Mouse force calculations are memoized to prevent unnecessary recalculations
4. **Conditional Physics**: Physics animations only run when enabled and not conflicting with drag

## Testing Recommendations

When testing with generated biomes, verify:

1. ✅ Extreme values (very high/low) are clamped to safe ranges
2. ✅ Missing optional fields don't cause crashes
3. ✅ Drag doesn't conflict with physics (especially Grid)
4. ✅ Void biome gravity doesn't accumulate infinitely
5. ✅ Mouse tracking works for Flow and other movementEffects biomes
6. ✅ Transform priority is respected (drag > mouse > physics > hover > scroll)
7. ✅ Invalid numbers (NaN, Infinity) are handled gracefully
8. ✅ Error conditions don't break the UI

## Known Limitations

1. **Custom Handlers**: The system doesn't validate `customHandlers` - these are passed through as-is
2. **Custom Params**: Layout `customParams` are not validated - ensure they're safe in layout system
3. **Theme Config**: Theme validation is handled separately in the theme system
