// Reconstruct local Compose without printing credentials from running containers.
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const root = process.cwd();
const dir = path.join(root, 'local-dev/plan029-rollout');
const containers = JSON.parse(fs.readFileSync(path.join(dir, 'containers-before.private.json')));
const services = {};
const previous = {};
for (const name of ['api', 'panel', 'institutional']) {
  const c = containers.find(c => c.Name === `/radio88-feed-${name}-1`);
  const environment = Object.fromEntries(c.Config.Env.map(value => {
    const i = value.indexOf('='); return [value.slice(0, i), value.slice(i + 1)];
  }));
  const service = {
    image: c.Config.Image, environment, restart: 'unless-stopped',
    command: c.Config.Cmd,
    ports: Object.entries(c.HostConfig.PortBindings).flatMap(([target, bindings]) =>
      bindings.map(b => `${b.HostIp || '127.0.0.1'}:${b.HostPort}:${target.split('/')[0]}`)),
    volumes: c.Mounts.map(m => ({ type: m.Type, source: m.Type === 'volume' ? m.Name : m.Source, target: m.Destination, read_only: !m.RW })),
    ...(c.Config.Healthcheck && { healthcheck: { test: c.Config.Healthcheck.Test, interval: '15s', timeout: '5s', retries: 12 } }),
  };
  previous[name] = structuredClone(service);
  service.image = `radio88-feed-${name}:plan029-local`;
  if (name === 'api') {
    delete service.environment.VERCEL_ENV;
    service.environment.MUSIC_REQUESTS_ENABLED = 'true';
    service.environment.CRON_SECRET ||= randomBytes(32).toString('hex');
    service.command = ['node', 'dist/src/server.js'];
    service.build = { context: '/Users/joaomvalente/.codex/worktrees/feed-production-security/gestao/api-ouvintes' };
  } else if (name === 'panel') {
    service.build = { context: '/Users/joaomvalente/.codex/worktrees/feed-production-security/gestao/painel-adm', args: { VITE_CADASTROS_API_URL: 'http://127.0.0.1:3012', VITE_LISTENER_ACCOUNTS_ENABLED: 'true' } };
  } else {
    service.environment.VITE_MUSIC_REQUESTS_ENABLED = 'true';
    service.build = { context: root, dockerfile: 'Dockerfile.feed-preview', args: Object.fromEntries(Object.entries(environment).filter(([k]) => k.startsWith('VITE_') || ['FEED_RELEASE_BASE_URL', 'FEED_NAMESPACE', 'FEED_PREVIEW_IMAGE_ID'].includes(k))) };
    service.build.args.VITE_MUSIC_REQUESTS_ENABLED = 'true';
  }
  services[name] = service;
}
services['music-request-retention'] = {
  image: services.api.image,
  restart: 'unless-stopped',
  environment: { CRON_SECRET: services.api.environment.CRON_SECRET },
  command: ['node', '-e', `
    async function tick() {
      try {
        const r = await fetch('http://api:3010/api/cron/music-request-retention', {
          headers: { Authorization: 'Bearer ' + process.env.CRON_SECRET },
          signal: AbortSignal.timeout(10000)
        });
        console.log('Music retention HTTP', r.status);
        setTimeout(tick, r.ok ? 86400000 : 300000);
      } catch { console.error('Music retention unavailable'); setTimeout(tick, 300000); }
    }
    tick();
  `],
};
for (const [filename, entries] of [['compose.private.json', services], ['rollback.private.json', previous]]) {
  const config = { name: 'radio88-feed', services: entries, volumes: {}, networks: { default: { external: true, name: 'radio88-feed_default' } } };
  for (const s of Object.values(entries)) for (const v of s.volumes || []) if (v.type === 'volume') config.volumes[v.source] = { external: true, name: v.source };
  fs.writeFileSync(path.join(dir, filename), JSON.stringify(config, null, 2), { mode: 0o600 });
}
console.log('Private rollout and rollback manifests prepared; no credentials printed.');
