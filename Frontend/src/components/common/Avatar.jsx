import { useState } from 'react';
import { getImageUrl, getInitials } from '../../utils/formatters';

const SIZE_CLASSES = {
  xs: 'h-7 w-7 text-xs',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
  '2xl': 'h-24 w-24 text-2xl',
};

const Avatar = ({ src, name = '', size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const resolved = getImageUrl(src);

  if (resolved && !imgError) {
    return (
      <img
        src={resolved}
        alt={name || 'Student avatar'}
        onError={() => setImgError(true)}
        className={`rounded-full object-cover ring-2 ring-white shadow-sm shrink-0 ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      />
    );
  }

  return (
    <div
      className={`rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-white font-semibold flex items-center justify-center ring-2 ring-white shadow-sm shrink-0 ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};

export default Avatar;
