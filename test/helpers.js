import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

/** A fresh empty data directory (the real one is /data, read-only elsewhere). */
export const tempDir = () => mkdtemp(path.join(tmpdir(), 'eon-'));
