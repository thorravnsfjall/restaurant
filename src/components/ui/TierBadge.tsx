interface TierBadgeProps {
  tier: string;
  size?: 'sm' | 'md' | 'lg';
}

const tierConfig: Record<string, { color: string; bg: string; border: string }> = {
  'House Circle': {
    color: 'text-amber',
    bg: 'bg-amber/10',
    border: 'border-amber/30',
  },
  'Silver Circle': {
    color: 'text-gray-300',
    bg: 'bg-gray-300/10',
    border: 'border-gray-300/30',
  },
  'Gold Circle': {
    color: 'text-gold',
    bg: 'bg-gold/10',
    border: 'border-gold/30',
  },
  'Black Card': {
    color: 'text-ivory',
    bg: 'bg-charcoal',
    border: 'border-gold/50',
  },
};

export function TierBadge({ tier, size = 'md' }: TierBadgeProps) {
  const config = tierConfig[tier] || tierConfig['House Circle'];
  const sizes = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-3 py-1',
    lg: 'text-sm px-4 py-1.5',
  };

  return (
    <span className={`inline-flex items-center font-sans font-semibold tracking-widest uppercase border rounded-full ${config.color} ${config.bg} ${config.border} ${sizes[size]}`}>
      {tier}
    </span>
  );
}
