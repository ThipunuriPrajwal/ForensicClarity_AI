import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ImageUp, History, Info, ScanSearch } from 'lucide-react';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/enhance', label: 'Enhance image', icon: ImageUp },
  { to: '/history', label: 'History', icon: History },
  { to: '/about', label: 'About', icon: Info },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <ScanSearch size={24} />
        <div>
          <strong>ForensicClarity</strong>
          <span>Footage enhancement</span>
        </div>
      </div>
      <nav>
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </nav>
      <p className="sidebar-note">Enhanced images are processed outputs, not verified evidence.</p>
    </aside>
  );
}
