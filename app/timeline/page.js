'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import StarRating from '@/components/ui/StarRating';
import { CATEGORIES } from '@/lib/constants';

export default function TimelinePage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [allTags, setAllTags] = useState([]);
  const scrollRef = useRef(null);
  const observerRef = useRef(null);
  const fadeObserverRef = useRef(null);

  const fetchTimeline = useCallback(async (page = 1, append = false) => {
    if (page > 1) setLoadingMore(true); else setLoading(true);

    const params = new URLSearchParams();
    if (categoryFilter) params.set('category', categoryFilter);
    if (tagFilter) params.set('tag', tagFilter);
    params.set('page', String(page));
    params.set('limit', '30');

    try {
      const res = await fetch(`/api/timeline?${params}`);
      const data = await res.json();

      if (data.groups) {
        if (append && page > 1) {
          setGroups(prev => {
            const merged = [...prev];
            data.groups.forEach(newGroup => {
              const existing = merged.find(g => g.key === newGroup.key);
              if (existing) {
                existing.entries.push(...newGroup.entries);
              } else {
                merged.push(newGroup);
              }
            });
            return merged;
          });
        } else {
          setGroups(data.groups);
        }
        setHasMore(data.hasMore);
        setCurrentPage(page);
      }
    } catch (e) {
      console.error('Failed to fetch timeline:', e);
    }

    setLoading(false);
    setLoadingMore(false);
  }, [categoryFilter, tagFilter]);

  // Fetch on mount and filter change
  useEffect(() => {
    setGroups([]);
    setCurrentPage(1);
    fetchTimeline(1);
  }, [fetchTimeline]);

  // Fetch tags for filter
  useEffect(() => {
    fetch('/api/tags')
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setAllTags(data); })
      .catch(() => {});
  }, []);

  // Fade-in/out IntersectionObserver for all timeline items
  useEffect(() => {
    if (!scrollRef.current) return;

    fadeObserverRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('tl-visible');
          } else {
            entry.target.classList.remove('tl-visible');
          }
        });
      },
      {
        root: scrollRef.current,
        threshold: [0, 0.15, 0.5],
        rootMargin: '-10% 0px -10% 0px', // fade zone at top & bottom edges
      }
    );

    const items = scrollRef.current.querySelectorAll('.tl-fade-item');
    items.forEach(item => fadeObserverRef.current.observe(item));

    return () => {
      if (fadeObserverRef.current) fadeObserverRef.current.disconnect();
    };
  }, [groups]);

  // Infinite scroll observer (for load-more)
  const lastEntryRef = useCallback((node) => {
    if (loadingMore) return;
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore) {
          fetchTimeline(currentPage + 1, true);
        }
      },
      { root: scrollRef.current }
    );
    if (node) observerRef.current.observe(node);
  }, [loadingMore, hasMore, currentPage, fetchTimeline]);

  const getCat = (slug) => CATEGORIES.find(c => c.slug === slug);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const totalEntries = groups.reduce((sum, g) => sum + g.entries.length, 0);

  if (loading) {
    return (
      <div className="loading-page">
        <div className="loading-spinner" />
        <p style={{ color: 'var(--text-muted)' }}>Weaving your timeline...</p>
      </div>
    );
  }

  return (
    <div className="timeline-viewport">
      {/* Header — fixed above the scrollable area */}
      <div className="timeline-header">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1 className="page-title" style={{
            background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-purple))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            Cosmic Timeline
          </h1>
          <p className="page-subtitle">
            Your life, unfolded — {totalEntries} {totalEntries === 1 ? 'moment' : 'moments'} across time
          </p>
        </div>

        {/* Filters */}
        <div className="timeline-filters">
          <select
            className="form-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat.slug} value={cat.slug}>{cat.icon} {cat.name}</option>
            ))}
          </select>

          <select
            className="form-select"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
          >
            <option value="">All Tags</option>
            {allTags.map(tag => (
              <option key={tag._id} value={tag.name}>{tag.name}</option>
            ))}
          </select>

          {(categoryFilter || tagFilter) && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => { setCategoryFilter(''); setTagFilter(''); }}
            >
              ✕ Clear
            </button>
          )}
        </div>
      </div>

      {/* Scrollable timeline area with fade masks */}
      {groups.length === 0 ? (
        <div className="empty-state" style={{ marginTop: '60px' }}>
          <div className="empty-state-icon">◉</div>
          <div className="empty-state-title">No moments yet</div>
          <div className="empty-state-desc">Start adding entries to see your timeline unfold</div>
          <Link href="/entry/new" className="btn btn-primary btn-lg">+ Add First Entry</Link>
        </div>
      ) : (
        <div className="timeline-scroll-wrapper">
          {/* Top and bottom fade masks */}
          <div className="timeline-fade-mask timeline-fade-top" />
          <div className="timeline-fade-mask timeline-fade-bottom" />

          <div className="timeline-scroll-area" ref={scrollRef}>
            <div className="timeline">
              <div className="timeline-spine" />

              {groups.map((group, gi) => (
                <div key={group.key} className="timeline-month">
                  {/* Month Divider */}
                  <div className="timeline-month-header tl-fade-item">
                    <div className="timeline-month-dot" />
                    <span className="timeline-month-label">{group.label}</span>
                    <span className="timeline-month-count">
                      {group.entries.length} {group.entries.length === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>

                  {/* Entry Nodes */}
                  {group.entries.map((entry, i) => {
                    const cat = getCat(entry.category);
                    const isLeft = (gi + i) % 2 === 0;
                    const isLast = gi === groups.length - 1 && i === group.entries.length - 1;

                    return (
                      <Link
                        href={`/entry/${entry._id}`}
                        key={entry._id}
                        className={`timeline-node tl-fade-item ${isLeft ? 'left' : 'right'}`}
                        ref={isLast ? lastEntryRef : null}
                      >
                        <div
                          className="timeline-node-dot"
                          style={{ borderColor: cat?.color || 'var(--neon-cyan)' }}
                        />
                        <div className="timeline-node-connector" />
                        <div className="timeline-node-card">
                          {entry.images && entry.images.length > 0 && (
                            <div className="timeline-node-image">
                              <img src={entry.images[0].url} alt={entry.title} />
                            </div>
                          )}
                          <div className="timeline-node-content">
                            <div className="timeline-node-meta">
                              <span
                                className="timeline-node-category"
                                style={{ color: cat?.color || 'var(--text-muted)' }}
                              >
                                {cat?.icon} {cat?.name}
                              </span>
                              <span className="timeline-node-date">
                                {formatDate(entry.eventDate)}
                              </span>
                            </div>
                            <div className="timeline-node-title">{entry.title}</div>
                            {entry.rating > 0 && (
                              <div className="timeline-node-rating">
                                <StarRating rating={entry.rating} readonly size="sm" />
                              </div>
                            )}
                            {entry.description && (
                              <div className="timeline-node-desc">
                                {entry.description.length > 100
                                  ? entry.description.substring(0, 100) + '...'
                                  : entry.description}
                              </div>
                            )}
                            {entry.tags && entry.tags.length > 0 && (
                              <div className="timeline-node-tags">
                                {entry.tags.slice(0, 3).map(tag => (
                                  <span key={tag} className="tag tag-sm">{tag}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ))}

              {loadingMore && (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <div className="loading-spinner" />
                  <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Loading more moments...</p>
                </div>
              )}

              {!hasMore && groups.length > 0 && (
                <div className="timeline-end tl-fade-item">
                  <div className="timeline-end-dot" />
                  <span className="timeline-end-label">✦ Beginning of your journey</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
