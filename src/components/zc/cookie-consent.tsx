'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import {
  buildConsentPreferences,
  CONSENT_CHANGED_EVENT,
  CONSENT_OPEN_EVENT,
  CONSENT_STORAGE_KEY,
  isValidConsentObject,
  type CookieConsentPreferences,
} from '@/lib/cookie-consent';

const CATEGORIES: Array<{
  key: 'essential' | 'functional' | 'analytics' | 'marketing';
  title: string;
  description: string;
  locked?: boolean;
}> = [
  {
    key: 'essential',
    title: 'Essential Cookies',
    description:
      'Required for secure sign-in sessions, shopping bag integrity, CSRF protection, and checkout security. Always active.',
    locked: true,
  },
  {
    key: 'functional',
    title: 'Functional Cookies',
    description:
      'Remembers your selected country, language, display currency, and storefront display preferences across visits.',
  },
  {
    key: 'analytics',
    title: 'Analytics Cookies',
    description:
      'Helps us understand aggregate page performance and navigation flow so we can improve speed and usability. Blocked until you opt in.',
  },
  {
    key: 'marketing',
    title: 'Marketing Cookies',
    description:
      'Used only to measure opted-in campaigns and personalized promotions. Blocked until you explicitly consent.',
  },
];

export default function CookieConsent({
  initialConsent = null,
}: {
  initialConsent?: CookieConsentPreferences | null;
}) {
  const [bannerVisible, setBannerVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState({
    functional: initialConsent?.functional ?? false,
    analytics: initialConsent?.analytics ?? false,
    marketing: initialConsent?.marketing ?? false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (initialConsent && isValidConsentObject(initialConsent)) {
        try {
          window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(initialConsent));
        } catch {
          // Ignore storage quota errors
        }
        setBannerVisible(false);
        return;
      }

      try {
        const stored = window.localStorage.getItem(CONSENT_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as unknown;
          if (isValidConsentObject(parsed)) {
            setDraft({
              functional: parsed.functional,
              analytics: parsed.analytics,
              marketing: parsed.marketing,
            });
            setBannerVisible(false);
            return;
          }
        }
      } catch {
        // Invalid stored value — prompt fresh choice
      }
      setBannerVisible(true);
    }, 0);

    function handleOpenSettings() {
      try {
        const stored = window.localStorage.getItem(CONSENT_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as unknown;
          if (isValidConsentObject(parsed)) {
            setDraft({
              functional: parsed.functional,
              analytics: parsed.analytics,
              marketing: parsed.marketing,
            });
          }
        }
      } catch {
        // Ignore
      }
      setModalOpen(true);
      setBannerVisible(false);
    }

    window.addEventListener(CONSENT_OPEN_EVENT, handleOpenSettings);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(CONSENT_OPEN_EVENT, handleOpenSettings);
    };
  }, [initialConsent]);

  async function persistChoice(next: { functional: boolean; analytics: boolean; marketing: boolean }) {
    setSaving(true);
    const prefs = buildConsentPreferences(next);
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
      window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: prefs }));
      if (!next.functional) {
        // Respect opt-out for non-essential functional preference persistence
        window.localStorage.removeItem('zc-manual-pref');
      }
      await fetch('/api/privacy/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      }).catch(() => {});
    } finally {
      setDraft(next);
      setSaving(false);
      setBannerVisible(false);
      setModalOpen(false);
    }
  }

  if (!bannerVisible && !modalOpen) return null;

  return (
    <>
      {bannerVisible && !modalOpen && (
        <aside className="zc-cookie-banner" role="dialog" aria-label="Cookie preferences" aria-live="polite">
          <div className="zc-cookie-banner-copy">
            <div className="zc-cookie-head">
              <Cookie size={16} aria-hidden="true" />
              <strong>Your Privacy &amp; Cookie Preferences</strong>
            </div>
            <p>
              We use essential cookies to keep sign-in and checkout secure. Optional functional, analytics, and marketing cookies remain disabled unless you consent. See our{' '}
              <Link href="/cookies">Cookies Policy</Link> and <Link href="/privacy">Privacy Policy</Link>.
            </p>
          </div>
          <div className="zc-cookie-actions">
            <button
              type="button"
              className="zc-cookie-btn zc-cookie-btn-ghost"
              disabled={saving}
              onClick={() => persistChoice({ functional: false, analytics: false, marketing: false })}
            >
              Reject All
            </button>
            <button
              type="button"
              className="zc-cookie-btn zc-cookie-btn-outline"
              disabled={saving}
              onClick={() => {
                setModalOpen(true);
                setBannerVisible(false);
              }}
            >
              Customize
            </button>
            <button
              type="button"
              className="zc-cookie-btn zc-cookie-btn-gold"
              disabled={saving}
              onClick={() => persistChoice({ functional: true, analytics: true, marketing: true })}
            >
              Accept All
            </button>
          </div>
        </aside>
      )}

      {modalOpen && (
        <div
          className="zc-cookie-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="zc-cookie-modal" role="dialog" aria-modal="true" aria-labelledby="zc-cookie-modal-title">
            <div className="zc-cookie-modal-head">
              <div>
                <span className="zc-cookie-eyebrow">
                  <ShieldCheck size={14} aria-hidden="true" />
                  GDPR &amp; EPRIVACY CONTROLS
                </span>
                <h2 id="zc-cookie-modal-title">Cookie Settings</h2>
              </div>
              <button
                type="button"
                className="zc-cookie-close"
                aria-label="Close cookie settings"
                onClick={() => setModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <p className="zc-cookie-modal-intro">
              Choose which cookie categories you allow. Non-essential tracking stays off until you explicitly opt in, and you can update your choice anytime from the footer.
            </p>

            <div className="zc-cookie-list">
              {CATEGORIES.map((cat) => {
                const checked = cat.locked ? true : draft[cat.key as 'functional' | 'analytics' | 'marketing'];
                return (
                  <div key={cat.key} className="zc-cookie-row">
                    <div>
                      <strong>
                        {cat.title}
                        {cat.locked && <span className="zc-cookie-lock-tag">Always On</span>}
                      </strong>
                      <p>{cat.description}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      aria-label={cat.title}
                      disabled={cat.locked}
                      className={`zc-cookie-switch ${checked ? 'is-on' : ''}`}
                      onClick={() => {
                        if (cat.locked) return;
                        const k = cat.key as 'functional' | 'analytics' | 'marketing';
                        setDraft((prev) => ({ ...prev, [k]: !prev[k] }));
                      }}
                    >
                      <span />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="zc-cookie-modal-footer">
              <button
                type="button"
                className="zc-cookie-btn zc-cookie-btn-ghost"
                disabled={saving}
                onClick={() => persistChoice({ functional: false, analytics: false, marketing: false })}
              >
                Reject All
              </button>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="zc-cookie-btn zc-cookie-btn-outline"
                  disabled={saving}
                  onClick={() => persistChoice(draft)}
                >
                  Save Preferences
                </button>
                <button
                  type="button"
                  className="zc-cookie-btn zc-cookie-btn-gold"
                  disabled={saving}
                  onClick={() => persistChoice({ functional: true, analytics: true, marketing: true })}
                >
                  Accept All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
