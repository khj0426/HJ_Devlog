'use client';

import { useEffect, useState } from 'react';

import { createHeadingId, estimateReadingMinutes } from '@/content/reading';

type Heading = {
  id: string;
  level: 2 | 3;
  text: string;
};

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.append(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

export default function ReadingExperience({ title }: { title: string }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState('');
  const [readingMinutes, setReadingMinutes] = useState(1);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const article = document.querySelector<HTMLElement>('#post-content');
    if (!article) return;

    setReadingMinutes(estimateReadingMinutes(article.innerText));

    const usedIds = new Set<string>();
    const createdIds: HTMLElement[] = [];
    const anchorButtons: HTMLButtonElement[] = [];
    const headingElements = Array.from(article.querySelectorAll<HTMLElement>('h2, h3')).filter(
      (heading, index) => index > 0 || heading.innerText.trim() !== title,
    );
    const nextHeadings = headingElements.map((heading) => {
      const text = heading.innerText.trim();
      let id = heading.id;
      if (!id || usedIds.has(id)) {
        id = createHeadingId(text, usedIds);
        heading.id = id;
        createdIds.push(heading);
      } else {
        usedIds.add(id);
      }

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'heading-link-button';
      button.setAttribute('aria-label', `${text} 문단 링크 복사`);
      button.title = '문단 링크 복사';
      button.textContent = '#';
      button.addEventListener('click', async () => {
        const url = new URL(window.location.href);
        url.hash = id;
        await copyText(url.toString());
        button.textContent = '✓';
        window.setTimeout(() => { button.textContent = '#'; }, 1200);
      });
      heading.append(button);
      anchorButtons.push(button);

      return { id, level: heading.tagName === 'H2' ? 2 : 3, text } as Heading;
    });
    setHeadings(nextHeadings);
    setActiveId(nextHeadings[0]?.id ?? '');

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => left.boundingClientRect.top - right.boundingClientRect.top);
        const current = visible[0]?.target as HTMLElement | undefined;
        if (current) setActiveId(current.id);
      },
      { rootMargin: '-15% 0px -70% 0px' },
    );
    headingElements.forEach((heading) => observer.observe(heading));

    let animationFrame = 0;
    const updateProgress = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(() => {
        const rect = article.getBoundingClientRect();
        const start = window.scrollY + rect.top;
        const distance = Math.max(1, article.offsetHeight - window.innerHeight);
        const value = Math.min(1, Math.max(0, (window.scrollY - start) / distance));
        setProgress(value);
      });
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      anchorButtons.forEach((button) => button.remove());
      createdIds.forEach((heading) => heading.removeAttribute('id'));
    };
  }, [title]);

  return (
    <>
      <div
        className="reading-progress"
        role="progressbar"
        aria-label="글 읽기 진행률"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
      >
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>

      <div className="reading-summary text-sm text-gray-500 dark:text-zinc-400">
        약 {readingMinutes}분
      </div>

      {headings.length > 0 ? (
        <>
          <details className="reading-toc-mobile">
            <summary>목차 · 약 {readingMinutes}분</summary>
            <TableOfContents headings={headings} activeId={activeId} />
          </details>
          <aside className="reading-toc-desktop" aria-label="목차">
            <p>목차 · 약 {readingMinutes}분</p>
            <TableOfContents headings={headings} activeId={activeId} />
          </aside>
        </>
      ) : null}
    </>
  );
}

function TableOfContents({ headings, activeId }: { headings: Heading[]; activeId: string }) {
  return (
    <ol>
      {headings.map((heading) => (
        <li key={heading.id} data-level={heading.level}>
          <a href={`#${heading.id}`} aria-current={activeId === heading.id ? 'location' : undefined}>
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );
}
