import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export function Logo({ to = '/', size = 'md' }: { to?: string; size?: 'sm' | 'md' | 'lg' }) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div
        className={`${iconSize} rounded-xl bg-gradient-to-br from-lime-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-lime-500/20 group-hover:scale-105 transition-transform`}
      >
        <GraduationCap className="h-5 w-5 text-slate-950 stroke-[2.5]" />
      </div>
      <span className={`${textSize} font-extrabold tracking-tight text-white`}>
        Learn<span className="text-lime-400">Hub</span>
      </span>
    </Link>
  );
}
