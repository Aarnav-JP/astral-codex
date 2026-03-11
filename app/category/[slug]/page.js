'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import EntryCard from '@/components/ui/EntryCard';
import { getCategoryBySlug } from '@/lib/constants';

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug;
  const category = getCategoryBySlug(slug);

  const [entries, setEntries] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [filterTag, setFilterTag] = useState('');
  const [filterFav, setFilterFav] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      category: slug,
      sort,
      order,
      page: page.toString(),
      limit: '12',
    });
    if (filterTag) params.set('tag', filterTag);
    if (filterFav) params.set('favorite', 'true');

    fetch(`/api/entries?${params}`)
      .then(res => res.json())
      .then(data => {
        setEntries(data.entries || []);
        setPagination(data.pagination);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug, sort, order, filterTag, filterFav, page]);

  if (!category) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">❓</div>
        <div className="empty-state-title">Category not found</div>
        <Link href="/" className="btn btn-primary">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <span className="breadcrumb-item"><Link href="/">Dashboard</Link></span>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-item">{category.name}</span>
      </div>

      {/* Header */}
      <div className="page-header">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">
              <span style={{ marginRight: '12px' }}>{category.icon}</span>
              {category.name}
            </h1>
            <p className="page-subtitle">{category.description}</p>
          </div>
          <Link href={`/entry/new?category=${slug}`} className="btn btn-primary">
            + Add Entry
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <select
          className="form-select"
          value={`${sort}-${order}`}
          onChange={(e) => {
            const [s, o] = e.target.value.split('-');
            setSort(s);
            setOrder(o);
            setPage(1);
          }}
        >
          <option value="createdAt-desc">Newest First</option>
          <option value="createdAt-asc">Oldest First</option>
          <option value="rating-desc">Highest Rated</option>
          <option value="rating-asc">Lowest Rated</option>
          <option value="title-asc">A → Z</option>
          <option value="title-desc">Z → A</option>
        </select>
        <button
          className={`btn btn-sm ${filterFav ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => { setFilterFav(!filterFav); setPage(1); }}
        >
          {filterFav ? '⭐ Favorites' : '☆ Favorites'}
        </button>
      </div>

      {/* Entries */}
      {loading ? (
        <div className="loading-page">
          <div className="loading-spinner" />
        </div>
      ) : entries.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">{category.icon}</div>
          <div className="empty-state-title">No entries yet</div>
          <div className="empty-state-desc">Start building your {category.name.toLowerCase()} collection</div>
          <Link href={`/entry/new?category=${slug}`} className="btn btn-primary">
            + Add First Entry
          </Link>
        </div>
      ) : (
        <>
          <div className="entries-grid">
            {entries.map(entry => (
              <EntryCard key={entry._id} entry={entry} />
            ))}
          </div>

          {/* Pagination */}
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

      {/* FAB */}
      <Link href={`/entry/new?category=${slug}`} className="fab">+</Link>
    </div>
  );
}
