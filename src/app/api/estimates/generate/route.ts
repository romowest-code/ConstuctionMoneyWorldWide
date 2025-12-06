import { NextRequest, NextResponse } from 'next/server';
import { generateEstimateFromNotes } from '@/services/estimateAI';
import type { GenerateEstimateRequest, GenerateEstimateResponse } from '@/types/estimate';

export async function POST(request: NextRequest): Promise<NextResponse<GenerateEstimateResponse>> {
  try {
    // Parse request body
    const body: GenerateEstimateRequest = await request.json();

    // Validate input
    if (!body.notes || typeof body.notes !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Notes are required' },
        { status: 400 }
      );
    }

    if (body.notes.trim().length < 20) {
      return NextResponse.json(
        { success: false, error: 'Please provide more detail about the job (at least 20 characters)' },
        { status: 400 }
      );
    }

    // Generate estimate using AI
    const estimate = await generateEstimateFromNotes(body.notes, body.company_id);

    return NextResponse.json({
      success: true,
      estimate
    });
  } catch (error) {
    console.error('Error generating estimate:', error);

    const errorMessage = error instanceof Error ? error.message : 'Failed to generate estimate';

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}
