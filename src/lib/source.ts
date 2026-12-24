import { docs } from '../../.source/server';
import { loader } from 'fumadocs-core/source';

export const source = loader({
  baseUrl: '/notes',
  source: docs.toFumadocsSource(),
  pageTree: { generateFallback: false },
});
