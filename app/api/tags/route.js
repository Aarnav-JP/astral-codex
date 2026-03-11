import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Tag from '@/models/Tag';
import Entry from '@/models/Entry';

// GET /api/tags — List all tags
export async function GET() {
  try {
    await connectDB();
    const tags = await Tag.find().sort({ name: 1 }).lean();
    return NextResponse.json(tags);
  } catch (error) {
    console.error('GET /api/tags error:', error);
    return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 });
  }
}

// POST /api/tags — Create a new tag
export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();
    const tag = await Tag.create(body);
    return NextResponse.json(tag, { status: 201 });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json({ error: 'Tag already exists' }, { status: 409 });
    }
    console.error('POST /api/tags error:', error);
    return NextResponse.json({ error: 'Failed to create tag' }, { status: 500 });
  }
}
