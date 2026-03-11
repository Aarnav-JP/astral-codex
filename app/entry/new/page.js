'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import EntryForm from '@/components/forms/EntryForm';

function NewEntryContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  return (
    <div style={{ maxWidth: '800px' }}>
      <div className="breadcrumb">
        <span className="breadcrumb-item"><Link href="/">Dashboard</Link></span>
        <span className="breadcrumb-sep">/</span>
        <span className="breadcrumb-item">New Entry</span>
      </div>

      <div className="page-header">
        <h1 className="page-title">✦ New Entry</h1>
        <p className="page-subtitle">Add something new to your collection</p>
      </div>

      <div className="card-flat">
        <EntryForm initialCategory={initialCategory} />
      </div>
    </div>
  );
}

export default function NewEntryPage() {
  return (
    <Suspense fallback={<div className="loading-page"><div className="loading-spinner" /></div>}>
      <NewEntryContent />
    </Suspense>
  );
}
