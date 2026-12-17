import React from 'react';

interface ZevoraLogoProps {
  size?: 'sm' | 'md' | 'lg';
  collapsed?: boolean;
  className?: string;
}

export const ZevoraLogo: React.FC<ZevoraLogoProps> = ({
  size = 'md',
  collapsed = false,
  className = '',
}) => {
  if (collapsed) {
    return (
      <div
        className={`flex items-center justify-center w-10 h-10 rounded-lg bg-[#FAF9F5] border border-[#E5E2DA] overflow-hidden shrink-0 ${className}`}
        title="ZEVORA"
      >
        <span className="font-serif text-xl font-bold text-[#1C1F1D] tracking-tight">
          Z
        </span>
      </div>
    );
  }

  const widthClass =
    size === 'lg' ? 'w-56' : size === 'sm' ? 'w-32' : 'w-40';

  return (
    <div
      className={`${widthClass} aspect-[3.1/1] overflow-hidden flex items-center justify-center shrink-0 select-none ${className}`}
    >
      <img
        src="/assets/aistudio/98525_93bee1cd.png"
        alt="ZEVORA"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center mix-blend-multiply"
      />
    </div>
  );
};
