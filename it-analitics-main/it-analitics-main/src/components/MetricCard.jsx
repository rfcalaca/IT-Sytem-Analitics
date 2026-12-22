import React from 'react';

export default function MetricCard({ title, value, subtitle, icon: Icon, trend, color = 'indigo', glow = false }) {
  const colorMap = {
    indigo: {
      border: 'border-indigo-500/30',
      text: 'text-indigo-400',
      bgIcon: 'bg-indigo-500/10 text-indigo-400',
      glowClass: 'glow-indigo'
    },
    emerald: {
      border: 'border-emerald-500/30',
      text: 'text-emerald-400',
      bgIcon: 'bg-emerald-500/10 text-emerald-400',
      glowClass: 'glow-emerald'
    },
    cyan: {
      border: 'border-cyan-500/30',
      text: 'text-cyan-400',
      bgIcon: 'bg-cyan-500/10 text-cyan-400',
      glowClass: ''
    },
    amber: {
      border: 'border-amber-500/30',
      text: 'text-amber-400',
      bgIcon: 'bg-amber-500/10 text-amber-400',
      glowClass: 'glow-amber'
    },
    rose: {
      border: 'border-rose-500/30',
      text: 'text-rose-400',
      bgIcon: 'bg-rose-500/10 text-rose-400',
      glowClass: ''
    }
  };

  const activeColor = colorMap[color] || colorMap.indigo;

  return (
    <div className={`glass-panel p-5 rounded-2xl border ${activeColor.border} relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-slate-600 ${glow ? activeColor.glowClass : ''}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        {Icon && (
          <div className={`p-2.5 rounded-xl ${activeColor.bgIcon}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="flex items-baseline space-x-2">
        <span className="text-3xl font-extrabold tracking-tight text-white">
          {value}
        </span>
        {trend && (
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${trend.isPositive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
            {trend.isPositive ? '↑' : '↓'} {trend.text}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-2 text-xs text-slate-400 flex items-center gap-1">
          {subtitle}
        </p>
      )}
    </div>
  );
}
