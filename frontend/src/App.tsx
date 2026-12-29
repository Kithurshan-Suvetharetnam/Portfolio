import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AboutSpread } from './components/AboutSpread';
import { ContactPage } from './components/ContactPage';
import { Hero } from './components/Hero';
import { NotebookChrome, type SheetId } from './components/NotebookChrome';
import { PaperTextureDefs } from './components/PaperTextureDefs';
import { PencilCursor } from './components/PencilCursor';
import { Preloader } from './components/Preloader';
import {
  ProjectsGallery,
  type SelectedProjectOrigin,
} from './components/ProjectsGallery';
import { SketchFooter } from './components/SketchFooter';
import { SkillsToolbox } from './components/SkillsToolbox';
import { useLenis } from './hooks/useLenis';
import { usePortfolioData } from './hooks/usePortfolioData';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { useTheme } from './hooks/useTheme';

const ProjectCaseStudy = lazy(() =>
  import('./components/ProjectCaseStudy').then((m) => ({
    default: m.ProjectCaseStudy,
  }))
);
const NotFoundPage = lazy(() =>
  import('./components/NotFoundPage').then((m) => ({
    default: m.NotFoundPage,
  }))
);

const SHEET_IDS: SheetId[] = [
  'cover',
  'projects',
  'skills',
  'about',
  'contact',
];

function isUnknownRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname;
  const hash = window.location.hash;
  if (hash === '#/404' || hash === '#404') return true;
  if (path === '/admin' || path.startsWith('/admin/')) return false;
  return path !== '/' && path !== '/index.html';
}

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const portfolio = usePortfolioData();

  const [preloaderDone, setPreloaderDone] = useState(false);
  const [activeSheet, setActiveSheet] = useState<SheetId>('cover');
  const [selectedOrigin, setSelectedOrigin] =
    useState<SelectedProjectOrigin | null>(null);
  const [isNotFound, setIsNotFound] = useState<boolean>(() => isUnknownRoute());

  useLenis(
    reducedMotion || !preloaderDone || Boolean(selectedOrigin) || isNotFound
  );

  useEffect(() => {
    const onRouteChange = () => {
      setIsNotFound(isUnknownRoute());
    };
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, []);

  useEffect(() => {
    if (isNotFound || typeof IntersectionObserver === 'undefined') return;

    const elements = SHEET_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveSheet(visible[0].target.id as SheetId);
        }
      },
      {
        rootMargin: '-30% 0px -55% 0px',
        threshold: [0, 0.1, 0.25],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isNotFound]);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const handleCloseCaseStudy = useCallback(() => {
    const trigger = selectedOrigin?.triggerEl;
    setSelectedOrigin(null);
    if (trigger) {
      window.requestAnimationFrame(() => {
        trigger.focus({ preventScroll: true });
      });
    }
  }, [selectedOrigin]);

  const handleReturnCover = useCallback(() => {
    window.history.replaceState(null, '', '/');
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIsNotFound(false);
    setActiveSheet('cover');
  }, []);

  const handleNavigateFromNotFound = useCallback((id: SheetId) => {
    window.history.replaceState(null, '', `/#${id}`);
    setIsNotFound(false);
    setActiveSheet(id);
    window.requestAnimationFrame(() => {
      const target = document.getElementById(id);
      target?.scrollIntoView({ behavior: 'auto' });
    });
  }, []);

  return (
    <div className="paper-surface">
      <a className="skip-link" href="#cover">
        Skip to main content
      </a>

      <PaperTextureDefs />
      <PencilCursor enabled={!reducedMotion} theme={theme} />

      {!preloaderDone && (
        <Preloader
          location={portfolio.profile.location}
          onComplete={handlePreloaderComplete}
          reducedMotion={reducedMotion}
        />
      )}

      <NotebookChrome
        theme={theme}
        activeSheet={activeSheet}
        monogramLabel={portfolio.profile.monogramLabel}
        isNotFound={isNotFound}
        onNavigateSheet={handleNavigateFromNotFound}
        onToggleTheme={toggleTheme}
      />

      {isNotFound ? (
        <Suspense fallback={null}>
          <NotFoundPage onReturnCover={handleReturnCover} />
        </Suspense>
      ) : (
        <>
          <main>
            <Hero
              ready={preloaderDone}
              reducedMotion={reducedMotion}
              profile={portfolio.profile}
            />
            <ProjectsGallery
              reducedMotion={reducedMotion}
              projects={portfolio.projects}
              onSelectProject={setSelectedOrigin}
            />
            <SkillsToolbox
              reducedMotion={reducedMotion}
              groups={portfolio.skillGroups}
            />
            <AboutSpread
              reducedMotion={reducedMotion}
              about={portfolio.about}
            />
            <ContactPage
              reducedMotion={reducedMotion}
              contact={portfolio.contact}
            />
          </main>

          <SketchFooter
            name={portfolio.profile.name}
            githubUrl={portfolio.profile.githubUrl}
            linkedinUrl={portfolio.profile.linkedinUrl}
            email={portfolio.profile.email}
          />
        </>
      )}

      {selectedOrigin && (
        <Suspense fallback={null}>
          <ProjectCaseStudy
            origin={selectedOrigin}
            reducedMotion={reducedMotion}
            onClose={handleCloseCaseStudy}
          />
        </Suspense>
      )}
    </div>
  );
};

export default App;
