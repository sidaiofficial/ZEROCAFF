'use client';

import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';

export default function BlogShareBar({
  title,
  url,
}: {
  title: string;
  url: string;
}) {
  const [copied, setCopied] = useState(false);

  const encUrl = encodeURIComponent(url);
  const encTitle = encodeURIComponent(title);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  }

  return (
    <div className="zc-blog-share" aria-label="Share this article">
      <span className="zc-blog-share-label">
        <Share2 size={14} aria-hidden="true" />
        Share
      </span>
      <div className="zc-blog-share-btns">
        <a
          href={`https://wa.me/?text=${encTitle}%20${encUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="zc-blog-share-btn"
        >
          WhatsApp
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${encTitle}&url=${encUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="zc-blog-share-btn"
        >
          X
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="zc-blog-share-btn"
        >
          LinkedIn
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="zc-blog-share-btn"
        >
          Facebook
        </a>
        <button type="button" onClick={copyLink} className="zc-blog-share-btn">
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy Link'}
        </button>
      </div>
    </div>
  );
}
