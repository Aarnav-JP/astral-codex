import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Entry from '@/models/Entry';
import { invalidateCache } from '@/lib/redis';
import { deleteImage } from '@/lib/cloudinary';

// GET /api/entries/:id
export async function GET(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const entry = await Entry.findById(id).lean();

    if (!entry) {
      return NextResponse.json({ error: 'Entry not found' }, { status: 404 });
    }

    return NextResponse.json(entry);
  } catch (error) {
    console.error('GET /api/entries/[id] error:', error);
    return NextResponse.json({ error: 'Failed to fetch entry' }, { status: 500 });
  }
}

// PUT /api/entries/:id
export async function PUT(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    const entry = await Entry.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    }).lean();

    if (!entry) {
      return NextResponse.json({ error: 'Entry not found' }, { status: 404 });
    }

    // Invalidate caches
    await invalidateCache('categories:');
    await invalidateCache('dashboard:');
    await invalidateCache(`entries:${entry.category}`);

    return NextResponse.json(entry);
  } catch (error) {
    console.error('PUT /api/entries/[id] error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return NextResponse.json({ error: messages.join(', ') }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to update entry' }, { status: 500 });
  }
}

// DELETE /api/entries/:id
export async function DELETE(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const entry = await Entry.findById(id);

    if (!entry) {
      return NextResponse.json({ error: 'Entry not found' }, { status: 404 });
    }

    // Delete images from Cloudinary
    if (entry.images && entry.images.length > 0) {
      await Promise.all(entry.images.map(img => deleteImage(img.publicId)));
    }

    await Entry.findByIdAndDelete(id);

    // Invalidate caches
    await invalidateCache('categories:');
    await invalidateCache('dashboard:');
    await invalidateCache(`entries:${entry.category}`);

    return NextResponse.json({ message: 'Entry deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/entries/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete entry' }, { status: 500 });
  }
}
