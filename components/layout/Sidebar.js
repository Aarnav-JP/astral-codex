'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CATEGORIES } from '@/lib/constants';

export default function Sidebar() {
  const pathname = usePathname();
  const [categories, setCategories] = useState(
    CATEGORIES.map(c => ({ ...c, entryCount: 0 }))
  );

  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setCategories(data);
      })
      .catch(() => {});
  }, [pathname]);

  const mainNav = [
    { href: '/', label: 'Dashboard', icon: '◈' },
    { href: '/timeline', label: 'Timeline', icon: '◉' },
    { href: '/search', label: 'Search', icon: '⌕' },
    { href: '/map', label: 'Map View', icon: '⊕' },
    { href: '/insights', label: 'Insights', icon: '⬡' },
  ];

  return (
    <aside className="sidebar">
      <Link href="/" className="sidebar-logo">
        <div className="sidebar-logo-icon">✦</div>
        <span className="sidebar-logo-text">AstralCodex</span>
      </Link>

      <div className="sidebar-section-title">Navigation</div>
      <ul className="sidebar-nav">
        {mainNav.map(item => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`sidebar-nav-item ${pathname === item.href ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="sidebar-section-title">Collections</div>
      <ul className="sidebar-nav">
        {categories.map(cat => (
          <li key={cat.slug}>
            <Link
              href={`/category/${cat.slug}`}
              className={`sidebar-nav-item ${pathname === `/category/${cat.slug}` ? 'active' : ''}`}
            >
              <span className="nav-icon">{cat.icon}</span>
              {cat.name}
              {cat.entryCount > 0 && (
                <span className="nav-count">{cat.entryCount}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>

      <div style={{ flex: 1 }} />

      <ul className="sidebar-nav">
        <li>
          <Link
            href="/entry/new"
            className="sidebar-nav-item"
            style={{ color: 'var(--neon-cyan)' }}
          >
            <span className="nav-icon">+</span>
            Add Entry
          </Link>
        </li>
      </ul>
    </aside>
  );
}
