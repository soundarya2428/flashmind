import React from 'react';

interface SanctuaryCardProps {
  children: React.ReactNode;
  variant?: 'default' | 'burgundy' | 'brown';
  className?: string;
  onClick?: () => void;
  cornerAccents?: boolean;
}

export const SanctuaryCard: React.FC<SanctuaryCardProps> = ({
  children,
  variant = 'default',
  className = '',
  onClick,
  cornerAccents = false,
}) => {
  const variantClass =
    variant === 'burgundy'
      ? 'sanctuary-card-burgundy'
      : variant === 'brown'
        ? 'sanctuary-card-brown'
        : 'sanctuary-card';

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-xl transition-colors duration-200 ${variantClass} ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 transition-transform' : ''
      } ${className}`}
    >
      {cornerAccents && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 border-t border-l border-[#C49A55]/45"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 border-t border-r border-[#C49A55]/45"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 border-b border-l border-[#C49A55]/45"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-1.5 bottom-1.5 h-2 w-2 border-r border-b border-[#C49A55]/45"
          />
        </>
      )}
      {children}
    </div>
  );
};
