import mongoose from 'mongoose';

const EntrySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['restaurants', 'movies', 'songs', 'books', 'sports', 'places'],
    index: true,
  },
  description: {
    type: String,
    default: '',
    maxlength: [5000, 'Description cannot exceed 5000 characters'],
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0,
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
  }],
  images: [{
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    width: Number,
    height: Number,
  }],
  location: {
    name: { type: String, default: '' },
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  isFavorite: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Text index for search
EntrySchema.index({ title: 'text', description: 'text', tags: 'text' });
// Compound index for category + date queries
EntrySchema.index({ category: 1, createdAt: -1 });
// Index for favorites
EntrySchema.index({ isFavorite: 1, createdAt: -1 });

export default mongoose.models.Entry || mongoose.model('Entry', EntrySchema);
