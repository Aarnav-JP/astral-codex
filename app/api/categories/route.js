import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Entry from '@/models/Entry';
import { CATEGORIES } from '@/lib/constants';
import { cached } from '@/lib/redis';

// GET /api/categories — List categories with entry counts
export async function GET() {
  try {
    await connectDB();

    const data = await cached('categories:list', 300, async () => {
      const counts = await Entry.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]);

      const countMap = {};
      counts.forEach(c => { countMap[c._id] = c.count; });

      return CATEGORIES.map(cat => ({
        ...cat,
        entryCount: countMap[cat.slug] || 0,
      }));
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error('GET /api/categories error:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}
