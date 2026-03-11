import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Entry from '@/models/Entry';
import { CATEGORIES } from '@/lib/constants';
import { cached } from '@/lib/redis';

// GET /api/stats — Dashboard statistics
export async function GET() {
  try {
    await connectDB();

    const stats = await cached('dashboard:stats', 300, async () => {
      const [
        totalEntries,
        categoryCounts,
        avgRating,
        recentEntries,
        topTags,
        favoriteCount,
      ] = await Promise.all([
        Entry.countDocuments(),
        Entry.aggregate([
          { $group: { _id: '$category', count: { $sum: 1 } } },
        ]),
        Entry.aggregate([
          { $match: { rating: { $gt: 0 } } },
          { $group: { _id: null, avg: { $avg: '$rating' } } },
        ]),
        Entry.find().sort({ createdAt: -1 }).limit(5).lean(),
        Entry.aggregate([
          { $unwind: '$tags' },
          { $group: { _id: '$tags', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ]),
        Entry.countDocuments({ isFavorite: true }),
      ]);

      const countMap = {};
      categoryCounts.forEach(c => { countMap[c._id] = c.count; });

      return {
        totalEntries,
        favoriteCount,
        avgRating: avgRating.length > 0 ? Math.round(avgRating[0].avg * 10) / 10 : 0,
        categories: CATEGORIES.map(cat => ({
          ...cat,
          entryCount: countMap[cat.slug] || 0,
        })),
        recentEntries,
        topTags,
      };
    });

    return NextResponse.json(stats);
  } catch (error) {
    console.error('GET /api/stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
