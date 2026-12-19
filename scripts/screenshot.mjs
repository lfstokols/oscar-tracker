// Screenshot pages of the running dev app (start it with scripts/dev_up.sh).
//
//   node scripts/screenshot.mjs [path ...] [options]
//
//   path               app path(s) to capture, default "/"
//   --login EMAIL      log in first, as a seeded user (carol@example.com, grace@example.com)
//   --sizes LIST       comma list of mobile,tablet,desktop or WIDTHxHEIGHT; default mobile,desktop
//   --full             capture the whole scrollable page, not just the viewport
//   --out DIR          where to write PNGs; default var/screenshots
//   --wait MS          extra settle time after loading finishes; default 300
//   --base URL         app URL; default http://localhost:$VITE_PORT from .env
//
// Prints each PNG path, plus any page errors or failed /api requests it saw.
//
// Uses Playwright's own Chromium if it is installed (npx playwright install chromium),
// else the system Google Chrome. Plain `google-chrome --headless --screenshot` hangs on
// the Vite dev server, whose live-reload socket never lets the page go idle.
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {chromium} from 'playwright';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SIZES = {
  mobile: {width: 412, height: 900},
  tablet: {width: 820, height: 1100},
  desktop: {width: 1440, height: 900},
};

const {values: opts, positionals} = parseArgs({
  allowPositionals: true,
  options: {
    login: {type: 'string'},
    sizes: {type: 'string', default: 'mobile,desktop'},
    full: {type: 'boolean', default: false},
    out: {type: 'string', default: join(ROOT, 'var', 'screenshots')},
    wait: {type: 'string', default: '300'},
    base: {type: 'string'},
  },
});

function readEnvVar(name) {
  const envFile = join(ROOT, '.env');
  if (!existsSync(envFile)) return undefined;
  const line = readFileSync(envFile, 'utf8')
    .split('\n')
    .findLast(l => l.startsWith(`${name}=`));
  return line
    ?.slice(name.length + 1)
    .replace(/["']/g, '')
    .trim();
}

function parseSize(name) {
  if (SIZES[name]) return {name, ...SIZES[name]};
  const m = /^(\d+)x(\d+)$/.exec(name);
  if (!m) throw new Error(`Unknown size "${name}"`);
  return {name, width: Number(m[1]), height: Number(m[2])};
}

async function launch() {
  try {
    return await chromium.launch();
  } catch {
    try {
      return await chromium.launch({channel: 'chrome'});
    } catch {
      throw new Error(
        'No browser found: run `npx playwright install chromium` or install Google Chrome.',
      );
    }
  }
}

async function logIn(context, base, email) {
  const code = execFileSync(
    'poetry',
    ['run', 'python', 'scripts/dev_login_code.py', email],
    {cwd: ROOT, encoding: 'utf8'},
  ).trim();
  const res = await context.request.post(`${base}/api/auth/verify`, {
    data: {email, code},
  });
  if (!res.ok()) {
    throw new Error(
      `Login as ${email} failed: ${res.status()} ${await res.text()}`,
    );
  }
}

async function settle(page, extraMs) {
  await page.waitForLoadState('networkidle', {timeout: 15000}).catch(() => {});
  // Suspense fallbacks and spinners: wait for them to go (but don't fail if one sticks).
  await page
    .waitForFunction(
      () =>
        !document.querySelector(
          '.MuiSkeleton-root, .MuiCircularProgress-root, .MuiLinearProgress-root',
        ),
      undefined,
      {timeout: 10000},
    )
    .catch(() => console.warn('  (a loading indicator was still showing)'));
  await page.waitForTimeout(extraMs);
}

const base = (
  opts.base ?? `http://localhost:${readEnvVar('VITE_PORT') ?? '8000'}`
).replace(/\/$/, '');
const paths = positionals.length ? positionals : ['/'];
const sizes = opts.sizes.split(',').map(s => parseSize(s.trim()));
mkdirSync(opts.out, {recursive: true});

const browser = await launch();
try {
  for (const size of sizes) {
    const context = await browser.newContext({
      viewport: {width: size.width, height: size.height},
      deviceScaleFactor: 2,
    });
    if (opts.login) await logIn(context, base, opts.login);
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', e => problems.push(`page error: ${e.message}`));
    page.on('response', r => {
      if (r.url().includes('/api/') && r.status() >= 400) {
        problems.push(`${r.status()} ${r.request().method()} ${r.url()}`);
      }
    });

    for (const path of paths) {
      problems.length = 0;
      await page.goto(base + (path.startsWith('/') ? path : `/${path}`));
      await settle(page, Number(opts.wait));
      const slug =
        path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home';
      const file = join(opts.out, `${slug}-${size.name}.png`);
      await page.screenshot({path: file, fullPage: opts.full});
      console.log(file);
      for (const p of problems) console.log(`  ${p}`);
    }
    await context.close();
  }
} finally {
  await browser.close();
}
