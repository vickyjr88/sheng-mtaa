// Renders the 1200x630 link-preview images in public/og/ from
// src/seo/sections.json, using a local Chrome in headless mode.
// Run by hand after changing a section's card text: npm run og
// The JPEGs are committed, so CI never needs Chrome.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const { sections } = JSON.parse(readFileSync(join(root, 'src/seo/sections.json'), 'utf8'))
const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const only = process.argv.slice(2)

// The card on the right of each image: a small taste of the section.
const samples = {
  home: { label: 'Neno la siku', term: 'Howdhes', body: "What's up? A greeting among friends." },
  shengs: { label: 'Sheng → English', term: 'Manzi', body: 'A girl, a young woman.' },
  mchongoanos: { label: 'Mchongoano', term: null, body: 'Wewe ni mfupi hadi ukisimama na ukikaa hatuoni tofauti.' },
  riengs: { label: 'Rieng', term: null, body: 'Uko na map? Nimepotea kwa macho yako.' },
  products: { label: 'In the shop', term: 'KSh', body: 'Sneakers and street wear. Pay with M-Pesa.' },
  deals: { label: 'On offer', term: '-20%', body: 'Fresh drip deals, sizes in stock today.' },
  donate: { label: 'Asante', term: 'Chip in', body: 'Every shilling keeps the dictionary free.' },
  download: { label: 'Google Play', term: 'Android', body: 'Sheng words, mchongoano and riengs on the go.' },
  faqs: { label: 'Swali', term: 'Sheng ni nini?', body: 'Kenyan street slang mixing Swahili, English and more.' },
  contact: { label: 'Sema', term: 'Niaje!', body: 'Questions, corrections and partnerships.' },
  about: { label: 'Since day one', term: 'Mtaa', body: 'Built by the community, for the community.' },
  search: { label: 'Tafuta', term: 'Doh?', body: 'Money. Search any word to find out.' },
  terms: { label: 'Sheng Mtaa', term: 'Terms', body: 'The rules for using the site, app and shop.' },
  privacy: { label: 'Sheng Mtaa', term: 'Privacy', body: 'How we handle your information.' },
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function page(section) {
  const { card } = section
  const sample = samples[section.key]
  const chips = card.chips.map((c) => `<span class="chip">${esc(c)}</span>`).join('')
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?display=block&family=Plus+Jakarta+Sans:wght@500;700;800">
<style>
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#fff;
  background:linear-gradient(125deg,#e58619 0%,#c8561c 52%,#0b7a70 100%);position:relative}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.13) 2px,transparent 2px);background-size:28px 28px;
  mask-image:linear-gradient(90deg,transparent 30%,#000 100%)}
.ring{position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.18)}
.wrap{position:absolute;inset:0;padding:64px 72px;display:flex;gap:48px}
.left{flex:1;display:flex;flex-direction:column;min-width:0}
.brand{display:flex;align-items:center;gap:14px;font-weight:800;font-size:30px;letter-spacing:-.5px}
.mark{width:52px;height:52px;border-radius:16px;background:#fff;color:#c8561c;display:grid;place-items:center;font-size:30px;font-weight:800}
.eyebrow{margin-top:auto;font-size:24px;font-weight:700;text-transform:uppercase;letter-spacing:3px;color:#fdeacc}
h1{margin-top:14px;font-size:${card.headline.length > 26 ? 66 : 76}px;line-height:1.02;font-weight:800;letter-spacing:-2px}
.sub{margin-top:20px;font-size:28px;font-weight:500;color:rgba(255,255,255,.9);line-height:1.3}
.chips{margin-top:28px;display:flex;gap:12px;flex-wrap:wrap}
.chip{padding:9px 20px;border-radius:999px;background:rgba(255,255,255,.16);border:1.5px solid rgba(255,255,255,.35);font-size:21px;font-weight:700}
.url{margin-top:auto;font-size:22px;font-weight:700;color:rgba(255,255,255,.85)}
.right{width:360px;display:flex;align-items:center}
.card{width:100%;background:#fcfaf8;color:#1b150e;border-radius:28px;padding:36px 34px;transform:rotate(3deg);
  box-shadow:0 30px 60px rgba(40,15,0,.35)}
.card .label{font-size:18px;font-weight:800;text-transform:uppercase;letter-spacing:2px;color:#0b7a70}
.card .term{margin-top:14px;font-size:48px;font-weight:800;letter-spacing:-1px;color:#d17615;line-height:1.05}
.card .body{margin-top:14px;font-size:25px;font-weight:500;line-height:1.35;color:#2d2720}
.card .bar{margin-top:24px;height:10px;border-radius:5px;width:55%;background:#f3eee7}
.card .bar.b2{margin-top:10px;width:80%}
</style></head><body>
<div class="dots"></div>
<div class="ring" style="width:520px;height:520px;right:-140px;top:-170px"></div>
<div class="ring" style="width:340px;height:340px;right:-60px;bottom:-200px"></div>
<div class="wrap">
  <div class="left">
    <div class="brand"><div class="mark">S</div>Sheng Mtaa</div>
    <div class="eyebrow">${esc(card.eyebrow)}</div>
    <h1>${esc(card.headline)}</h1>
    <div class="sub">${esc(card.sub)}</div>
    ${chips ? `<div class="chips">${chips}</div>` : ''}
    <div class="url" style="margin-top:28px">app.shengmtaa.com</div>
  </div>
  <div class="right"><div class="card">
    <div class="label">${esc(sample.label)}</div>
    ${sample.term ? `<div class="term">${esc(sample.term)}</div>` : ''}
    <div class="body">${esc(sample.body)}</div>
    <div class="bar"></div><div class="bar b2"></div>
  </div></div>
</div></body></html>`
}

const tmp = mkdtempSync(join(tmpdir(), 'og-'))
try {
  for (const section of sections) {
    if (only.length && !only.includes(section.key)) continue
    const html = join(tmp, `${section.key}.html`)
    writeFileSync(html, page(section))
    const png = join(tmp, `${section.key}.png`)
    const out = join(root, 'public/og', `${section.key}.jpg`)
    execFileSync(chrome, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      '--window-size=1200,630', '--virtual-time-budget=8000', `--screenshot=${png}`, `file://${html}`,
    ], { stdio: 'ignore' })
    // JPEG keeps each image near 100 KB: WhatsApp skips large previews.
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', png, '--out', out], { stdio: 'ignore' })
    console.log(`og/${section.key}.jpg`)
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
