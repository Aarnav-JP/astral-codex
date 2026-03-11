'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import StarRating from '@/components/ui/StarRating';
import { useToast } from '@/components/ui/Toast';
import { getCategoryBySlug } from '@/lib/constants';

export default function EntryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const showToast = useToast();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetch(`/api/entries/${params.id}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => {
        setEntry(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [params.id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/entries/${params.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      showToast('Entry deleted', 'success');
      router.push(entry ? `/category/${entry.category}` : '/');
      router.refresh();
    } catch (err) {
      showToast('Failed to delete entry', 'error');
      setDeleting(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      const res = await fetch(`/api/entries/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFavorite: !entry.isFavorite }),
      });
      if (res.ok) {
        const updated = await res.json();
        setEntry(updated);
        showToast(updated.isFavorite ? 'Added to favorites' : 'Removed from favorites', 'success');
      }
    } catch (err) {
      showToast('Failed to update', 'error');
    }
  };

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loading-spinner" />
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">❓</div>
        <div className="empty-state-title">Entry not found</div>
        <Link href="/" className="btn btn-primary">Back to Dashboard</Link>
      </div>
    );
  }

  const category = getCategoryBySlug(entry.category);
  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  return (
    <div className="entry-detail">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <span className="breadcrumb-item"><Link href="/">Dashboard</Link></span>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-item">
          <Link href={`/category/${entry.category}`}>{category?.name || entry.category}</Link>
        </span>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-item">{entry.title}</span>
      </div>

      {/* Header */}
      <div className="entry-detail-header">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
          <div>
            <h1 className="entry-detail-title">{entry.title}</h1>
            <div className="entry-detail-meta">
              <span>{category?.icon} {category?.name}</span>
              <StarRating rating={entry.rating} readonly size="md" />
              <span>{formatDate(entry.createdAt)}</span>
              {entry.location?.name && <span>📍 {entry.location.name}</span>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <button className={`favorite-btn ${entry.isFavorite ? 'active' : ''}`} onClick={toggleFavorite}>
              {entry.isFavorite ? '❤️' : '🤍'}
            </button>
            <Link href={`/entry/${entry._id}/edit`} className="btn btn-secondary btn-sm">✏️ Edit</Link>
            <button className="btn btn-danger btn-sm" onClick={() => setShowDeleteModal(true)}>🗑️</button>
          </div>
        </div>
      </div>

      {/* Images */}
      {entry.images && entry.images.length > 0 && (
        <div className="entry-detail-images">
          {entry.images.map((img, i) => (
            <img key={img.publicId || i} src={img.url} alt={`${entry.title} image ${i + 1}`} />
          ))}
        </div>
      )}

      {/* Description */}
      {entry.description && (
        <div className="card-flat" style={{ marginBottom: '24px' }}>
          <div className="section-title">💭 Thoughts</div>
          <div className="entry-detail-description">{entry.description}</div>
        </div>
      )}

      {/* Metadata */}
      {entry.metadata && Object.keys(entry.metadata).length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <div className="section-title">📋 Details</div>
          <div className="entry-detail-metadata">
            {Object.entries(entry.metadata).filter(([_, v]) => v).map(([key, value]) => {
              const field = category?.metadataFields?.find(f => f.key === key);
              return (
                <div key={key} className="metadata-item">
                  <div className="metadata-item-label">{field?.label || key}</div>
                  <div className="metadata-item-value">{value}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tags */}
      {entry.tags && entry.tags.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <div className="section-title">🏷️ Tags</div>
          <div className="tags-container">
            {entry.tags.map(tag => (
              <Link key={tag} href={`/search?tag=${tag}`} className="tag">{tag}</Link>
            ))}
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">Delete Entry</div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Are you sure you want to delete &quot;{entry.title}&quot;? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
