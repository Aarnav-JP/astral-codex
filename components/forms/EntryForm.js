'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import StarRating from '@/components/ui/StarRating';
import TagSelector from '@/components/ui/TagSelector';
import ImageUpload from '@/components/ui/ImageUpload';
import { useToast } from '@/components/ui/Toast';
import { CATEGORIES, getCategoryBySlug } from '@/lib/constants';

export default function EntryForm({ entry = null, initialCategory = '' }) {
  const router = useRouter();
  const showToast = useToast();
  const isEditing = !!entry;

  const [form, setForm] = useState({
    title: entry?.title || '',
    category: entry?.category || initialCategory || '',
    description: entry?.description || '',
    rating: entry?.rating || 0,
    tags: entry?.tags || [],
    images: entry?.images || [],
    location: entry?.location || { name: '', lat: null, lng: null },
    metadata: entry?.metadata || {},
    isFavorite: entry?.isFavorite || false,
  });

  const [saving, setSaving] = useState(false);

  const selectedCategory = getCategoryBySlug(form.category);

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const updateMetadata = (key, value) => {
    setForm(prev => ({
      ...prev,
      metadata: { ...prev.metadata, [key]: value },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.category) return;

    setSaving(true);
    try {
      const url = isEditing ? `/api/entries/${entry._id}` : '/api/entries';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save');
      }

      const saved = await res.json();
      showToast(isEditing ? 'Entry updated!' : 'Entry created!', 'success');
      router.push(`/entry/${saved._id}`);
      router.refresh();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const showLocation = ['restaurants', 'places'].includes(form.category);

  return (
    <form onSubmit={handleSubmit}>
      {/* Category */}
      <div className="form-group">
        <label className="form-label">Category *</label>
        <select
          className="form-select"
          value={form.category}
          onChange={(e) => updateField('category', e.target.value)}
          required
          disabled={isEditing}
        >
          <option value="">Select a category...</option>
          {CATEGORIES.map(cat => (
            <option key={cat.slug} value={cat.slug}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Title */}
      <div className="form-group">
        <label className="form-label">Title *</label>
        <input
          type="text"
          className="form-input"
          placeholder="What are you recording?"
          value={form.title}
          onChange={(e) => updateField('title', e.target.value)}
          required
          maxLength={200}
        />
      </div>

      {/* Rating */}
      <div className="form-group">
        <label className="form-label">Rating</label>
        <StarRating
          rating={form.rating}
          onChange={(val) => updateField('rating', val)}
          size="lg"
        />
      </div>

      {/* Description */}
      <div className="form-group">
        <label className="form-label">Your Thoughts</label>
        <textarea
          className="form-textarea"
          placeholder="What did you think? How was the experience?"
          value={form.description}
          onChange={(e) => updateField('description', e.target.value)}
          maxLength={5000}
        />
      </div>

      {/* Category-specific metadata */}
      {selectedCategory && selectedCategory.metadataFields.length > 0 && (
        <div className="card-flat" style={{ padding: '20px', marginBottom: '20px' }}>
          <h4 style={{ marginBottom: '16px', color: 'var(--neon-cyan)', fontSize: '0.9rem' }}>
            {selectedCategory.icon} {selectedCategory.name} Details
          </h4>
          <div className="form-row">
            {selectedCategory.metadataFields.map(field => (
              <div className="form-group" key={field.key} style={{ marginBottom: '12px' }}>
                <label className="form-label">{field.label}</label>
                {field.type === 'select' ? (
                  <select
                    className="form-select"
                    value={form.metadata[field.key] || ''}
                    onChange={(e) => updateMetadata(field.key, e.target.value)}
                  >
                    <option value="">Select...</option>
                    {field.options.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                    className="form-input"
                    placeholder={field.placeholder || ''}
                    value={form.metadata[field.key] || ''}
                    onChange={(e) => updateMetadata(field.key, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Location */}
      {showLocation && (
        <div className="form-group">
          <label className="form-label">📍 Location</label>
          <div className="form-row">
            <input
              type="text"
              className="form-input"
              placeholder="Location name, e.g. Tokyo, Japan"
              value={form.location.name}
              onChange={(e) => updateField('location', { ...form.location, name: e.target.value })}
            />
            <input
              type="number"
              step="any"
              className="form-input"
              placeholder="Latitude"
              value={form.location.lat || ''}
              onChange={(e) => updateField('location', { ...form.location, lat: parseFloat(e.target.value) || null })}
            />
            <input
              type="number"
              step="any"
              className="form-input"
              placeholder="Longitude"
              value={form.location.lng || ''}
              onChange={(e) => updateField('location', { ...form.location, lng: parseFloat(e.target.value) || null })}
            />
          </div>
        </div>
      )}

      {/* Tags */}
      <div className="form-group">
        <label className="form-label">Tags</label>
        <TagSelector
          selectedTags={form.tags}
          onChange={(tags) => updateField('tags', tags)}
        />
      </div>

      {/* Images */}
      <div className="form-group">
        <label className="form-label">Images</label>
        <ImageUpload
          images={form.images}
          onChange={(images) => updateField('images', images)}
        />
      </div>

      {/* Favorite */}
      <div className="form-group">
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={form.isFavorite}
            onChange={(e) => updateField('isFavorite', e.target.checked)}
          />
          <span style={{ fontSize: '0.9rem' }}>⭐ Mark as Favorite</span>
        </label>
      </div>

      {/* Submit */}
      <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
        <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
          {saving ? (
            <><span className="loading-spinner" style={{ width: 18, height: 18 }} /> Saving...</>
          ) : (
            isEditing ? '✓ Update Entry' : '+ Create Entry'
          )}
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-lg"
          onClick={() => router.back()}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
