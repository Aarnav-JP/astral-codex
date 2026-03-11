'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import EntryForm from '@/components/forms/EntryForm';

export default function EditEntryPage() {
  const params = useParams();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/entries/${params.id}`)
      .then(res => res.json())
      .then(data => {
        setEntry(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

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

  return (
    <div style={{ maxWidth: '800px' }}>
      <div className="breadcrumb">
        <span className="breadcrumb-item"><Link href="/">Dashboard</Link></span>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-item">
          <Link href={`/entry/${entry._id}`}>{entry.title}</Link>
        </span>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-item">Edit</span>
      </div>

      <div className="page-header">
        <h1 className="page-title">✏️ Edit Entry</h1>
        <p className="page-subtitle">Update your entry details</p>
      </div>

      <div className="card-flat">
        <EntryForm entry={entry} />
      </div>
    </div>
  );
}
