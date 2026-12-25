'use client';

import { useEffect, useState, type ComponentPropsWithoutRef } from 'react';
import { createPortal } from 'react-dom';

type PostImageProps = Omit<ComponentPropsWithoutRef<'img'>, 'src'> & { src?: string };

export default function PostImage({ src, alt = '', ...props }: PostImageProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  if (!src) return null;

  return (
    <>
      <span className="post-image">
        <button type="button" className="post-image-trigger" onClick={() => setOpen(true)} aria-label={`${alt || '이미지'} 크게 보기`}>
          <img src={src} alt={alt} loading="lazy" {...props} />
        </button>
        {alt ? <span className="post-image-caption">{alt}</span> : null}
      </span>
      {mounted && open ? createPortal(
        <div className="image-lightbox" role="dialog" aria-modal="true" aria-label={alt || '확대 이미지'} onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <button type="button" className="image-lightbox-close" onClick={() => setOpen(false)} aria-label="이미지 닫기">×</button>
          <img src={src} alt={alt} />
          {alt ? <p>{alt}</p> : null}
        </div>,
        document.body,
      ) : null}
    </>
  );
}
