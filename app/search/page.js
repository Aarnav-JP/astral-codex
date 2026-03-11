'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import EntryCard from '@/components/ui/EntryCard';
import { CATEGORIES } from '@/lib/constants';

function SearchContent() {
  const searchParams = useSearchParams();
  const initialTag = searchParams.get('tag') || '';

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [tag, setTag] = useState(initialTag);
  const [sort, setSort] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [entries, setEntries] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [searched, setSearched] = useState(!!initialTag);

  useEffect(() => {
    if (initialTag) {
      performSearch();
    }
  }, []);

  const performSearch = async () => {
    setLoading(true);
    setSearched(true);

    const params = new URLSearchParams({
      sort,
      order,
      page: page.toString(),
      limit: '12',
    });
    if (query) params.set('search', query);
    if (category) params.set('category', category);
    if (tag) params.set('tag', tag);

    try {
      const res = await fetch(`/api/entries?${params}`);
      const data = await res.json();
      setEntries(data.entries || []);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    performSearch();
  };

  useEffect(() => {
    if (searched) performSearch();
  }, [page]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">⌕ Search</h1>
        <p className="page-subtitle">Find anything across your collections</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="filter-bar">
          <div className="search-input-wrapper">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              className="form-input"
              placeholder="Search entries..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(cat => (
              <option key={cat.slug} value={cat.slug}>{cat.icon} {cat.name}</option>
            ))}
          </select>
          <input
            type="text"
            className="form-input"
            placeholder="Filter by tag..."
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            style={{ minWidth: '140px' }}
          />
          <select
            className="form-select"
            value={`${sort}-${order}`}
            onChange={(e) => {
              const [s, o] = e.target.value.split('-');
              setSort(s);
              setOrder(o);
            }}
          >
            <option value="createdAt-desc">Newest</option>
            <option value="createdAt-asc">Oldest</option>
            <option value="rating-desc">Top Rated</option>
            <option value="title-asc">A → Z</option>
          </select>
          <button type="submit" className="btn btn-primary">Search</button>
        </div>
      </form>

      {loading ? (
        <div className="loading-page">
          <div className="loading-spinner" />
        </div>
      ) : !searched ? (
        <div className="empty-state">
          <div className="empty-state-icon">⌕</div>
          <div className="empty-state-title">Search your collections</div>
          <div className="empty-state-desc">Enter a search term, select a category, or filter by tag</div>
        </div>
      ) : entries.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <div className="empty-state-title">No results found</div>
          <div className="empty-state-desc">Try different search terms or filters</div>
        </div>
      ) : (
        <>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>
            Found {pagination?.total || entries.length} result{pagination?.total !== 1 ? 's' : ''}
          </p>
          <div className="entries-grid">
            {entries.map(entry => (
              <EntryCard key={entry._id} entry={entry} />
            ))}
          </div>

          {pagination && pagination.pages > 1 && (
            <div className="pagination">
              <button
                className="pagination-btn"
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
              >
                ← Prev
              </button>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`pagination-btn ${p === page ? 'active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                className="pagination-btn"
                disabled={page >= pagination.pages}
                onClick={() => setPage(p => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="loading-page"><div className="loading-spinner" /></div>}>
      <SearchContent />
    </Suspense>
  );
}
