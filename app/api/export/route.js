import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Entry from '@/models/Entry';

// GET /api/export — Export all data as JSON or CSV
export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'json';
    const category = searchParams.get('category');

    const query = category ? { category } : {};
    const entries = await Entry.find(query).sort({ createdAt: -1 }).lean();

    if (format === 'csv') {
      const headers = ['Title', 'Category', 'Rating', 'Description', 'Tags', 'Location', 'Favorite', 'Created'];
      const rows = entries.map(e => [
        `"${(e.title || '').replace(/"/g, '""')}"`,
        e.category,
        e.rating,
        `"${(e.description || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
        `"${(e.tags || []).join(', ')}"`,
        `"${e.location?.name || ''}"`,
        e.isFavorite ? 'Yes' : 'No',
        new Date(e.createdAt).toISOString().split('T')[0],
      ]);

      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="astral-codex-export-${Date.now()}.csv"`,
        },
      });
    }

    // Default: JSON
    return new NextResponse(JSON.stringify(entries, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="astral-codex-export-${Date.now()}.json"`,
      },
    });
  } catch (error) {
    console.error('GET /api/export error:', error);
    return NextResponse.json({ error: 'Failed to export data' }, { status: 500 });
  }
}
