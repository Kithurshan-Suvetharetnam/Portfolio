import React from 'react';
import { SKILLS_TOOLBOX, type SkillGroup } from '../data/sketchbook';
import './SkillsToolbox.css';

interface SkillsToolboxProps {
  reducedMotion: boolean;
  groups?: SkillGroup[];
}

export const SkillsToolbox: React.FC<SkillsToolboxProps> = ({
  groups = SKILLS_TOOLBOX.groups,
}) => {
  return (
    <section
      id="skills"
      className="skills-section medium-graphite-grid"
      aria-labelledby="skills-heading"
    >
      <div className="skills-inner">
        <header className="skills-header">
          <div>
            <div className="skills-kicker">{SKILLS_TOOLBOX.sheetLabel}</div>
            <h2 id="skills-heading" className="skills-title">
              {SKILLS_TOOLBOX.heading}
            </h2>
          </div>
          <p className="skills-subtitle">{SKILLS_TOOLBOX.subheading}</p>
        </header>

        <div className="skills-groups">
          {groups.map((group) => (
            <section
              key={group.id}
              className="skill-group-card"
              aria-labelledby={`skill-group-${group.id}`}
            >
              <div className="skill-group-card__head">
                <h3
                  id={`skill-group-${group.id}`}
                  className="skill-group-card__title"
                >
                  {group.name}
                </h3>
                <p className="skill-group-card__desc">{group.description}</p>
              </div>

              <div className="skill-group-card__items">
                {group.items.map((item) => (
                  <div key={item.id} className="skill-item">
                    <h4 className="skill-item__name">{item.name}</h4>
                    {item.detail && (
                      <p className="skill-item__detail">{item.detail}</p>
                    )}
                    <ul className="skill-item__tags" aria-label={`${item.name} technologies`}>
                      {item.tags.map((tag) => (
                        <li key={tag} className="skill-item__tag">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
};
