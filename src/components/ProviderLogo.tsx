import React from 'react';
import { cn } from '../lib/utils';
import { ShoppingBag, CreditCard, Wallet, Zap, Smartphone, Globe } from 'lucide-react';

interface ProviderLogoProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ProviderLogo: React.FC<ProviderLogoProps> = ({ name, size = 'md', className }) => {
  const config: Record<string, { color: string, icon: any, initials: string }> = {
    'Shopee PayLater': { color: 'bg-[#EE4D2D]', icon: ShoppingBag, initials: 'S' },
    'Kredivo': { color: 'bg-[#FF7A00]', icon: CreditCard, initials: 'K' },
    'Akulaku': { color: 'bg-[#E30613]', icon: Wallet, initials: 'A' },
    'Atome': { color: 'bg-[#FFD400]', icon: Zap, initials: 'At' },
    'Grab PayLater': { color: 'bg-[#00B14F]', icon: Smartphone, initials: 'G' },
    'GoPayLater': { color: 'bg-[#00AED6]', icon: Globe, initials: 'Go' },
  };

  const provider = config[name] || { color: 'bg-slate-400', icon: CreditCard, initials: '?' };
  const Icon = provider.icon;

  const sizeClasses = {
    sm: 'w-8 h-8 text-[10px]',
    md: 'w-10 h-10 text-xs',
    lg: 'w-12 h-12 text-sm',
  };

  const iconSizes = {
    sm: 14,
    md: 18,
    lg: 22,
  };

  return (
    <div className={cn(
      "rounded-full flex items-center justify-center text-white font-bold shadow-sm shrink-0",
      provider.color,
      sizeClasses[size],
      className
    )}>
      <Icon size={iconSizes[size]} strokeWidth={2.5} />
    </div>
  );
};
