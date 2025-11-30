/**
 * API Route: Generate Biome
 * 
 * Server-side endpoint for generating biomes using OpenAI.
 * Keeps API key secure on the server.
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateBiome } from '@/lib/biomes/generator';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { timestamp, viewport, seed, previousBiomes } = body;

    // Validate required fields
    if (!timestamp || !viewport || !seed) {
      return NextResponse.json(
        { error: 'Missing required fields: timestamp, viewport, seed' },
        { status: 400 }
      );
    }

    // Generate biome
    const biome = await generateBiome({
      timestamp,
      viewport,
      seed,
      previousBiomes,
    });

    return NextResponse.json({ biome }, { status: 200 });
  } catch (error) {
    console.error('Biome generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate biome', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Allow GET for testing (though POST is preferred)
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const timestamp = parseInt(searchParams.get('timestamp') || Date.now().toString(), 10);
  const viewportWidth = parseInt(searchParams.get('width') || '1920', 10);
  const viewportHeight = parseInt(searchParams.get('height') || '1080', 10);
  const seed = searchParams.get('seed') || Math.random().toString(36).substring(7);

  try {
    const biome = await generateBiome({
      timestamp,
      viewport: { width: viewportWidth, height: viewportHeight },
      seed,
    });

    return NextResponse.json({ biome }, { status: 200 });
  } catch (error) {
    console.error('Biome generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate biome', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
