'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { chunkKey } = require('../node/harness');
const { platformKey } = require('../node/platform');

test('platform keys cover Windows, Linux, and both macOS architectures', () => {
  assert.equal(platformKey('win32', 'x64'), 'windows-x86_64');
  assert.equal(platformKey('linux', 'x64'), 'linux-x86_64');
  assert.equal(platformKey('darwin', 'x64'), 'macos-x86_64');
  assert.equal(platformKey('darwin', 'arm64'), 'macos-aarch64');
});

test('chunkKey matches the protocol hash for short and large inputs', () => {
  for (const source of ['hello', 'a'.repeat(1_000_000), '\0\xffsample']) {
    const bytes = Buffer.from(source, 'latin1');
    let hash = 0;
    for (const byte of bytes) hash = (hash * 31 + byte) % 0x80000000;
    assert.equal(chunkKey(source), `${bytes.length}_${hash}`);
  }
});
