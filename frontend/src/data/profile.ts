import portraitSketch from '../assets/portrait-sketch.png';
import portraitBacking from '../assets/portrait-backing.png';

export interface StudioProfile {
  name: string;
  initials: string;
  monogramLabel: string;
  role: string;
  tagline: string;
  location: string;
  email: string;
  phone: string;
  githubUrl: string;
  linkedinUrl: string;
  cvUrl: string;
  portraitNote: string;
  portraitUrl: string;
  portraitBackingUrl: string;
}

export const STUDIO_PROFILE: StudioProfile = {
  name: '',
  initials: '',
  monogramLabel: 'PORTFOLIO',
  role: 'Full-Stack and AI Developer',
  tagline:
    'I am a BEng (Hons) Software Engineering student at ESOFT Metro Campus, Batticaloa. I build web applications with React, PHP and MySQL, and chatbots with Python and natural language processing (NLP). I am seeking an entry-level developer position.',
  location: 'Batticaloa, Sri Lanka',
  email: '',
  phone: '',
  githubUrl: '',
  linkedinUrl: '',
  cvUrl: '',
  portraitNote: 'BEng (Hons) Software Engineering · ESOFT Metro Campus, Batticaloa',
  portraitUrl: portraitSketch,
  portraitBackingUrl: portraitBacking,
};
