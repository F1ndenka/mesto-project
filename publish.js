import ghpages from 'gh-pages';

const repo = process.env.PUBLIC_PAGES_REPO;
if (!/^[\w.-]+\/[\w.-]+$/.test(repo || '')) {
  throw new Error('Укажите отдельный публичный репозиторий PUBLIC_PAGES_REPO в формате owner/repo');
}
await ghpages.publish('dist', {
  repo: 'https://github.com/' + repo + '.git',
  branch: process.env.PUBLIC_PAGES_BRANCH || 'gh-pages'
});
