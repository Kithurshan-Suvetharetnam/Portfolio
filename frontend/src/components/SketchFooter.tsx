import React from 'react';
import { STUDIO_PROFILE } from '../data/profile';
import './SketchFooter.css';

interface SketchFooterProps {
  name?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  email?: string;
}

export const SketchFooter: React.FC<SketchFooterProps> = ({
  name,
  githubUrl = STUDIO_PROFILE.githubUrl,
  linkedinUrl = STUDIO_PROFILE.linkedinUrl,
  email = STUDIO_PROFILE.email,
}) => {
  const displayName = name?.trim() || STUDIO_PROFILE.name;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="sketch-footer" aria-label="Footer">
      <div className="sketch-footer__bottom">
        <span>
          © {currentYear}{displayName ? ` ${displayName}` : ''} · Batticaloa, Sri Lanka
        </span>
        <div className="sketch-footer__links">
          {githubUrl && (
            <a href={githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          )}
          {linkedinUrl && (
            <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          )}
          {email && <a href={`mailto:${email}`}>Email</a>}
        </div>
      </div>
    </footer>
  );
};
