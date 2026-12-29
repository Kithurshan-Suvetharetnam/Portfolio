import React from 'react';
import { PROJECTS_GALLERY, type ProjectCaseStudyData } from '../data/projects';
import './ProjectsGallery.css';

export interface SelectedProjectOrigin {
  project: ProjectCaseStudyData;
  frameRect: DOMRect;
  titleRect: DOMRect;
  triggerEl: HTMLElement | null;
}

interface ProjectsGalleryProps {
  reducedMotion: boolean;
  projects?: ProjectCaseStudyData[];
  onSelectProject: (origin: SelectedProjectOrigin) => void;
}

export const ProjectsGallery: React.FC<ProjectsGalleryProps> = ({
  projects = PROJECTS_GALLERY.projects,
  onSelectProject,
}) => {
  const handleOpenCard = (
    e: React.MouseEvent<HTMLButtonElement>,
    project: ProjectCaseStudyData
  ) => {
    const btn = e.currentTarget;
    const card = btn.closest('.project-card') ?? btn;
    const frameEl = card.querySelector('.project-card__frame');
    const titleEl = card.querySelector('.project-card__title');

    const frameRect = (frameEl ?? card).getBoundingClientRect();
    const titleRect = (titleEl ?? card).getBoundingClientRect();

    onSelectProject({ project, frameRect, titleRect, triggerEl: btn });
  };

  const prefetchCaseStudy = () => {
    void import('./ProjectCaseStudy');
  };

  return (
    <section
      id="projects"
      className="projects-section"
      aria-labelledby="projects-heading"
    >
      <div className="projects-inner">
        <header className="projects-header">
          <div>
            <div className="projects-kicker">
              <span className="projects-kicker__swatch" aria-hidden="true" />
              <span>{PROJECTS_GALLERY.sheetLabel}</span>
            </div>
            <h2 id="projects-heading" className="projects-title">
              {PROJECTS_GALLERY.heading}
            </h2>
          </div>
          <p className="projects-subtitle">{PROJECTS_GALLERY.subheading}</p>
        </header>

        <div className="projects-grid">
          {projects.map((project) => (
            <article key={project.id} className="project-card">
              <div className="project-card__frame">
                <img
                  src={project.coverImage}
                  alt={project.coverAlt}
                  className="project-card__img"
                  loading="lazy"
                />
                {project.statusLabel && (
                  <span className="project-card__status">
                    {project.statusLabel}
                  </span>
                )}
              </div>

              <div className="project-card__body">
                <div className="project-card__meta">
                  <span>{project.number} · {project.year}</span>
                  <span>{project.mediumTag}</span>
                </div>

                <h3 className="project-card__title">{project.title}</h3>
                <p className="project-card__summary">{project.summary}</p>

                <ul className="project-card__tags" aria-label="Technologies used">
                  {project.stack.slice(0, 5).map((tech) => (
                    <li key={tech} className="project-card__tag">
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="project-card__actions">
                  <button
                    type="button"
                    className="project-card__btn project-card__btn--primary"
                    onMouseEnter={prefetchCaseStudy}
                    onFocus={prefetchCaseStudy}
                    onClick={(e) => handleOpenCard(e, project)}
                  >
                    Read case study →
                  </button>

                  {project.repositoryUrl && (
                    <a
                      href={project.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-card__link"
                    >
                      GitHub
                    </a>
                  )}

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-card__link"
                    >
                      Live demo
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
