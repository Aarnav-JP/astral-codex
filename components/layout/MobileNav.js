'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function MobileNav() {
  const pathname = usePathname();

  const items = [
    { href: '/', label: 'Home', icon: '◈' },
    { href: '/timeline', label: 'Timeline', icon: '◉' },
    { href: '/entry/new', label: 'Add', icon: '+' },
    { href: '/search', label: 'Search', icon: '⌕' },
    { href: '/map', label: 'Map', icon: '⊕' },
    { href: '/insights', label: 'Insights', icon: '⬡' },
  ];

  return (
    <nav className="mobile-nav">
      <ul className="mobile-nav-items">
        {items.map(item => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`mobile-nav-item ${pathname === item.href ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
