import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';

export interface ContentNode {
  type: string; value?: string; depth?: number; lang?: string; url?: string;
  name?: string; children?: ContentNode[];
  attributes?: { type: string; name?: string; value?: unknown }[];
  position?: { start: { line: number } };
}

export const sha256 = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');

export function filesIn(dir: string, extension: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesIn(path, extension) : entry.name.endsWith(extension) ? [path] : [];
  }).sort();
}

export function parseContent(text: string, mdx = true) {
  const parsed = matter(text);
  const processor = unified().use(remarkParse).use(remarkGfm);
  if (mdx) processor.use(remarkMdx);
  return { ...parsed, tree: processor.parse(parsed.content) as ContentNode };
}

export function walk(node: ContentNode, visitor: (node: ContentNode) => void) {
  visitor(node);
  node.children?.forEach((child) => walk(child, visitor));
}

export function proseFingerprint(tree: ContentNode): string {
  const text: string[] = [];
  function collect(node: ContentNode) {
    if (node.type === 'code' || node.type === 'html' || node.type === 'mdxjsEsm' || (node.type === 'heading' && node.depth === 1)) return;
    if (node.type === 'text' || node.type === 'inlineCode') text.push(node.value ?? '');
    node.children?.forEach(collect);
  }
  collect(tree);
  return sha256(text.join(' ').replace(/\s+/g, ' ').trim());
}

export function codeFingerprints(tree: ContentNode) {
  const codes: { language: string; sha256: string }[] = [];
  walk(tree, (node) => {
    if (node.type === 'code') codes.push({ language: node.lang ?? '', sha256: sha256(node.value ?? '') });
  });
  return codes;
}

export function readMdx(path: string) { return parseContent(readFileSync(path, 'utf8')); }

export function assertReactContent(tree: ContentNode, path = 'MDX') {
  walk(tree, (node) => {
    if (node.type === 'mdxjsEsm' && /\.vue['"]/.test(node.value ?? '')) throw new Error(`${path}: Vue component import`);
    if (node.type !== 'mdxJsxFlowElement' && node.type !== 'mdxJsxTextElement') return;
    if (node.name === 'script' || node.name === 'template') throw new Error(`${path}: Vue setup markup`);
    for (const attribute of node.attributes ?? []) {
      if (/^(?:v-|:|@)/.test(attribute.name ?? '')) throw new Error(`${path}: Vue directive ${attribute.name}`);
      if (attribute.name === 'style' && typeof attribute.value === 'string') throw new Error(`${path}: HTML style must be a React style object`);
    }
  });
}
