import { spawnSync } from 'node:child_process';
const checks = [
  ['scripts/build.mjs'],
  ['scripts/validate-artifact.mjs'],
  ['scripts/check-behaviour.mjs'],
  ['scripts/check-reader-features.mjs'],
  ['scripts/check-theme.mjs'],
  ['scripts/check-look.mjs'],
  ['scripts/check-stillhet.mjs'],
  ['scripts/check-cloudflare.mjs'],
  ['scripts/check-mcp.mjs'],
  ['scripts/check-deep-dive.mjs'],
  ['scripts/check-bridge.mjs'],
  ['scripts/check-archive.mjs'],
  ['scripts/check-languages.mjs'],
  ['scripts/check-topics.mjs'],
  ['--test', 'worker/comparison.test.mjs']
];
for (const args of checks) {
  const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
