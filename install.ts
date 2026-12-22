#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

const args: string[] = process.argv.slice(2);

let customPath: string | null = null;

function printHelp(): void {
  console.log(`
Usage: paper-orchestra [options]

Options:
  --path, -p <dir>   Install directly into a custom skill directory
  --help, -h         Show this help message
`);
}

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '--path' || arg === '-p') {
    customPath = args[++i] ?? null;
  } else if (arg === '--help' || arg === '-h') {
    printHelp();
    process.exit(0);
  }
}

const skillTargetDir: string = customPath
  ? path.resolve(customPath)
  : path.join(os.homedir(), '.claude', 'skills', 'paper-orchestra');

const srcDir: string = __dirname;
const runtimeFiles: readonly string[] = [
  'SKILL.md',
  'reference.md',
  'draft_store.py',
  'workflow-template.js',
];

console.log(`\x1b[36m🎼 Installing PaperOrchestra skill for Claude Code...\x1b[0m`);
console.log(`\x1b[90mTarget skill directory: ${skillTargetDir}\x1b[0m\n`);

fs.mkdirSync(skillTargetDir, { recursive: true });

for (const file of runtimeFiles) {
  const src = path.join(srcDir, file);
  const dest = path.join(skillTargetDir, file);
  if (!fs.existsSync(src)) {
    console.error(`\x1b[31m✖ Error: source file not found at ${src}\x1b[0m`);
    process.exit(1);
  }
  fs.copyFileSync(src, dest);
  console.log(`\x1b[32m✔ Installed ${file}\x1b[0m`);
}

console.log(`\n\x1b[32m✨ Clean installation complete! (Zero bloat, no .git or doc clutter)\x1b[0m`);
console.log(`\x1b[33m👉 Tip:\x1b[0m Stage 3/4 storyline checks also use storyline-review if installed.`);
console.log(`\x1b[36m👉 Run '/reload-plugins' in Claude Code to start using /paper-orchestra.\x1b[0m\n`);
