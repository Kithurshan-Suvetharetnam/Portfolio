export interface ServiceOffering {
  id: string;
  title: string;
  tag: string;
  accentColor: 'coral' | 'saffron' | 'teal' | 'plum';
  description: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface PlayfulNote {
  id: string;
  date: string;
  title: string;
  excerpt: string;
  readTime: string;
  accentColor: 'coral' | 'saffron' | 'teal' | 'plum';
}

export const COLORED_PENCIL_SECTION = {
  sheetLabel: 'Notes',
  heading: 'Notes',
  subheading: '',
  services: [] as ServiceOffering[],
  notes: [] as PlayfulNote[],
};

export const CONTACT_PAGE = {
  sheetLabel: '05 — Contact',
  heading: 'Get in Touch',
  subheading:
    'I am seeking an entry-level Full-Stack or AI Developer role. Send a message below to get in touch.',
  email: '',
  phone: '',
  location: 'Batticaloa, Sri Lanka',
  availability: 'Open to entry-level developer positions',
};
