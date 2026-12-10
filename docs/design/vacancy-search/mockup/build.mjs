import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const bundle = await build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  jsx: 'automatic',
  loader: { '.md': 'text' },
  define: { 'process.env.NODE_ENV': '"production"' },
});
const script = bundle.outputFiles[0].text.replaceAll('</script', '<\\/script');
const styles = readFileSync('node_modules/@mantine/core/styles.css', 'utf8');
writeFileSync(
  process.argv[2] ?? 'vacancy-search.html',
  `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Поиск вакансий: дизайн</title><style>${styles}</style></head><body><div id="root"></div><script>${script}</script></body></html>`,
);
