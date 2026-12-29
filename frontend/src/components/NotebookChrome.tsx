import React, { useState } from 'react';
import { STUDIO_PROFILE } from '../data/profile';
import type { SketchbookTheme } from '../hooks/useTheme';
import { SketchFrame } from './SketchFrame';
import './NotebookChrome.css';

export type SheetId = 'cover' | 'projects' | 'skills' | 'about' | 'contact';

const SHEET_META: { id: SheetId; label: string }[] = [
  { id: 'cover', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

interface NotebookChromeProps {
  theme: SketchbookTheme;
  activeSheet: SheetId;
  monogramLabel?: string;
  isNotFound?: boolean;
  onNavigateSheet?: (id: SheetId) => void;
  onToggleTheme: () => void;
}

export const NotebookChrome: React.FC<NotebookChromeProps> = ({
  theme,
  activeSheet,
  monogramLabel = STUDIO_PROFILE.monogramLabel,
  isNotFound = false,
  onNavigateSheet,
  onToggleTheme,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: SheetId
  ) => {
    setMenuOpen(false);
    if (isNotFound && onNavigateSheet) {
      e.preventDefault();
      onNavigateSheet(id);
    }
  };

  return (
    <header className="notebook-chrome" aria-label="Primary navigation">
      <div className="notebook-chrome__bar">
        <div className="notebook-chrome__group">
          <a
            href="#cover"
            className="notebook-chrome__stamp"
            onClick={(e) => handleLinkClick(e, 'cover')}
          >
            <SketchFrame
              className="notebook-chrome__stamp-frame"
              width={120}
              height={34}
              theme={theme}
              roughness={1.2}
              strokeWidth={1.1}
              padding={2}
              seed={7}
            />
            <span>{monogramLabel}</span>
          </a>
        </div>

        <nav className="notebook-chrome__group notebook-chrome__nav" aria-label="Portfolio sections">
          {SHEET_META.map((sheet) => (
            <a
              key={sheet.id}
              href={`#${sheet.id}`}
              className="notebook-chrome__nav-link"
              aria-current={!isNotFound && activeSheet === sheet.id ? 'location' : undefined}
              onClick={(e) => handleLinkClick(e, sheet.id)}
            >
              {sheet.label}
            </a>
          ))}
        </nav>

        <div className="notebook-chrome__group">
          <button
            type="button"
            className="eraser-toggle"
            data-theme={theme}
            onClick={onToggleTheme}
            aria-pressed={theme === 'night'}
            aria-label={
              theme === 'day'
                ? 'Switch to Night Sketchbook mode'
                : 'Switch to Day Paper mode'
            }
          >
            <span className="eraser-toggle__track" aria-hidden="true">
              <span className="eraser-toggle__eraser">
                <span className="eraser-toggle__rubber" />
                <span className="eraser-toggle__ferrule" />
              </span>
            </span>
            <span className="eraser-toggle__label">
              {theme === 'day' ? 'Day' : 'Night'}
            </span>
          </button>

          <button
            type="button"
            className="notebook-chrome__menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
            <span>Menu</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          className="notebook-chrome__mobile-nav"
          aria-label="Mobile navigation"
        >
          {SHEET_META.map((sheet) => (
            <a
              key={sheet.id}
              href={`#${sheet.id}`}
              className="notebook-chrome__mobile-link"
              aria-current={!isNotFound && activeSheet === sheet.id ? 'location' : undefined}
              onClick={(e) => handleLinkClick(e, sheet.id)}
            >
              {sheet.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};
