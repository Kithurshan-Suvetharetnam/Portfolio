import React from 'react';
import error404Illustration from '../../Error 404.svg';
import './NotFoundPage.css';

interface NotFoundPageProps {
  onReturnCover: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onReturnCover }) => {
  return (
    <main className="not-found-page medium-graphite-grid">
      <div className="not-found-card">
        <span className="not-found-code">Error 404 · Route Not Found</span>

        <div className="not-found-illustration-wrap">
          <img
            src={error404Illustration}
            alt="Animated 404 error illustration"
            className="not-found-illustration"
          />
        </div>

        <button
          type="button"
          className="not-found-btn"
          onClick={onReturnCover}
        >
          <svg
            className="not-found-btn__fill"
            viewBox="0 0 240 52"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              className="not-found-btn__path"
              d="M -10 10 L 36 42 L 76 8 L 118 44 L 160 8 L 204 42 L 246 10"
            />
          </svg>
          <span>← Back to cover</span>
        </button>
      </div>
    </main>
  );
};
