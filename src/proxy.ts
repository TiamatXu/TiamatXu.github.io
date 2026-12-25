import { createI18nMiddleware } from 'fumadocs-core/i18n/middleware';
import { i18n } from './lib/i18n';

export const proxy = createI18nMiddleware(i18n);

export const config = { matcher: ['/((?!_next/|api/|.*\\..*).*)'] };
