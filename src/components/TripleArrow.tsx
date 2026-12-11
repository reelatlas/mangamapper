// part: new — the three-chevron disclosure mark
import { ChevronRight, ChevronDown } from 'lucide-react';

export const TripleArrow = ({ collapsed, className = '' }: { collapsed: boolean; className?: string }) => {
  const Icon = collapsed ? ChevronRight : ChevronDown;
  return (
    <div className={`relative w-4 h-4 shrink-0 ${className}`}>
      <Icon className="absolute w-2.5 h-2.5 text-syntax-key" style={collapsed ? { left: 0, top: '50%', transform: 'translateY(-50%)' } : { top: 0, left: '50%', transform: 'translateX(-50%)' }} />
      <Icon className="absolute w-2.5 h-2.5 text-syntax-keyword" style={collapsed ? { left: 4, top: '50%', transform: 'translateY(-50%)' } : { top: 4, left: '50%', transform: 'translateX(-50%)' }} />
      <Icon className="absolute w-2.5 h-2.5 text-syntax-mark" style={collapsed ? { left: 8, top: '50%', transform: 'translateY(-50%)' } : { top: 8, left: '50%', transform: 'translateX(-50%)' }} />
    </div>
  );
};
