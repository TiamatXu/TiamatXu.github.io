export const standalonePages = {
  home: {
    url: '/', file: 'src/app/[lang]/(site)/page.tsx', originalContent: 'content/site/index.mdx',
    title: 'Tiamat 个人网站', metadata: { page: true, title: 'Tiamat 个人网站' }, body: '',
  },
  author: {
    url: '/about/author', file: 'src/app/[lang]/(site)/about/author/page.tsx', originalContent: 'content/docs/about/author.mdx',
    title: '关于作者', metadata: { page: true, title: '关于作者' }, body: '关于作者',
  },
  website: {
    url: '/about/website', file: 'src/app/[lang]/(site)/about/website/page.tsx', originalContent: 'content/docs/about/website.mdx',
    title: '关于本站', metadata: { page: true, title: '关于本站' }, body: '关于本站',
  },
  bashBuilder: {
    url: '/bash-builder', file: 'src/app/[lang]/(site)/bash-builder/page.tsx', originalContent: 'content/docs/bash-builder/index.mdx',
    title: 'Linux Bash Builder', metadata: { page: true, title: 'Linux Bash Builder', footer: true, full: true }, body: '',
  },
  contributionGraph: {
    url: '/project/contribution-graph', file: 'src/app/[lang]/(site)/project/contribution-graph/page.tsx', originalContent: 'content/docs/project/contribution-graph/index.mdx',
    title: 'GitHub 贡献图组件', metadata: { page: true, footer: true }, body: '',
  },
} as const;
