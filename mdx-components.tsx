import type { ComponentPropsWithoutRef } from 'react';
import Link from 'next/link';
import { highlight } from 'sugar-high';

import CodeBlock from '@/components/CodeBlock';
import PostImage from '@/components/PostImage';
import { resolvePostImageSource } from '@/content/post-assets';

type HeadingProps = ComponentPropsWithoutRef<'h1'>;
type AnchorProps = ComponentPropsWithoutRef<'a'>;
type ImageProps = ComponentPropsWithoutRef<'img'>;

const components = {
  h1: (props: HeadingProps) => <h1 className="font-medium pt-12 mb-0" {...props} />,
  h2: (props: HeadingProps) => <h2 className="text-gray-800 dark:text-zinc-200 font-medium mt-8 mb-3" {...props} />,
  h3: (props: HeadingProps) => <h3 className="text-gray-800 dark:text-zinc-200 font-medium mt-8 mb-3" {...props} />,
  h4: (props: HeadingProps) => <h4 className="font-medium" {...props} />,
  p: (props: ComponentPropsWithoutRef<'p'>) => <p className="text-gray-800 dark:text-zinc-300 leading-snug" {...props} />,
  ol: (props: ComponentPropsWithoutRef<'ol'>) => <ol className="text-gray-800 dark:text-zinc-300 list-decimal pl-5 space-y-2" {...props} />,
  ul: (props: ComponentPropsWithoutRef<'ul'>) => <ul className="text-gray-800 dark:text-zinc-300 list-disc pl-5 space-y-1" {...props} />,
  li: (props: ComponentPropsWithoutRef<'li'>) => <li className="pl-1" {...props} />,
  em: (props: ComponentPropsWithoutRef<'em'>) => <em className="font-medium" {...props} />,
  strong: (props: ComponentPropsWithoutRef<'strong'>) => <strong className="font-medium" {...props} />,
  a: ({ href, children, ...props }: AnchorProps) => {
    const className = 'text-blue-500 hover:text-blue-700 dark:text-gray-400 hover:dark:text-gray-300 dark:underline dark:underline-offset-2 dark:decoration-gray-800';
    if (href?.startsWith('/')) return <Link href={href} className={className} {...props}>{children}</Link>;
    if (href?.startsWith('#')) return <a href={href} className={className} {...props}>{children}</a>;
    return <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...props}>{children}</a>;
  },
  img: ({ src, ...props }: ImageProps) => (
    <PostImage src={typeof src === 'string' ? resolvePostImageSource(src) : undefined} {...props} />
  ),
  pre: CodeBlock,
  code: ({ children, ...props }: ComponentPropsWithoutRef<'code'>) => {
    const codeHTML = highlight(children as string);
    return <code dangerouslySetInnerHTML={{ __html: codeHTML }} {...props} />;
  },
  blockquote: (props: ComponentPropsWithoutRef<'blockquote'>) => <blockquote className="ml-[0.075em] border-l-3 border-gray-300 pl-4 text-gray-700 dark:border-zinc-600 dark:text-zinc-300" {...props} />,
};

declare global { type MDXProvidedComponents = typeof components; }
export function useMDXComponents(): MDXProvidedComponents { return components; }
