'use client';

import React, { useState } from 'react';

interface CreatorAvatarProps {
  src?: string;
  name: string;
  size?: number;
  rounded?: 'full' | 'xl' | '2xl' | '3xl';
  className?: string;
}

const ROUNDED_CLASS: Record<NonNullable<CreatorAvatarProps['rounded']>, string> = {
  full: 'rounded-full',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-3xl',
};

export const CreatorAvatar: React.FC<CreatorAvatarProps> = ({
  src,
  name,
  size = 56,
  rounded = '2xl',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const initials = name ? name.substring(0, 2).toUpperCase() : 'CR';
  const showImage = Boolean(src) && !failed;

  return (
    <div
      className={`relative overflow-hidden shrink-0 bg-gradient-to-tr from-[var(--purple)] to-[var(--brand)] flex items-center justify-center text-white shadow-md ${ROUNDED_CLASS[rounded]} ${className}`}
      style={{ width: size, height: size }}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <span className="font-heading font-black" style={{ fontSize: size * 0.32 }}>
          {initials}
        </span>
      )}
    </div>
  );
};
