'use client';

export default function StarRating({ rating = 0, onChange, readonly = false, size = 'md' }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className={`star-rating ${readonly ? 'readonly' : ''} ${size === 'lg' ? 'star-rating-lg' : ''}`}>
      {stars.map(star => (
        <span
          key={star}
          className={`star ${star <= rating ? 'filled' : ''}`}
          onClick={() => !readonly && onChange && onChange(star === rating ? 0 : star)}
          role={readonly ? 'presentation' : 'button'}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
        >
          ★
        </span>
      ))}
    </div>
  );
}
