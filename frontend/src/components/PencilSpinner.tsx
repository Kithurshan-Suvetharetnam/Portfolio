import React from 'react';

interface PencilSpinnerProps {
  label?: string;
  size?: number;
}

/**
 * Hand-drawn rotating pencil scribble spinner shown while painted assets settle.
 */
export const PencilSpinner: React.FC<PencilSpinnerProps> = ({
  label = 'loading assets...',
  size = 38,
}) => {
  return (
    <div className="pencil-spinner" role="status" aria-live="polite">
      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        className="pencil-spinner__svg"
        aria-hidden="true"
      >
        <path
          className="pencil-spinner__track"
          d="M 22 5 C 33 5, 39 13, 38 23 C 37 33, 29 39, 20 38 C 10 37, 5 29, 6 19 C 7 11, 14 7, 21 8"
        />
        <path
          className="pencil-spinner__stroke"
          d="M 22 7 C 32 7, 37 15, 36 24 C 35 31, 29 36, 22 36"
        />
      </svg>
      <span className="pencil-spinner__label">{label}</span>
    </div>
  );
};
