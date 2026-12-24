import { defineConfig, defineDocs, frontmatterSchema } from 'fumadocs-mdx/config';
import lastModified from 'fumadocs-mdx/plugins/last-modified';
import { remarkImage } from 'fumadocs-core/mdx-plugins';
import { z } from 'zod';

const schema = frontmatterSchema.extend({
  footer: z.boolean().optional(), editLink: z.boolean().optional(),
  outline: z.union([z.boolean(), z.string()]).optional(), lastUpdated: z.boolean().optional(), full: z.boolean().optional(),
}).passthrough();

export const docs = defineDocs({ dir: 'content/docs', docs: { schema, postprocess: { includeProcessedMarkdown: true } } });
export default defineConfig({
  plugins: [lastModified()],
  mdxOptions: { remarkPlugins: [[remarkImage, { useImport: false }]] },
});
