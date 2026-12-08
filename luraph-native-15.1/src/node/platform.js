'use strict';

const path = require('path');

const OS_NAMES = { win32: 'windows', windows: 'windows', darwin: 'macos', macos: 'macos', linux: 'linux' };
const ARCH_NAMES = {
  x64: 'x86_64',
  amd64: 'x86_64',
  x86_64: 'x86_64',
  arm64: 'aarch64',
  aarch64: 'aarch64',
};

function platformKey(platform = process.platform, arch = process.arch) {
  const osName = OS_NAMES[platform];
  const archName = ARCH_NAMES[String(arch).toLowerCase()];
  if (!osName || !archName) {
    throw new Error(`Unsupported runtime platform: ${platform}/${arch}`);
  }
  return `${osName}-${archName}`;
}

function platformBinDir(sourceRoot) {
  return path.join(sourceRoot, 'bin', platformKey());
}

module.exports = { platformKey, platformBinDir };
