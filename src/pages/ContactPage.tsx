import React, { useState } from 'react';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Send } from 'lucide-react';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ referenceId: string; notice: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = (await response.json()) as { referenceId?: string; notice?: string; error?: string };
      if (!response.ok || !data.referenceId) {
        setError(data.error || 'Could not submit your message. Please verify all fields.');
        return;
      }
      setConfirmation({ referenceId: data.referenceId, notice: data.notice || 'Message validated.' });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Network error submitting contact form. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-medium text-cyan-300">Contact</p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white">
              Connect with LexIntel AI Studio
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Have feedback on one of the eight agents, security suggestions, or questions about open
              deployment? Send a validated inquiry or visit the parent studio portal.
            </p>
          </div>

          <div className="surface-card rounded-xl p-5 space-y-3 text-sm">
            <div>
              <div className="text-xs text-slate-400">Parent Brand</div>
              <div className="font-semibold text-white">LexIntel AI Studio</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Founder</div>
              <div className="font-semibold text-white">Nagabhushan S B</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Official Email</div>
              <a
                href="mailto:nagabhushansb39+lexintel@gmail.com"
                className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                nagabhushansb39+lexintel@gmail.com
              </a>
            </div>
            <div className="pt-1">
              <a
                href="https://tranquil-halva-080ddc.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <span>Official Studio Website</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {confirmation ? (
            <div className="surface-card rounded-xl p-6 sm:p-8 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
                <div className="space-y-1">
                  <h2 className="font-display text-xl font-bold text-white">
                    Inquiry Accepted · {confirmation.referenceId}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-300">{confirmation.notice}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-700 bg-[#070E1D] px-4 py-2 text-sm font-medium text-slate-200 hover:border-slate-500"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="surface-card rounded-xl p-6 sm:p-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300">
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="h-11 w-full rounded-lg border border-slate-800 bg-[#060B17] px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-medium text-slate-300">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-lg border border-slate-800 bg-[#060B17] px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-subject" className="block text-xs font-medium text-slate-300">
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="How can LexIntel AI Studio assist?"
                  className="h-11 w-full rounded-lg border border-slate-800 bg-[#060B17] px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300">
                  Message * (minimum 15 characters)
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your feedback, partnership inquiry, or technical note..."
                  className="w-full rounded-lg border border-slate-800 bg-[#060B17] p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              {error && (
                <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
