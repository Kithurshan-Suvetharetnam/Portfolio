import React, { useEffect, useRef, useState } from 'react';
import type { SelectedProjectOrigin } from './ProjectsGallery';
import './ProjectCaseStudy.css';

interface ProjectCaseStudyProps {
  origin: SelectedProjectOrigin;
  reducedMotion: boolean;
  onClose: () => void;
}

export const ProjectCaseStudy: React.FC<ProjectCaseStudyProps> = ({
  origin,
  onClose,
}) => {
  const { project } = origin;
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    closeBtnRef.current?.focus({ preventScroll: true });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const handleCopyCode = async () => {
    if (!project.codeSnippet?.code) return;
    try {
      await navigator.clipboard.writeText(project.codeSnippet.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const nodes = project.architectureNodes ?? [];

  return (
    <div
      className="case-study-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
    >
      <div className="case-study__topbar">
        <span className="case-study__crumb">
          Project {project.number} · {project.title}
        </span>
        <button
          ref={closeBtnRef}
          type="button"
          className="case-study__close"
          onClick={onClose}
        >
          <span>← Back to projects</span>
          <span>[esc]</span>
        </button>
      </div>

      <div className="case-study__container">
        <header className="case-study__header">
          <div className="case-study__cover">
            <img
              src={project.coverImage}
              alt={project.coverAlt}
              className="case-study__cover-img"
            />
          </div>

          <div className="case-study__header-copy">
            <div className="case-study__meta-row">
              <span>{project.year}</span>
              <span>{project.role}</span>
              {project.statusLabel && (
                <span className="case-study__status">{project.statusLabel}</span>
              )}
            </div>

            <h2 id="case-study-title" className="case-study__title">
              {project.title}
            </h2>

            <p className="case-study__subtitle">{project.subtitle}</p>
            <p className="case-study__summary">{project.summary}</p>

            <div className="case-study__links">
              {project.repositoryUrl && (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="case-study__btn case-study__btn--primary"
                >
                  View on GitHub →
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="case-study__btn case-study__btn--secondary"
                >
                  Live Demo →
                </a>
              )}
            </div>
          </div>
        </header>

        <div className="case-study__body medium-graphite-grid">
          <div className="case-study__grid">
            {/* Left Column: Problem, Role & Stack, Architecture, Key Features, Challenge/Solution, Outcome */}
            <div className="case-study__main-col">
              <section className="case-study__block">
                <h3 className="case-study__section-title">Problem</h3>
                <p className="case-study__prose">{project.problem}</p>
              </section>

              <section className="case-study__block">
                <h3 className="case-study__section-title">Role &amp; Technologies</h3>
                <p className="case-study__prose">
                  <strong>Role:</strong> {project.role}
                </p>
                <ul className="case-study__tags">
                  {project.stack.map((tech) => (
                    <li key={tech} className="case-study__tag">
                      {tech}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="case-study__block">
                <h3 className="case-study__section-title">Architecture</h3>
                <p className="case-study__arch-summary">
                  {project.architectureSummary}
                </p>

                {nodes.length > 0 && (
                  <div className="case-study__arch-flow" aria-label="System architecture flow">
                    {nodes.map((node, index) => (
                      <React.Fragment key={node.label}>
                        <div className="case-study__arch-node">
                          <span className="case-study__arch-node-title">
                            {node.label}
                          </span>
                          <span className="case-study__arch-node-detail">
                            {node.detail}
                          </span>
                        </div>
                        {index < nodes.length - 1 && (
                          <span className="case-study__arch-arrow" aria-hidden="true">
                            →
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </section>

              <section className="case-study__block">
                <h3 className="case-study__section-title">Key Features</h3>
                <ul className="case-study__list">
                  {project.keyFeatures.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
              </section>

              <section className="case-study__block">
                <h3 className="case-study__section-title">Challenge &amp; Solution</h3>
                <p className="case-study__prose">
                  <strong>Challenge:</strong> {project.challenge}
                </p>
                <p className="case-study__prose">
                  <strong>Solution:</strong> {project.solution}
                </p>
              </section>

              <section className="case-study__block case-study__block--outcome">
                <h3 className="case-study__section-title">Outcome</h3>
                <p className="case-study__prose">{project.resultsNote}</p>
              </section>
            </div>

            {/* Right Column: Implementation Steps + Code Snippet */}
            <aside className="case-study__side-col">
              {project.steps.length > 0 && (
                <div className="case-study__steps-panel">
                  <div className="case-study__panel-head">
                    <span>Implementation Flow</span>
                    <span>{project.steps.length} steps</span>
                  </div>
                  <div className="case-study__steps-list">
                    {project.steps.map((step) => (
                      <div key={step.id} className="case-study__step">
                        <div className="case-study__step-num">
                          Step {step.stepNum} · {step.annotation}
                        </div>
                        <h4 className="case-study__step-title">{step.title}</h4>
                        <p className="case-study__step-body">{step.narrative}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {project.codeSnippet?.code && (
                <div className="code-panel">
                  <div className="code-panel__bar">
                    <span>{project.codeSnippet.filename}</span>
                    <button
                      type="button"
                      className="copy-btn"
                      data-copied={copied}
                      onClick={handleCopyCode}
                    >
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="code-panel__pre">
                    <code>{project.codeSnippet.code}</code>
                  </pre>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
};
