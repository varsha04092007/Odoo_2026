import React from 'react';

const StatCard = ({ title, value, icon: Icon, color = 'indigo', subtitle, badge }) => {
  const colorMap = {
    indigo: 'from-indigo-500/20 to-purple-500/10 text-indigo-400 border-indigo-500/30',
    emerald: 'from-emerald-500/20 to-teal-500/10 text-emerald-400 border-emerald-500/30',
    amber: 'from-amber-500/20 to-orange-500/10 text-amber-400 border-amber-500/30',
    rose: 'from-rose-500/20 to-pink-500/10 text-rose-400 border-rose-500/30',
    sky: 'from-sky-500/20 to-blue-500/10 text-sky-400 border-sky-500/30',
    purple: 'from-purple-500/20 to-violet-500/10 text-purple-400 border-purple-500/30',
  };

  const selectedColor = colorMap[color] || colorMap.indigo;

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-5 shadow-xl relative overflow-hidden transition-all duration-300 hover:border-slate-600 hover:translate-y-[-2px]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">{value}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-1.5">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl bg-gradient-to-br ${selectedColor} border shadow-inner`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>

      {badge && (
        <div className="mt-4 pt-3 border-t border-slate-700/50 flex items-center justify-between text-xs text-slate-400">
          <span>{badge}</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
