#!/usr/bin/env node
/**
 * Pah Venture Messaging — Reusable OpenAPI 3.1 Multi-Language SDK Generator
 *
 * Usage:
 *   node scripts/sdks/generate-sdks.mjs --spec scripts/sdks/openapi.json --out ./dist-sdks
 *   node scripts/sdks/generate-sdks.mjs --url https://messaging.pahventure.com/v1/openapi.json --out ./dist-sdks
 *
 * Zero external npm dependencies (requires Node.js 18+).
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildIR } from './lib/ir.mjs';
import { generateTypeScriptSdk } from './lib/gen-typescript.mjs';
import { generatePythonSdk } from './lib/gen-python.mjs';
import { generateGoSdk } from './lib/gen-go.mjs';
import { generateJavaSdk } from './lib/gen-java.mjs';
import { generatePhpSdk } from './lib/gen-php.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  const opts = {
    spec: null,
    url: null,
    out: null,
    langs: ['typescript', 'python', 'go', 'java', 'php'],
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--spec' && argv[i + 1]) {
      opts.spec = argv[++i];
    } else if (a === '--url' && argv[i + 1]) {
      opts.url = argv[++i];
    } else if (a === '--out' && argv[i + 1]) {
      opts.out = argv[++i];
    } else if (a === '--langs' && argv[i + 1]) {
      opts.langs = argv[++i]
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    } else if (a === '--help' || a === '-h') {
      console.log(`Usage: generate-sdks.mjs (--spec <file> | --url <openapi-url>) --out <dir> [--langs typescript,python,go,java,php]`);
      process.exit(0);
    }
  }
  if (!opts.spec && !opts.url) {
    const localSpec = join(__dirname, 'openapi.json');
    const siblingSpec = join(__dirname, '..', 'openapi', 'openapi.json');
    opts.spec = existsSync(localSpec) ? localSpec : siblingSpec;
  }
  if (!opts.out) {
    throw new Error('Missing required argument: --out <dir>');
  }
  return opts;
}

async function loadSpec(opts) {
  if (opts.url) {
    const res = await fetch(opts.url, { headers: { Accept: 'application/json' } });
    if (!res.ok) {
      throw new Error(`Failed to fetch OpenAPI spec from ${opts.url}: HTTP ${res.status}`);
    }
    const text = await res.text();
    return { raw: text, spec: JSON.parse(text), source: opts.url };
  }
  const fullPath = resolve(opts.spec);
  const raw = readFileSync(fullPath, 'utf8');
  return { raw, spec: JSON.parse(raw), source: fullPath };
}

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'target' || entry === 'dist' || entry === '.git') continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

const FORBIDDEN_INTERNAL_TERMS = [
  'durable object',
  'wrangler',
  'argon2id',
  'fts5',
  'cloudflare',
];

const FORBIDDEN_SECRET_PATTERNS = [
  /whsec_[A-Za-z0-9+/=_-]{16,}/,
  /sk_(?:live|test)_[A-Za-z0-9]{16,}/,
  /ghp_[A-Za-z0-9]{20,}/,
];

function verifyNoInternalLeaks(langDirs) {
  const leaks = [];
  for (const dir of langDirs) {
    for (const file of walkFiles(dir)) {
      const raw = readFileSync(file, 'utf8');
      const content = raw.toLowerCase();
      for (const term of FORBIDDEN_INTERNAL_TERMS) {
        if (content.includes(term)) {
          leaks.push(`${file} contains forbidden term "${term}"`);
        }
      }
      for (const rx of FORBIDDEN_SECRET_PATTERNS) {
        if (rx.test(raw)) {
          leaks.push(`${file} matches secret-scanning pattern ${rx}`);
        }
      }
    }
  }
  if (leaks.length > 0) {
    throw new Error(`Internal terminology or secret-pattern leak detected in generated SDKs:\n- ${leaks.join('\n- ')}`);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const outDir = resolve(opts.out);
  mkdirSync(outDir, { recursive: true });

  const { raw, spec, source } = await loadSpec(opts);
  const specSha256 = createHash('sha256').update(raw, 'utf8').digest('hex');
  const ir = buildIR(spec);

  // Write canonical OpenAPI snapshot inside outDir/openapi/openapi.json
  mkdirSync(join(outDir, 'openapi'), { recursive: true });
  writeFileSync(join(outDir, 'openapi', 'openapi.json'), JSON.stringify(spec, null, 2) + '\n', 'utf8');

  const generators = {
    typescript: generateTypeScriptSdk,
    ts: generateTypeScriptSdk,
    python: generatePythonSdk,
    py: generatePythonSdk,
    go: generateGoSdk,
    java: generateJavaSdk,
    php: generatePhpSdk,
  };

  const results = [];
  const seen = new Set();
  for (const lang of opts.langs) {
    const gen = generators[lang];
    if (!gen) throw new Error(`Unsupported language: ${lang}`);
    const canonical = lang === 'ts' ? 'typescript' : lang === 'py' ? 'python' : lang;
    if (seen.has(canonical)) continue;
    seen.add(canonical);
    results.push(gen(ir, outDir));
  }

  verifyNoInternalLeaks(results.map((r) => r.dir));

  const totalOperations = ir.resources.reduce((acc, r) => acc + r.operations.length, 0);
  const manifest = {
    generator: 'pahventure-messaging-sdk-generator/1.0',
    api_title: ir.title,
    api_version: ir.version,
    base_url: ir.baseUrl,
    openapi_sha256: specSha256,
    models_count: ir.models.length,
    resources_count: ir.resources.length,
    operations_count: totalOperations,
    languages: results.map((r) => r.language),
  };
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(
    `[generate-sdks] Generated ${results.length} SDKs (${results.map((r) => r.language).join(', ')}) ` +
      `from ${source} (${ir.models.length} models, ${ir.resources.length} resources, ${totalOperations} operations, sha256=${specSha256.slice(0, 12)}) -> ${outDir}`,
  );
}

main().catch((err) => {
  console.error('[generate-sdks] ERROR:', err?.stack || err);
  process.exit(1);
});
