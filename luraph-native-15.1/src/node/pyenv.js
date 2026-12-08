'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let _cachedPython = null;
let _cachedPyPy;

function getPythonBin() {
  if (_cachedPython) return _cachedPython;
  if (process.env.PYTHON_BIN) {
    _cachedPython = process.env.PYTHON_BIN;
    return _cachedPython;
  }
  const candidates = process.platform === 'win32'
    ? ['python', 'py', 'python3']
    : ['python3', 'python'];

  for (const cmd of candidates) {
    try {
      execFileSync(cmd, ['--version'], { stdio: 'ignore' });
      _cachedPython = cmd;
      return cmd;
    } catch {}
  }
  throw new Error('Python not found. Please install Python 3.10+ or set the PYTHON_BIN environment variable.');
}

function getPyPyBin() {
  if (_cachedPyPy !== undefined) return _cachedPyPy;
  if (process.env.DEOB_PYPY) {
    _cachedPyPy = process.env.DEOB_PYPY;
    return _cachedPyPy;
  }

  const names = process.platform === 'win32' ? ['pypy3.exe', 'pypy.exe'] : ['pypy3', 'pypy'];
  for (const dir of (process.env.PATH || '').split(path.delimiter)) {
    for (const name of names) {
      const candidate = path.join(dir, name);
      if (!fs.existsSync(candidate)) continue;
      try {
        execFileSync(candidate, ['-c', 'import platform; assert platform.python_implementation() == "PyPy"'], { stdio: 'ignore' });
        _cachedPyPy = candidate;
        return candidate;
      } catch {}
    }
  }
  _cachedPyPy = null;
  return null;
}

module.exports = { getPythonBin, getPyPyBin };
