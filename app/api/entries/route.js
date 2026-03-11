import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Entry from '@/models/Entry';
import { cached, invalidateCache } from '@/lib/redis';

// GET /api/entries — List/Search entries
export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);

    const category = searchParams.get('category');
    const tag = searchParams.get('tag');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') || 'desc';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '12', 10);
    const favorite = searchParams.get('favorite');

    // Build query
    const query = {};
    if (category) query.category = category;
    if (tag) query.tags = tag;
    if (favorite === 'true') query.isFavorite = true;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    // Build sort
    const sortObj = {};
    sortObj[sort] = order === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    const [entries, total] = await Promise.all([
      Entry.find(query).sort(sortObj).skip(skip).limit(limit).lean(),
      Entry.countDocuments(query),
    ]);

    return NextResponse.json({
      entries,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('GET /api/entries error:', error);
    return NextResponse.json({ error: 'Failed to fetch entries' }, { status: 500 });
  }
}

// POST /api/entries — Create new entry
export async function POST(request) {
  try {
    await connectDB();
    const body = await request.json();

    const entry = await Entry.create(body);

    // Invalidate related caches
    await invalidateCache('categories:');
    await invalidateCache('dashboard:');
    await invalidateCache(`entries:${body.category}`);

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('POST /api/entries error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return NextResponse.json({ error: messages.join(', ') }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create entry' }, { status: 500 });
  }
}
