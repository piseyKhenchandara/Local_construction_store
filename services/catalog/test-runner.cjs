'use strict';

/**
 * Jest launcher.
 *
 * NestJS 12 ships as ESM only. Jest runs test files as CommonJS, and its runtime
 * deliberately disables Node's native `require(esm)` flag, so importing anything
 * from `@nestjs/common` fails unless the VM modules flag is set before Node starts.
 * That flag cannot be set from jest.config.js, and `NODE_OPTIONS=... jest` is not
 * portable across shells, so the flag is passed to a child Node process instead.
 */

const { spawnSync } = require('node:child_process');
const path = require('node:path');

const jestBin = path.join(path.dirname(require.resolve('jest/package.json')), 'bin', 'jest.js');

const result = spawnSync(
  process.execPath,
  ['--experimental-vm-modules', '--no-warnings', jestBin, ...process.argv.slice(2)],
  { stdio: 'inherit' },
);

if (result.error) {
  process.stderr.write(`Failed to start Jest: ${result.error.message}\n`);
  process.exit(1);
}

process.exit(result.status ?? 1);
