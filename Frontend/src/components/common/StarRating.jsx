import { Star } from 'lucide-react';

const StarRating = ({ value = 0, onChange, size = 'sm', showValue = false }) => {
  const sizeCls = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-5 w-5' : 'h-4 w-4';
  const interactive = typeof onChange === 'function';

  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange(star)}
            className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} focus:outline-none`}
            aria-label={interactive ? `Rate ${star} stars` : undefined}
          >
            <Star
              className={`${sizeCls} ${
                filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300 fill-transparent'
              }`}
            />
          </button>
        );
      })}
      {showValue && (
        <span className="ml-1 text-xs font-semibold text-slate-700">
          {Number(value) > 0 ? Number(value).toFixed(1) : 'New'}
        </span>
      )}
    </div>
  );
};

export default StarRating;
