'use client';

import { useEffect, useState } from 'react';

type FontSize = 'small' | 'default' | 'large';

const FONT_SIZES: { value: FontSize; label: string }[] = [
  { value: 'small', label: '작게' },
  { value: 'default', label: '기본' },
  { value: 'large', label: '크게' },
];

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  document.body.append(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

export default function PostActions({ title, description, slug }: { title: string; description: string; slug: string }) {
  const [fontSize, setFontSize] = useState<FontSize>('default');
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const canonicalUrl = `https://hj-devlog.vercel.app/blog/${encodeURIComponent(slug)}`;

  useEffect(() => {
    const saved = localStorage.getItem('reading-font-size') as FontSize | null;
    const initial = FONT_SIZES.some(({ value }) => value === saved) ? saved! : 'default';
    setFontSize(initial);
    document.documentElement.dataset.readingFont = initial;
    setCanShare(typeof navigator.share === 'function');
  }, []);

  const changeFontSize = (value: FontSize) => {
    setFontSize(value);
    document.documentElement.dataset.readingFont = value;
    localStorage.setItem('reading-font-size', value);
  };

  const copyUrl = async () => {
    await copyText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  const share = async () => {
    try {
      await navigator.share({ title, text: description, url: window.location.href });
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== 'AbortError') throw error;
    }
  };

  return (
    <div className="post-actions">
      <div className="font-size-control" role="group" aria-label="본문 글자 크기">
        {FONT_SIZES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={fontSize === value}
            onClick={() => changeFontSize(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="share-actions" aria-label="글 공유">
        {canShare ? <button type="button" onClick={share}>공유</button> : null}
        <button type="button" onClick={copyUrl}>{copied ? '복사됨' : '링크 복사'}</button>
        <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(canonicalUrl)}`} target="_blank" rel="noopener noreferrer">X</a>
        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonicalUrl)}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </div>
    </div>
  );
}
