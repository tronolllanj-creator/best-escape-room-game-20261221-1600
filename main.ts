import { mkdirSync, cpSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

try {
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

  mkdirSync(outputDir, { recursive: true });

  cpSync(resolve(__dirname, 'game'), resolve(outputDir, 'game'), { recursive: true });
  cpSync(resolve(__dirname, 'screenshots'), resolve(outputDir, 'screenshots'), { recursive: true });

  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000
  });

  writeFileSync(resolve(outputDir, 'dossier.json'), dossier, 'utf-8');

  console.log('Dossier successfully written.');
} catch (error) {
  console.error(error);
  process.exit(1);
}
