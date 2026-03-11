'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import StarRating from '@/components/ui/StarRating';
import { CATEGORIES } from '@/lib/constants';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        // Validate response shape — if API returns error, use fallback
        if (data && data.categories && Array.isArray(data.categories)) {
          setStats(data);
        } else {
          // API failed (no DB), build a fallback stats object
          setStats({
            totalEntries: 0,
            favoriteCount: 0,
            avgRating: 0,
            categories: CATEGORIES.map(c => ({ ...c, entryCount: 0 })),
            recentEntries: [],
            topTags: [],
          });
        }
        setLoading(false);
      })
      .catch(() => {
        setStats({
          totalEntries: 0,
          favoriteCount: 0,
          avgRating: 0,
          categories: CATEGORIES.map(c => ({ ...c, entryCount: 0 })),
          recentEntries: [],
          topTags: [],
        });
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loading-spinner" />
        <p style={{ color: 'var(--text-muted)' }}>Loading your codex...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">✦</div>
        <div className="empty-state-title">Welcome to AstralCodex</div>
        <div className="empty-state-desc">Start by adding your first entry</div>
        <Link href="/entry/new" className="btn btn-primary btn-lg">+ Add First Entry</Link>
      </div>
    );
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric',
    });
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title" style={{ 
          background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-purple))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          AstralCodex
        </h1>
        <p className="page-subtitle">Your personal collection of everything worth remembering</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-label">Total Entries</div>
          <div className="stat-card-value neon-cyan">{stats.totalEntries}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Favorites</div>
          <div className="stat-card-value neon-magenta">{stats.favoriteCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Avg Rating</div>
          <div className="stat-card-value neon-purple">{stats.avgRating}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-label">Categories</div>
          <div className="stat-card-value" style={{ color: 'var(--success)' }}>
            {stats.categories.filter(c => c.entryCount > 0).length}/{stats.categories.length}
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="section-title">📂 Collections</div>
      <div className="categories-grid">
        {stats.categories.map(cat => (
          <Link key={cat.slug} href={`/category/${cat.slug}`} className="category-card">
            <span className="category-card-icon">{cat.icon}</span>
            <div className="category-card-name">{cat.name}</div>
            <div className="category-card-count">
              {cat.entryCount} {cat.entryCount === 1 ? 'entry' : 'entries'}
            </div>
            <div className="category-card-desc">{cat.description}</div>
          </Link>
        ))}
      </div>

      {/* Recent Entries */}
      {stats.recentEntries && stats.recentEntries.length > 0 && (
        <>
          <div className="section-title" style={{ marginTop: '8px' }}>🕐 Recent Entries</div>
          <div className="recent-list">
            {stats.recentEntries.map(entry => {
              const cat = stats.categories.find(c => c.slug === entry.category);
              return (
                <Link key={entry._id} href={`/entry/${entry._id}`} className="recent-item">
                  <span className="recent-item-icon">{cat?.icon || '📝'}</span>
                  <div className="recent-item-info">
                    <div className="recent-item-title">{entry.title}</div>
                    <div className="recent-item-category">
                      {cat?.name || entry.category} · {formatDate(entry.createdAt)}
                    </div>
                  </div>
                  <div className="recent-item-rating">
                    <StarRating rating={entry.rating} readonly size="md" />
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}

      {/* Top Tags */}
      {stats.topTags && stats.topTags.length > 0 && (
        <div style={{ marginTop: '32px' }}>
          <div className="section-title">🏷️ Top Tags</div>
          <div className="tags-container">
            {stats.topTags.map(tag => (
              <Link
                key={tag._id}
                href={`/search?tag=${tag._id}`}
                className="tag"
                style={{ textDecoration: 'none' }}
              >
                {tag._id} ({tag.count})
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Export */}
      <div style={{ marginTop: '40px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <a href="/api/export?format=json" download className="btn btn-secondary btn-sm">
          📥 Export JSON
        </a>
        <a href="/api/export?format=csv" download className="btn btn-secondary btn-sm">
          📊 Export CSV
        </a>
      </div>

      {/* FAB */}
      <Link href="/entry/new" className="fab">+</Link>
    </div>
  );
}
