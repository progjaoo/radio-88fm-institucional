const requiredOrigins = [
  'VITE_PROGRAMMING_API_URL', 'VITE_GESTAO_OUVINTES_API_URL',
  'ACCOUNT88_API_URL', 'LISTENER_ACCOUNT_API_URL',
];
if (process.env.VERCEL_ENV !== 'preview' || process.env.TEAM_PREVIEW_ENABLED !== 'true') {
  throw new Error('This team-preview branch requires explicit Preview configuration.');
}
for (const key of requiredOrigins) {
  if (process.env[key] !== 'https://radio88-equipe-api.vercel.app') {
    throw new Error(`${key} must point only to the integrated team-preview API.`);
  }
}
if (!process.env.VITE_ACCOUNT88_CLERK_PUBLISHABLE_KEY?.startsWith('pk_test_') ||
    !process.env.LISTENER_WEB_PROXY_SECRET ||
    process.env.FEED_NAMESPACE !== 'preview/radio-88') {
  throw new Error('Development identity, private proxy secret and Preview Feed are required.');
}
console.log('Team-preview build isolation verified.');
