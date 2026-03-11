import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Entry from '@/models/Entry';

// Map category → metadata date field key
const DATE_FIELD_MAP = {
  restaurants: 'visited_on',
  movies: 'watched_on',
  songs: null,
  books: 'read_on',
  sports: 'activity_date',
  places: 'visited_on',
};

// Extract the actual event date from an entry's metadata, fallback to createdAt
function getEventDate(entry) {
  const field = DATE_FIELD_MAP[entry.category];
  if (field && entry.metadata && entry.metadata[field]) {
    const d = new Date(entry.metadata[field]);
    if (!isNaN(d.getTime())) return d;
  }
  return new Date(entry.createdAt);
}

// GET /api/timeline — Unified chronological stream sorted by event date
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const tag = searchParams.get('tag');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    // Build filter
    const filter = {};
    if (category) filter.category = category;
    if (tag) filter.tags = tag;

    // Fetch all matching entries (we sort client-side by event date)
    const entries = await Entry.find(filter).lean();

    // Attach eventDate to each entry and sort by it descending
    const withDates = entries.map(entry => ({
      ...entry,
      eventDate: getEventDate(entry).toISOString(),
    }));
    withDates.sort((a, b) => new Date(b.eventDate) - new Date(a.eventDate));

    // Paginate
    const startIdx = (page - 1) * limit;
    const results = withDates.slice(startIdx, startIdx + limit);
    const hasMore = startIdx + limit < withDates.length;

    // Group entries by month/year of their event date
    const grouped = {};
    results.forEach(entry => {
      const date = new Date(entry.eventDate);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      if (!grouped[key]) {
        grouped[key] = { key, label, entries: [] };
      }
      grouped[key].entries.push(entry);
    });

    // Sort groups by date descending
    const groups = Object.values(grouped).sort((a, b) => b.key.localeCompare(a.key));

    return NextResponse.json({
      groups,
      hasMore,
      page,
      totalEntries: withDates.length,
    });
  } catch (error) {
    console.error('GET /api/timeline error:', error);
    return NextResponse.json({ error: 'Failed to fetch timeline' }, { status: 500 });
  }
}
