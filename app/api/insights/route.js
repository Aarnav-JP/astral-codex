import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Entry from '@/models/Entry';
import { CATEGORIES } from '@/lib/constants';
import { cached } from '@/lib/redis';

// GET /api/insights — Compute and return life analytics (Redis-cached, 10min TTL)
export async function GET() {
  try {
    await connectDB();

    const insights = await cached('insights:all', 600, async () => {
      const now = new Date();
      const twelveMonthsAgo = new Date(now);
      twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
      twelveMonthsAgo.setHours(0, 0, 0, 0);

      const [
        ratingsByCategory,
        overallAvg,
        dayOfWeekCounts,
        monthlyActivity,
        tagPairs,
        allDates,
        heatmapData,
        totalEntries,
        tagCounts,
      ] = await Promise.all([
        // 1) Average rating per category
        Entry.aggregate([
          { $match: { rating: { $gt: 0 } } },
          {
            $group: {
              _id: '$category',
              avgRating: { $avg: '$rating' },
              count: { $sum: 1 },
            },
          },
          { $sort: { avgRating: -1 } },
        ]),

        // 2) Overall average rating
        Entry.aggregate([
          { $match: { rating: { $gt: 0 } } },
          { $group: { _id: null, avg: { $avg: '$rating' } } },
        ]),

        // 3) Entries per day of week (1=Sun … 7=Sat)
        Entry.aggregate([
          {
            $group: {
              _id: { $dayOfWeek: '$createdAt' },
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
        ]),

        // 4) Entries per month (last 12 months)
        Entry.aggregate([
          { $match: { createdAt: { $gte: twelveMonthsAgo } } },
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]),

        // 5) Tag co-occurrences (top 5 pairs)
        Entry.aggregate([
          { $match: { 'tags.1': { $exists: true } } },
          { $unwind: '$tags' },
          {
            $group: {
              _id: '$_id',
              tags: { $push: '$tags' },
            },
          },
          { $unwind: '$tags' },
          {
            $lookup: {
              from: 'entries',
              let: { docId: '$_id', tag: '$tags' },
              pipeline: [
                { $match: { $expr: { $eq: ['$_id', '$$docId'] } } },
                { $unwind: '$tags' },
                { $match: { $expr: { $gt: ['$tags', '$$tag'] } } },
                { $project: { tags: 1 } },
              ],
              as: 'paired',
            },
          },
          { $unwind: '$paired' },
          {
            $group: {
              _id: { tag1: '$tags', tag2: '$paired.tags' },
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
          { $limit: 5 },
        ]),

        // 6) All distinct dates (for streak calculation)
        Entry.aggregate([
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
              },
            },
          },
          { $sort: { _id: 1 } },
        ]),

        // 7) Activity heatmap — entry count per day (last 12 months)
        Entry.aggregate([
          { $match: { createdAt: { $gte: twelveMonthsAgo } } },
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),

        // 8) Total entries count
        Entry.countDocuments(),

        // 9) Tag counts for tag cloud
        Entry.aggregate([
          { $unwind: '$tags' },
          { $group: { _id: '$tags', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 30 },
        ]),
      ]);

      // --- Derived insights ---

      const globalAvg =
        overallAvg.length > 0 ? Math.round(overallAvg[0].avg * 100) / 100 : 0;

      // Category bias: how each category differs from global average
      const categoryBias = ratingsByCategory.map((c) => {
        const cat = CATEGORIES.find((x) => x.slug === c._id);
        const diff = Math.round((c.avgRating - globalAvg) * 100) / 100;
        return {
          category: c._id,
          categoryName: cat?.name || c._id,
          icon: cat?.icon || '📝',
          color: cat?.color || '#00f0ff',
          avgRating: Math.round(c.avgRating * 100) / 100,
          diff,
          direction: diff >= 0 ? 'higher' : 'lower',
          count: c.count,
        };
      });

      // Temporal: most active day of week
      const dayNames = [
        '',
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ];
      const mostActiveDay =
        dayOfWeekCounts.length > 0
          ? {
              day: dayNames[dayOfWeekCounts[0]._id],
              count: dayOfWeekCounts[0].count,
            }
          : null;

      // Monthly activity (fill missing months)
      const months = [];
      const monthNames = [
        '', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
      ];
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now);
        d.setMonth(d.getMonth() - i);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;
        const found = monthlyActivity.find(
          (m) => m._id.year === year && m._id.month === month
        );
        months.push({
          label: `${monthNames[month]} ${year}`,
          short: monthNames[month],
          count: found ? found.count : 0,
        });
      }

      // Most active month
      const mostActiveMonth =
        months.length > 0
          ? months.reduce((a, b) => (b.count > a.count ? b : a), months[0])
          : null;

      // Streaks: longest consecutive days
      let longestStreak = 0;
      let currentStreak = 0;
      const dateStrings = allDates.map((d) => d._id);
      for (let i = 0; i < dateStrings.length; i++) {
        if (i === 0) {
          currentStreak = 1;
        } else {
          const prev = new Date(dateStrings[i - 1]);
          const curr = new Date(dateStrings[i]);
          const diffMs = curr - prev;
          if (diffMs === 86400000) {
            currentStreak++;
          } else {
            currentStreak = 1;
          }
        }
        longestStreak = Math.max(longestStreak, currentStreak);
      }

      // Heatmap: build a map { 'YYYY-MM-DD': count }
      const heatmap = {};
      heatmapData.forEach((d) => {
        heatmap[d._id] = d.count;
      });

      // Tag co-occurrence pairs
      const tagCorrelations = tagPairs.map((p) => ({
        tag1: p._id.tag1,
        tag2: p._id.tag2,
        count: p.count,
      }));

      return {
        totalEntries,
        globalAvgRating: globalAvg,
        ratingsByCategory: categoryBias,
        highestRated: categoryBias.length > 0 ? categoryBias[0] : null,
        lowestRated:
          categoryBias.length > 0
            ? categoryBias[categoryBias.length - 1]
            : null,
        mostActiveDay,
        mostActiveMonth:
          mostActiveMonth && mostActiveMonth.count > 0
            ? mostActiveMonth
            : null,
        monthlyActivity: months,
        longestStreak,
        tagCorrelations,
        heatmap,
        tagCloud: tagCounts.map((t) => ({ tag: t._id, count: t.count })),
      };
    });

    return NextResponse.json(insights);
  } catch (error) {
    console.error('GET /api/insights error:', error);
    return NextResponse.json(
      { error: 'Failed to compute insights' },
      { status: 500 }
    );
  }
}
