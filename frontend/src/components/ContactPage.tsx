import React, { useState } from 'react';
import { CONTACT_PAGE } from '../data/coloredPencil';
import './ContactPage.css';

interface ContactPageProps {
  reducedMotion: boolean;
  contact?: typeof CONTACT_PAGE;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ContactPage: React.FC<ContactPageProps> = ({
  contact = CONTACT_PAGE,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot field
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setStatus({ type: 'error', text: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (trimmedMessage.length < 10) {
      setStatus({ type: 'error', text: 'Please enter a message (at least 10 characters).' });
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: `Portfolio Inquiry from ${trimmedName}`,
          message: trimmedMessage,
          website,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setStatus({
          type: 'error',
          text: data.error || 'Could not send your message. Please try again or email directly.',
        });
        return;
      }

      setName('');
      setEmail('');
      setMessage('');
      setWebsite('');
      setStatus({
        type: 'success',
        text: 'Thank you — your message has been sent. I will reply as soon as possible.',
      });
    } catch {
      setStatus({
        type: 'error',
        text: 'Unable to reach the server right now. Please email me directly.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      className="contact-section"
      aria-labelledby="contact-heading"
    >
      <div className="contact-inner">
        <div className="contact-info">
          <div className="contact-kicker">{contact.sheetLabel}</div>
          <h2 id="contact-heading" className="contact-title">
            {contact.heading}
          </h2>
          <p className="contact-sub">{contact.subheading}</p>

          <dl className="contact-details">
            {contact.email && (
              <div className="contact-detail-row">
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${contact.email}`} className="contact-link">
                    {contact.email}
                  </a>
                </dd>
              </div>
            )}
            {contact.phone && (
              <div className="contact-detail-row">
                <dt>Phone</dt>
                <dd>
                  <a
                    href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                    className="contact-link"
                  >
                    {contact.phone}
                  </a>
                </dd>
              </div>
            )}
            {contact.location && (
              <div className="contact-detail-row">
                <dt>Location</dt>
                <dd>{contact.location}</dd>
              </div>
            )}
            {contact.availability && (
              <div className="contact-detail-row">
                <dt>Status</dt>
                <dd>{contact.availability}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="contact-form-card">
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            {/* Honeypot field for spam bots */}
            <div className="contact-honeypot" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-name" className="contact-field__label">
                Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                placeholder="Your full name"
                className="contact-field__input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-email" className="contact-field__label">
                Email <span aria-hidden="true">*</span>
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                className="contact-field__input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message" className="contact-field__label">
                Message <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                required
                placeholder="Tell me about the role, team, or project..."
                className="contact-field__input contact-field__textarea"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            {status && (
              <div
                className={`contact-status contact-status--${status.type}`}
                role={status.type === 'error' ? 'alert' : 'status'}
              >
                {status.text}
              </div>
            )}

            <button
              type="submit"
              className="contact-submit"
              disabled={sending}
            >
              {sending ? 'Sending...' : 'Send message'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
