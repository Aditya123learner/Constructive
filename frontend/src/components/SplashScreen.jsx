import React, { useEffect } from 'react';

const ROLE_CONFIG = {
  MD: { label: 'Managing Director', icon: '👔', color: '#FFD000', tagline: 'Full command. Full visibility.' },
  DeptHead: { label: 'Department Head', icon: '🧱', color: '#0F2444', tagline: 'Lead your team. Track every task.' },
  SiteEngineer: { label: 'Site Engineer', icon: '⛑️', color: '#16A34A', tagline: 'On the ground. In control.' },
};

export default function SplashScreen({ role, onDone }) {
  const config = ROLE_CONFIG[role] || ROLE_CONFIG.MD;

  useEffect(() => {
    const timer = setTimeout(onDone, 2200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-jcb-black overflow-hidden">

      {/* Background yellow diagonal stripes */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'repeating-linear-gradient(45deg, #FFD000 0px, #FFD000 2px, transparent 2px, transparent 40px)'
      }} />

      {/* 3D logo block */}
      <div className="splash-animate relative z-10 text-center">
        {/* Construction crane icon 3D box */}
        <div style={{ perspective: '600px', marginBottom: '24px' }}>
          <div style={{
            width: 96, height: 96,
            background: 'linear-gradient(135deg, #FFD000, #E6BB00)',
            borderRadius: 20,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 48,
            margin: '0 auto',
            boxShadow: '6px 6px 0px #C9A400, 12px 12px 24px rgba(0,0,0,0.4)',
            transform: 'rotateX(8deg) rotateY(-8deg)',
            transition: 'transform 0.3s ease',
          }}>
            🏗️
          </div>
        </div>

        {/* App name */}
        <h1 className="splash-text text-white font-black text-4xl tracking-tight mb-1">
          Constructive
        </h1>
        <p className="splash-text text-gray-400 text-sm mb-8" style={{ animationDelay: '0.3s' }}>
          Task & Execution Management
        </p>

        {/* Role pill */}
        <div className="splash-text flex items-center justify-center gap-2 mb-10" style={{ animationDelay: '0.5s' }}>
          <span className="text-2xl">{config.icon}</span>
          <span className="text-white font-bold text-lg">{config.label}</span>
        </div>

        {/* Loading bar */}
        <div className="w-64 h-1.5 bg-gray-700 rounded-full overflow-hidden mx-auto">
          <div className="h-full rounded-full splash-bar" style={{ background: config.color }} />
        </div>
        <p className="text-gray-500 text-xs mt-3">{config.tagline}</p>
      </div>
    </div>
  );
}
