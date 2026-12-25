'use client';

import {
  Children,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from 'react';

type CodeProps = {
  className?: string;
  children?: ReactNode;
  'data-highlight-lines'?: string;
};

type CodeBlockProps = ComponentPropsWithoutRef<'pre'> & {
  'data-filename'?: string;
  'data-highlight-lines'?: string;
};

function parseHighlightedLines(value: string | undefined) {
  const lines = new Set<number>();
  for (const part of value?.split(',') ?? []) {
    const [startValue, endValue] = part.trim().split('-');
    const start = Number(startValue);
    const end = Number(endValue ?? startValue);
    if (!Number.isInteger(start) || !Number.isInteger(end)) continue;
    for (let line = Math.max(1, start); line <= end; line += 1) lines.add(line);
  }
  return lines;
}

export default function CodeBlock({ children, className, ...props }: CodeBlockProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const [collapsible, setCollapsible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const codeElement = Children.toArray(children).find(isValidElement) as ReactElement<CodeProps> | undefined;
  const language = codeElement?.props.className?.match(/language-([\w-]+)/)?.[1];
  const filename = props['data-filename'];
  const highlightedLines = props['data-highlight-lines'] ?? codeElement?.props['data-highlight-lines'];

  useEffect(() => {
    const pre = preRef.current;
    if (!pre) return;
    setCollapsible(pre.scrollHeight > 480);

    const code = pre.querySelector('code');
    const lines = parseHighlightedLines(highlightedLines);
    if (!code || lines.size === 0) return;

    const originalHTML = code.innerHTML;
    code.innerHTML = originalHTML
      .split('\n')
      .map((line, index) => `<span class="code-line${lines.has(index + 1) ? ' is-highlighted' : ''}">${line || ' '}</span>`)
      .join('\n');
    return () => { code.innerHTML = originalHTML; };
  }, [highlightedLines]);

  const copyCode = async () => {
    const text = preRef.current?.innerText ?? '';
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.append(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="code-block">
      <div className="code-block-toolbar">
        <span>{filename ?? language ?? 'code'}</span>
        <button type="button" onClick={copyCode}>{copied ? '복사됨' : '복사'}</button>
      </div>
      <pre
        {...props}
        ref={preRef}
        className={`${className ?? ''}${collapsible && !expanded ? ' is-collapsed' : ''}`.trim()}
      >
        {children}
      </pre>
      {collapsible ? (
        <button className="code-block-toggle" type="button" onClick={() => setExpanded((value) => !value)}>
          {expanded ? '코드 접기' : '전체 코드 보기'}
        </button>
      ) : null}
    </div>
  );
}
