import { useState, type FormEvent } from 'react';
import { Mail, Copy, Check, Send, Github, Linkedin, Twitter, Globe } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio';

interface ContactSectionProps {
  data: PortfolioData;
}

export function ContactSection({ data }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(data.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio inquiry from ${senderName}`);
    const body = encodeURIComponent(`${message}\n\n${senderName}\n${senderEmail}`);
    window.location.href = `mailto:${data.email}?subject=${subject}&body=${body}`;
  };

  const socialItems = [
    { label: 'GitHub', url: data.socials.github, icon: Github },
    { label: 'LinkedIn', url: data.socials.linkedin, icon: Linkedin },
    { label: 'Twitter', url: data.socials.twitter, icon: Twitter },
    { label: 'Website', url: data.socials.website, icon: Globe },
  ].filter((item) => item.url.trim().length > 0);

  return (
    <section id="contact" className="section">
      <div className="container">
        <div className="contact-grid">
          <div className="contact-info" data-scroll>
            <div className="scroll-in">
              <span className="section-eyebrow">Contact</span>
              <h2 className="section-title">Let&apos;s work together</h2>
              <p className="contact-copy">
                Have a project in mind, a role to discuss, or just want to say hello?
                {data.email ? ' Write a message here and send it in your email app.' : ' Connect with me below.'}
              </p>

              {data.email && (
                <div className="email-box">
                  <a href={`mailto:${data.email}`} className="email-link">
                    <Mail size={17} />
                    <span>{data.email}</span>
                  </a>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    title="Copy email"
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </div>
              )}

              <div className="contact-socials">
                {socialItems.map(({ label, url, icon: Icon }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="social-link-btn"
                  >
                    <Icon size={16} />
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {data.email && <div data-scroll>
            <form className="contact-form scroll-in" onSubmit={handleSubmit}>
              <div className="form-row">
                <label className="form-label">
                  <span>Your Name</span>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Jane Doe"
                  />
                </label>
                <label className="form-label">
                  <span>Email Address</span>
                  <input
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="jane@example.com"
                  />
                </label>
              </div>

              <label className="form-label">
                <span>Message</span>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your project or idea..."
                />
              </label>

              <button type="submit" className="btn btn-primary">
                <Send size={16} />
                <span>Open email draft</span>
              </button>
            </form>
          </div>}
        </div>
      </div>
    </section>
  );
}
