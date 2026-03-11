'use client';

import Link from 'next/link';
import StarRating from './StarRating';
import { CATEGORIES } from '@/lib/constants';

export default function EntryCard({ entry }) {
  const category = CATEGORIES.find(c => c.slug === entry.category);
  const hasImage = entry.images && entry.images.length > 0;

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Link href={`/entry/${entry._id}`} className="entry-card">
      {hasImage ? (
        <img
          src={entry.images[0].url}
          alt={entry.title}
          className="entry-card-image"
        />
      ) : (
        <div className="entry-card-image-placeholder">
          {category?.icon || '📝'}
        </div>
      )}
      <div className="entry-card-body">
        <div className="entry-card-category">{category?.name || entry.category}</div>
        <div className="entry-card-title">{entry.title}</div>
        {entry.description && (
          <div className="entry-card-desc">{entry.description}</div>
        )}
        <div className="entry-card-footer">
          <StarRating rating={entry.rating} readonly size="md" />
          <span className="entry-card-date">{formatDate(entry.createdAt)}</span>
        </div>
        {entry.tags && entry.tags.length > 0 && (
          <div className="tags-container" style={{ marginTop: '8px' }}>
            {entry.tags.slice(0, 3).map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
            {entry.tags.length > 3 && (
              <span className="tag" style={{ opacity: 0.5 }}>+{entry.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
