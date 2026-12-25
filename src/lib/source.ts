import { docs } from '../../.source/server';
import { i18n, localized } from './i18n';
import { loader } from 'fumadocs-core/source';

export const source = loader({
  baseUrl: '/notes',
  i18n,
  plugins: [{
    name: 'localize-sidebar-links',
    transformPageTree: {
      file(node) {
        if (this.locale === 'en') node.url = localized(node.url, 'en');
        return node;
      },
    },
  }],
  source: docs.toFumadocsSource(),
  pageTree: { generateFallback: false },
});
