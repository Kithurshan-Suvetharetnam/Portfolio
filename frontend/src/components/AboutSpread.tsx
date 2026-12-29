import React from 'react';
import { ABOUT_SPREAD } from '../data/sketchbook';
import './AboutSpread.css';

interface AboutSpreadProps {
  reducedMotion: boolean;
  about?: typeof ABOUT_SPREAD;
}

export const AboutSpread: React.FC<AboutSpreadProps> = ({
  about = ABOUT_SPREAD,
}) => {
  return (
    <section
      id="about"
      className="about-section"
      aria-labelledby="about-heading"
    >
      <div className="about-section__inner">
        <header className="about-section__header">
          <span className="about-section__kicker">{about.sheetLabel}</span>
          <span className="about-section__sub">{about.subheading}</span>
        </header>

        <div className="about-spread">
          {/* Left Page: About Me (clean paper surface without ruled lines crossing text) */}
          <div className="about-page about-page--left">
            <div className="about-page__tag">
              <span>{about.leftHeader}</span>
            </div>

            <h2 id="about-heading" className="about-page__title">
              {about.heading}
            </h2>

            <div className="about-entries">
              {about.paragraphs.map((item) => (
                <div key={item.id} className="about-entry">
                  <p className="about-entry__prose">
                    {item.lead}
                    <strong className="about-entry__highlight">
                      {item.highlight}
                    </strong>
                    {item.tail}
                  </p>
                  {item.marginNote && (
                    <span className="about-entry__hand">{item.marginNote}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Page: Education */}
          <div className="about-page about-page--right">
            <div className="about-page__tag">
              <span>{about.rightHeader}</span>
            </div>

            <ul className="education-list">
              {about.education.map((edu) => (
                <li key={edu.id} className="education-card">
                  <div className="education-card__period">{edu.period}</div>
                  <h3 className="education-card__title">{edu.qualification}</h3>
                  <div className="education-card__institution">
                    {edu.institution} · {edu.location}
                  </div>
                  <p className="education-card__summary">{edu.summary}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
