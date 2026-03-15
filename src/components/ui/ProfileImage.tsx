import type { ImgHTMLAttributes } from 'react';

import { cn } from '@/utils/cn';

type ProfileImageSize = 'sm' | 'md' | 'lg' | 'xl';

const sizeStyles: Record<ProfileImageSize, string> = {
  sm: 'h-11 w-11',
  md: 'h-14 w-14',
  lg: 'h-20 w-20',
  xl: 'h-40 w-full max-w-[280px]',
};

interface ProfileImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  size?: ProfileImageSize;
  rounded?: 'default' | 'full';
}

export function ProfileImage({
  src,
  alt,
  size = 'md',
  rounded = 'default',
  className,
  ...props
}: ProfileImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      className={cn(
        'shrink-0 border border-border/70 bg-surfaceAlt object-cover shadow-panel',
        sizeStyles[size],
        rounded === 'full' ? 'rounded-full' : 'rounded-2xl',
        className,
      )}
      {...props}
    />
  );
}
