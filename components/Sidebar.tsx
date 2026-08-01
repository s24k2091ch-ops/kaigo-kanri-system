'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home, ClipboardList, CalendarDays, Hospital, FileText, Heart,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/',              label: 'ダッシュボード',   icon: Home },
  { href: '/moshiokuri',   label: '申し送り',         icon: ClipboardList },
  { href: '/calendar',     label: 'スケジュール',     icon: CalendarDays },
  { href: '/hospital',     label: '病院情報',         icon: Hospital },
  { href: '/conference',   label: 'カンファレンス',   icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Heart size={20} color="#fff" />
        </div>
        <h1>介護施設<br />管理システム</h1>
      </div>

      <nav className="sidebar-nav">
        <span className="nav-section-label">メニュー</span>
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`nav-link${pathname === href ? ' active' : ''}`}
          >
            <Icon className="nav-icon" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        © 2025 介護施設管理システム
      </div>
    </aside>
  );
}
