import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const role = localStorage.getItem('role');
  const userName = localStorage.getItem('userName') || '';
  const userDept = localStorage.getItem('userDept') || '';
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/projects', label: 'Projects' },
    { to: '/tasks', label: 'Tasks' },
    { to: '/reports', label: 'Reports' },
  ];

  const handleLogout = () => {
    ['role', 'userName', 'userDept', 'userKey'].forEach(k => localStorage.removeItem(k));
    navigate('/');
  };

  const badgeLabel = () => {
    if (!userName) return role || '';
    if (role === 'MD') return `${userName} · MD`;
    if (role === 'DeptHead') return `${userName} · ${userDept}`;
    if (role === 'SiteEngineer') return `${userName} · Site Engr`;
    return userName;
  };

  const badgeColor = role === 'SiteEngineer'
    ? 'bg-green-700 text-white'
    : role === 'DeptHead'
    ? 'bg-jcb-navy text-white'
    : 'bg-jcb-black text-jcb-yellow';

  return (
    <nav className="bg-jcb-yellow border-b-4 border-jcb-black sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">🏗️</span>
            <span className="text-jcb-black font-black text-xl tracking-tight">Constructive</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'bg-jcb-black text-jcb-yellow'
                    : 'text-jcb-black hover:bg-black/10 hover:text-jcb-black'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {role && (
              <span className={`badge ${badgeColor} font-bold rounded-full px-3 py-1 text-xs max-w-[200px] truncate`}>
                {badgeLabel()}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="bg-jcb-black hover:bg-gray-900 text-jcb-yellow font-bold px-4 py-2 rounded-lg text-sm transition-colors"
            >
              Logout
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg text-jcb-black hover:bg-black/10"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-jcb-yellow border-t-2 border-black/20 px-4 pb-4 space-y-1">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={`block px-4 py-2 rounded-lg text-sm font-medium ${
                location.pathname === link.to
                  ? 'bg-jcb-black text-jcb-yellow'
                  : 'text-jcb-black hover:bg-black/10'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {role && (
            <div className="pt-2 border-t border-black/20">
              <span className={`badge ${badgeColor} font-bold rounded-full px-3 py-1 text-xs`}>
                {badgeLabel()}
              </span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="bg-jcb-black hover:bg-gray-900 text-jcb-yellow font-bold px-4 py-2 rounded-lg text-sm transition-colors w-full mt-2"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
