import React from 'react';

interface GoldButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'solid' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const GoldButton: React.FC<GoldButtonProps> = ({
  variant = 'solid',
  size = 'md',
  className = '',
  children,
  ...rest
}) => {
  const sizeClass =
    size === 'sm'
      ? 'px-3.5 py-1.5 text-xs'
      : size === 'lg'
        ? 'px-6 py-2.5 text-sm'
        : 'px-4 py-2 text-xs sm:text-sm';

  const styleClass =
    variant === 'solid'
      ? 'gold-pill-btn font-medium'
      : variant === 'outline'
        ? 'gold-outline-btn font-medium'
        : 'border border-transparent text-[var(--text-cream)] hover:bg-[#C49A55]/12 hover:text-[#D8B779]';

  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-full cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${sizeClass} ${styleClass} ${className}`}
    >
      {children}
    </button>
  );
};
