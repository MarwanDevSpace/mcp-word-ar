import { execFileSync } from 'node:child_process';

const probeCache = new Map<string, string | null>();

function getCandidates(): string[] {
  // On Windows, prefer 'python' and 'py' first to avoid the Windows Store 'python3.exe' stub (exit 9009).
  if (process.platform === 'win32') {
    return ['python', 'py', 'python3'];
  }
  return ['python3', 'python'];
}

/**
 * Probes installed Python interpreters by actually executing a tiny import check.
 * Avoids broken stubs (such as Microsoft Store python3.exe on Windows) and verifies
 * required modules exist before returning a binary path/command.
 */
export function findWorkingPython(requiredModules: string[] = []): string | null {
  const key = [...requiredModules].sort().join(',');
  if (probeCache.has(key)) {
    return probeCache.get(key) ?? null;
  }

  const checkCode =
    requiredModules.length > 0
      ? requiredModules.map((m) => `import ${m}`).join('; ') + '; print("OK")'
      : 'import sys; print(sys.executable)';

  for (const bin of getCandidates()) {
    try {
      const out = execFileSync(bin, ['-c', checkCode], {
        encoding: 'utf8',
        timeout: 8000,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      if (out && out.trim().length > 0) {
        probeCache.set(key, bin);
        return bin;
      }
    } catch {
      // Candidate missing, stubbed (exit 9009), or lacks required module(s)
    }
  }

  probeCache.set(key, null);
  return null;
}

/**
 * Clears the cached Python probe results (useful in unit tests).
 */
export function resetPythonProbeCache(): void {
  probeCache.clear();
}
