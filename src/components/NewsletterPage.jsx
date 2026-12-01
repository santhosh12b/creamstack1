import React, { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAllNewsletters, getNewsletterBySlug } from '../utils/contentLoader';
import MarkdownRenderer from './MarkdownRenderer';
import CTASection from './CTASection';

const GOOGLE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbxag1gdlugmKq1x9F89KRvsL8juknMuViQUKfSZFA_ATSAbTI48h2hGxpgsmm8_Bsf0Ow/exec';

const NewsletterPage = ({ onNavigate }) => {
  const { slug } = useParams();
  const issues = useMemo(() => getAllNewsletters(), []);
  const activeIssue = useMemo(() => {
    if (slug) return getNewsletterBySlug(slug);
    return null;
  }, [slug]);

  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const isSubmittingRef = useRef(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (isSubmittingRef.current || status !== 'idle') return;

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;

    let existingEmails = [];
    try {
      existingEmails = JSON.parse(
        localStorage.getItem('creamstack_subscribed_emails') || '[]'
      );
    } catch {
      existingEmails = [];
    }

    if (existingEmails.includes(cleanEmail)) {
      setStatus('already_subscribed');
      setEmail('');
      setTimeout(() => setStatus('idle'), 4000);
      return;
    }

    isSubmittingRef.current = true;
    setStatus('success');
    setEmail('');

    try {
      localStorage.setItem(
        'creamstack_subscribed_emails',
        JSON.stringify([...existingEmails, cleanEmail])
      );
    } catch {
      // Ignore storage errors
    }

    try {
      fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'contact_form',
          type: 'newsletter',
          email: cleanEmail,
          subject: 'New Newsletter Subscriber',
        }),
        mode: 'no-cors',
        keepalive: true,
      }).catch((err) => console.error('Newsletter signup error:', err));
    } finally {
      setTimeout(() => {
        setStatus('idle');
        isSubmittingRef.current = false;
      }, 4000);
    }
  };

  if (slug && activeIssue) {
    return (
      <div className="bg-white min-h-screen pt-10 sm:pt-16 pb-0">
        <article className="container mx-auto px-4 sm:px-6 max-w-3xl mb-16 sm:mb-24">
          <Link
            to="/newsletter"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-primary transition-colors mb-8"
          >
            <span aria-hidden="true">&larr;</span>
            <span>All Newsletter Issues</span>
          </Link>

          <header className="mb-10 pb-8 border-b border-slate-200">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              {activeIssue.issue && (
                <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold border border-indigo-100">
                  {activeIssue.issue}
                </span>
              )}
              <span className="text-xs font-medium text-slate-400">{activeIssue.date}</span>
              <span className="text-xs font-medium text-slate-400">&bull;</span>
              <span className="text-xs font-medium text-slate-400">{activeIssue.readTime}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight mb-4">
              {activeIssue.title}
            </h1>

            {activeIssue.excerpt && (
              <p className="text-lg text-slate-500 leading-relaxed font-medium">
                {activeIssue.excerpt}
              </p>
            )}
          </header>

          <MarkdownRenderer content={activeIssue.content} />
        </article>

        <CTASection onNavigate={onNavigate} />
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen pt-12 sm:pt-20 pb-0">
      <div className="container mx-auto px-4 sm:px-6 max-w-4xl mb-16 sm:mb-24">
        {/* Hero + Subscribe Box */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 text-indigo-600 font-bold text-xs uppercase tracking-wider mb-4 border border-indigo-100">
            Creamstack Dispatch
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            The Outbound <span className="text-primary">Newsletter</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-500 font-medium leading-relaxed mb-8">
            Actionable LinkedIn &amp; cold email playbooks, teardown templates, and product updates.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                status === 'success'
                  ? 'Subscribed Successfully!'
                  : status === 'already_subscribed'
                  ? "You're already subscribed!"
                  : 'Enter your work email'
              }
              disabled={status !== 'idle'}
              required
              className={`flex-1 px-4 py-3 rounded-xl border text-sm outline-none transition-all ${
                status === 'success'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-semibold'
                  : status === 'already_subscribed'
                  ? 'border-blue-400 bg-blue-50 text-blue-700 font-semibold'
                  : 'border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/20'
              }`}
            />
            <button
              type="submit"
              disabled={status !== 'idle'}
              className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-sm transition-all cursor-pointer disabled:opacity-70"
            >
              {status === 'success' ? 'Subscribed!' : 'Subscribe'}
            </button>
          </form>
        </div>

        {/* Archive List */}
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 mb-6">Past Issues</h2>
          {issues.length === 0 ? (
            <div className="p-10 rounded-2xl border border-dashed border-slate-200 text-center text-slate-500">
              No newsletter issues published yet.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {issues.map((issue) => (
                <Link
                  key={issue.slug}
                  to={`/newsletter/${issue.slug}`}
                  className="group p-6 rounded-2xl border border-slate-200 bg-white hover:border-primary/40 hover:shadow-lg hover:shadow-slate-900/5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      {issue.issue && (
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold border border-indigo-100">
                          {issue.issue}
                        </span>
                      )}
                      <span className="text-xs text-slate-400 font-medium">{issue.date}</span>
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-primary transition-colors mb-1">
                      {issue.title}
                    </h3>
                    <p className="text-sm text-slate-500 m-0 line-clamp-2">{issue.excerpt}</p>
                  </div>
                  <span className="text-sm font-bold text-primary shrink-0 group-hover:translate-x-0.5 transition-transform">
                    Read issue &rarr;
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <CTASection onNavigate={onNavigate} />
    </div>
  );
};

export default NewsletterPage;

