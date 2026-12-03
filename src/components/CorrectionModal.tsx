import React, { useState } from 'react';
import { X } from 'lucide-react';

interface CorrectionModalProps {
  open: boolean;
  onClose: () => void;
  entityType: string;
  entitySlug: string;
  entityTitle: string;
}

export const CorrectionModal: React.FC<CorrectionModalProps> = ({
  open,
  onClose,
  entityType,
  entitySlug,
  entityTitle,
}) => {
  const [message, setMessage] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (message.trim().length < 10) {
      setError('Please describe the correction or update in at least 10 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/corrections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityType,
          entitySlug,
          entityTitle,
          message,
          sourceUrl,
          reporterEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit correction.');
      } else {
        setDone(true);
      }
    } catch {
      setError('Network error while sending correction. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="correction-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E0E0E]/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg bg-[#F6F6F3] border border-[#111111]/20 p-6 md:p-8 text-[#111111] shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#111111]/15 pb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#5A5A55]">Editorial correction</p>
            <h2 id="correction-modal-title" className="font-editorial text-2xl mt-1">
              Suggest an update
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close correction dialog"
            className="p-2 text-[#111111] hover:text-[#111111] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {done ? (
          <div className="py-6 space-y-4">
            <p className="text-sm leading-relaxed">
              Thank you. Your note regarding <strong>{entityTitle}</strong> has been placed in the
              private editorial review queue.
            </p>
            <button
              type="button"
              onClick={() => {
                setDone(false);
                setMessage('');
                setSourceUrl('');
                onClose();
              }}
              className="px-5 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] cursor-pointer hover:bg-[#111111] transition-colors"
            >
              Return to page
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <p className="text-xs text-[#5A5A55]">
              Record: <span className="font-medium text-[#111111]">{entityTitle}</span>
            </p>

            <div>
              <label htmlFor="correction-message" className="block text-xs font-semibold uppercase tracking-[0.1em] mb-1.5">
                What needs correcting or updating? *
              </label>
              <textarea
                id="correction-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share schedule changes, official links, location notes, or removal requests..."
                className="w-full border border-[#111111]/25 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="correction-url" className="block text-xs font-semibold uppercase tracking-[0.1em] mb-1.5">
                Official source URL (optional)
              </label>
              <input
                id="correction-url"
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full border border-[#111111]/25 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="correction-email" className="block text-xs font-semibold uppercase tracking-[0.1em] mb-1.5">
                Your email (optional, kept private)
              </label>
              <input
                id="correction-email"
                type="email"
                value={reporterEmail}
                onChange={(e) => setReporterEmail(e.target.value)}
                placeholder="name@example.org"
                className="w-full border border-[#111111]/25 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            {error && <p className="text-xs text-[#B91C1C] font-medium">{error}</p>}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-[#5A5A55] hover:text-[#111111] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-[0.14em] hover:bg-[#2B2B2B] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send to editors'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
