// Runs after `vite build`. Fetches every public word, mchongoano, rieng,
// product and deal from the API and writes, into dist/:
//   - a pre-rendered HTML page per URL (title, description, canonical,
//     social tags, JSON-LD and the content itself), for search engines,
//     AI crawlers and link previews that do not run JavaScript;
//   - sitemap.xml (an index) and one sitemap per kind;
//   - robots.txt, llms.txt and llms-full.txt.
// public/.htaccess serves dist/<path>.html for a request to <path>, so the
// app itself still boots on every page.
//
// On CI a failed fetch fails the build, so a bad API day never deploys a
// site with its pages missing. Locally it warns and carries on.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import * as d from '../src/seo/describe.js'

const root = resolve(import.meta.dirname, '..')
const dist = join(root, 'dist')
const seo = JSON.parse(readFileSync(join(root, 'src/seo/sections.json'), 'utf8'))
const { site } = seo
const ORIGIN = site.origin
// Where each word's indexable page lives (the Rails site); word pages here are canonical to it.
const DICTIONARY_ORIGIN = site.dictionaryOrigin
const API = `${(process.env.VITE_API_BASE_URL || 'https://shengmtaa.com').replace(/\/+$/, '')}/api/private`
const STRICT = Boolean(process.env.CI)
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=net.vitaldigitalmedia.shengmchongoano'
const today = new Date().toISOString().slice(0, 10)

const section = Object.fromEntries(seo.sections.map((s) => [s.key, s]))

// ---------- fetching ----------

async function getJson(path) {
  let lastError
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${API}${path}`, { signal: AbortSignal.timeout(90_000), headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (error) {
      lastError = error
      await new Promise((r) => setTimeout(r, attempt * 2000))
    }
  }
  throw new Error(`GET ${path} failed: ${lastError?.message}`)
}

async function paged(path, key) {
  const items = []
  for (let page = 1; ; page++) {
    const data = await getJson(`${path}?count=1000&page=${page}`)
    items.push(...data[key])
    if (!data.pagination?.next) return items
  }
}

async function load(name, fn) {
  try {
    const value = await fn()
    console.log(`prerender: ${name}: ${Array.isArray(value) ? value.length : 'ok'}`)
    return value
  } catch (error) {
    if (STRICT) throw error
    console.warn(`prerender: skipping ${name} (${error.message})`)
    return null
  }
}

const published = (list) => (list ?? []).filter((x) => !x.status || x.status === 'published')
const safeSegment = (value) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(String(value)) && !String(value).includes('..')

const [shengsRaw, mchongoanosRaw, riengsRaw, productsRaw, dealsRaw, faqs, wordOfTheDay] = await Promise.all([
  load('shengs', () => paged('/shengs', 'shengs')),
  load('mchongoanos', () => paged('/mchongoanos', 'mchongoanos')),
  load('riengs', () => paged('/riengs', 'riengs')),
  load('products', async () => (await getJson('/v2/products')).products),
  load('deals', async () => (await getJson('/v2/deals')).deals),
  load('faqs', () => getJson('/faqs')),
  load('word of the day', async () => (await getJson('/v2/word_of_the_day')).sheng),
])

const byNewest = (a, b) => String(b.created_at ?? '').localeCompare(String(a.created_at ?? ''))
const shengs = published(shengsRaw).filter((s) => s.slug && safeSegment(s.slug) && d.usable(s.meaning))
const shengsAz = [...shengs].sort((a, b) => a.word.localeCompare(b.word, 'en', { sensitivity: 'base' }))
const mchongoanos = published(mchongoanosRaw).filter((m) => d.usable(m.text)).sort(byNewest)
const riengs = published(riengsRaw).filter((r) => d.usable(r.text)).sort(byNewest)
const products = (productsRaw ?? []).filter((p) => p.slug && safeSegment(p.slug))
const deals = (dealsRaw ?? []).filter((x) => x.slug && safeSegment(x.slug))

// ---------- HTML ----------

const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const url = (path) => `${ORIGIN}${path}`
const paragraphs = (text) =>
  String(text ?? '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('')

// Pre-rendered pages load the app through two small files with fixed
// names, /app.js and /app.css, which point at this build's hashed assets.
// A page then only changes when its content does, so a code push uploads
// a handful of files instead of every page again.
const shell = readFileSync(join(dist, 'index.html'), 'utf8')
if (!shell.includes('<!--seo:start-->') || !shell.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html is missing the <!--seo:start--> block or the empty #root')
}
const jsTag = shell.match(/<script type="module" crossorigin src="(\/assets\/[^"]+\.js)"><\/script>/)
const cssTag = shell.match(/<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/)
if (!jsTag || !cssTag) throw new Error('dist/index.html: could not find the entry script and stylesheet')
writeFileSync(join(dist, 'app.js'), `import '${jsTag[1]}'\n`)
writeFileSync(join(dist, 'app.css'), `@import url('${cssTag[1]}');\n`)
const template = shell
  .replace(jsTag[0], '<script type="module" src="/app.js"></script>')
  .replace(cssTag[0], '<link rel="stylesheet" href="/app.css">')

const NAV = [
  ['/shengs', 'Sheng dictionary'],
  ['/mchongoanos', 'Mchongoano'],
  ['/riengs', 'Riengs'],
  ['/products', 'Shop'],
  ['/deals', 'Deals'],
  ['/faqs', 'FAQs'],
  ['/download', 'Get the app'],
]

function breadcrumbs(trail) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(path) })),
  }
}

function crumbsHtml(trail) {
  return `<nav aria-label="Breadcrumb" class="crumbs">${trail
    .map(([name, path], i) => (i === trail.length - 1 ? `<span>${esc(name)}</span>` : `<a href="${path}">${esc(name)}</a>`))
    .join(' › ')}</nav>`
}

const pages = []

// title: the full <title>. jsonLd: schema.org objects for this page.
function page({ path, title, description, image, type = 'website', jsonLd = [], body, trail, canonical }) {
  pages.push({ path, title, description, image, type, jsonLd, body, trail, canonical })
}

function renderPage(p) {
  const fullTitle = p.path === '/' ? p.title : `${p.title} · ${site.name}`
  const description = d.shorten(p.description, 158)
  const image = p.image || `${ORIGIN}/og/home.jpg`
  const head = [
    `<title>${esc(fullTitle)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(p.canonical || url(p.path))}" />`,
    `<meta property="og:type" content="${p.type === 'product' ? 'product' : p.type}" />`,
    `<meta property="og:title" content="${esc(fullTitle)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(p.canonical || url(p.path))}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ')
  const graph = [...p.jsonLd, ...(p.trail ? [breadcrumbs(p.trail)] : [])]
  const ld = graph.length
    ? `<script type="application/ld+json" data-seo>${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>\n  `
    : ''
  const nav = `<header><a href="/" class="brand">${esc(site.name)}</a><nav>${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join(' ')}</nav></header>`
  const footer = `<footer><a href="/about">About</a> <a href="/contact">Contact</a> <a href="/terms">Terms</a> <a href="/privacy">Privacy</a> <a href="/donate">Support us</a></footer>`
  return template
    .replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, head)
    .replace('</head>', `${ld}</head>`)
    .replace(
      '<div id="root"></div>',
      `<div id="root"><div class="prerender">${nav}<main>${p.trail ? crumbsHtml(p.trail) : ''}${p.body}</main>${footer}</div></div>`,
    )
}

function fileFor(path) {
  if (path === '/') return join(dist, '_home.html')
  return join(dist, `${path.replace(/^\//, '')}.html`)
}

// ---------- structured data ----------

const ORG = {
  '@type': 'Organization',
  '@id': `${ORIGIN}/#org`,
  name: site.name,
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/og/home.jpg`,
  sameAs: ['https://shengmtaa.com', 'https://twitter.com/shengmtaa', PLAY_STORE_URL],
}
const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${ORIGIN}/#website`,
  name: site.name,
  url: `${ORIGIN}/`,
  inLanguage: 'en-KE',
  publisher: { '@id': `${ORIGIN}/#org` },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${ORIGIN}/search?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
}
const TERM_SET = {
  '@type': 'DefinedTermSet',
  '@id': `${ORIGIN}/shengs#dictionary`,
  name: 'Sheng Mtaa Sheng dictionary',
  description: 'A community-built dictionary of Sheng, the Kenyan street language.',
  url: url('/shengs'),
  inLanguage: 'en-KE',
}

function shengTerm(s) {
  const term = {
    '@type': 'DefinedTerm',
    '@id': `${url(`/shengs/${s.slug}`)}#term`,
    name: s.word,
    description: d.usable(s.meaning),
    url: `${DICTIONARY_ORIGIN}/shengs/${s.slug}`,
    inDefinedTermSet: { '@id': TERM_SET['@id'] },
  }
  if (d.usable(s.synonyms)) term.alternateName = d.usable(s.synonyms)
  return term
}

// ---------- pages ----------

const sectionPage = (key, { body, jsonLd = [], title } = {}) => {
  const s = section[key]
  page({
    path: s.path,
    title: title ?? s.title,
    description: s.description,
    image: `${ORIGIN}/og/${key}.jpg`,
    jsonLd: [{ '@type': 'WebPage', name: s.title, url: url(s.path), description: s.description, isPartOf: { '@id': `${ORIGIN}/#website` } }, ...jsonLd],
    body: `<h1>${esc(s.title)}</h1><p>${esc(s.description)}</p>${body ?? ''}`,
    trail: s.path === '/' ? null : [['Home', '/'], [s.card.eyebrow === 'Legal' ? s.title : s.card.eyebrow, s.path]],
  })
}

const shengItem = (s) => `<li><a href="/shengs/${s.slug}"><strong>${esc(s.word)}</strong></a>: ${esc(d.shorten(s.meaning, 140))}</li>`
const textItem = (base, x) => `<li><a href="/${base}/${x.id}">${esc(d.shorten(x.text, 180))}</a></li>`

// Home
// A fixed heading for the site; the word of the day changes daily and stays an h2 below it.
const HOME_H1 = 'Sheng Mtaa: Sheng dictionary and mchongoano'
{
  const wotd = wordOfTheDay && wordOfTheDay.slug
    ? `<section><h2>Neno la siku (word of the day): ${esc(wordOfTheDay.word)}</h2><p><strong>${esc(wordOfTheDay.word)}</strong> means: ${esc(wordOfTheDay.meaning)}</p>${d.usable(wordOfTheDay.use) ? `<p>Example: ${esc(wordOfTheDay.use)}</p>` : ''}<p><a href="/shengs/${wordOfTheDay.slug}">More about ${esc(wordOfTheDay.word)}</a></p></section>`
    : ''
  const s = section.home
  page({
    path: '/',
    title: s.title,
    description: s.description,
    image: `${ORIGIN}/og/home.jpg`,
    jsonLd: [ORG, WEBSITE],
    body: `<h1>${esc(HOME_H1)}</h1><p>${esc(s.description)}</p>
<p>Sheng is the street language of Nairobi and urban Kenya. It mixes Swahili and English with words from Kikuyu, Luo, Luhya and more, and changes fast. Sheng Mtaa collects ${shengs.length.toLocaleString('en-US')} Sheng words with meanings, examples and origins, written by the people who speak it.</p>
${wotd}
<section><h2>Fresh Sheng words</h2><ul>${[...shengs].sort(byNewest).slice(0, 20).map(shengItem).join('')}</ul><p><a href="/shengs">Browse the Sheng dictionary</a></p></section>
<section><h2>Mchongoano</h2><ul>${mchongoanos.slice(0, 5).map((m) => textItem('mchongoanos', m)).join('')}</ul><p><a href="/mchongoanos">More mchongoano</a></p></section>
<section><h2>Riengs</h2><ul>${riengs.slice(0, 5).map((r) => textItem('riengs', r)).join('')}</ul><p><a href="/riengs">More riengs</a></p></section>`,
  })
}

// Sheng dictionary
sectionPage('shengs', {
  jsonLd: [{ ...TERM_SET, hasDefinedTerm: [...shengs].sort(byNewest).slice(0, 100).map((s) => ({ '@id': `${url(`/shengs/${s.slug}`)}#term` })) }],
  body: `<p>${shengs.length.toLocaleString('en-US')} words so far. The newest are below; every word is listed in <a href="/llms-full.txt">llms-full.txt</a>.</p>
<h2>Newest Sheng words</h2><ul>${[...shengs].sort(byNewest).slice(0, 200).map(shengItem).join('')}</ul>`,
})

const field = (label, value) => (d.usable(value) ? `<h2>${label}</h2><p>${esc(d.usable(value))}</p>` : '')

shengsAz.forEach((s, i) => {
  const path = `/shengs/${s.slug}`
  const related = [...shengsAz.slice(Math.max(0, i - 3), i), ...shengsAz.slice(i + 1, i + 4)]
  page({
    path,
    title: d.shengTitle(s),
    description: d.shengDescription(s),
    image: `${ORIGIN}/og/shengs.jpg`,
    type: 'article',
    // The same word's page on shengmtaa.com is the one to index; this copy points at it.
    canonical: `${DICTIONARY_ORIGIN}${path}`,
    trail: [['Home', '/'], ['Sheng dictionary', '/shengs'], [s.word, path]],
    jsonLd: [
      shengTerm(s),
      { ...TERM_SET, hasDefinedTerm: undefined },
      {
        '@type': 'WebPage',
        '@id': `${url(path)}#page`,
        url: `${DICTIONARY_ORIGIN}${path}`,
        name: d.shengTitle(s),
        description: d.shengDescription(s),
        about: { '@id': `${url(path)}#term` },
        datePublished: s.created_at,
        dateModified: s.updated_at,
        isPartOf: { '@id': `${ORIGIN}/#website` },
      },
    ],
    body: `<article><h1>${esc(s.word)}</h1>${d.usable(s.pronounciation) ? `<p><em>${esc(d.usable(s.pronounciation))}</em></p>` : ''}
<h2>What does ${esc(s.word)} mean in Sheng?</h2><p><strong>${esc(s.word)}</strong> means: ${esc(d.usable(s.meaning))}</p>
${field(`How to use ${esc(s.word)} in a sentence`, s.use)}${field('Synonyms', s.synonyms)}${field('Related words', s.relate)}${field('Variations', s.variation)}${field('Origin', s.origin)}${field('History', s.history)}${field('Period', s.period)}${field('Note', s.clarification)}
</article><section><h2>Nearby Sheng words</h2><ul>${related.map(shengItem).join('')}</ul></section>`,
  })
})

// Mchongoano and riengs
function textKind(key, base, list, title, description, label) {
  sectionPage(key, {
    body: `<ul>${list.map((x) => textItem(base, x)).join('')}</ul>`,
    jsonLd: [{ '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.slice(0, 100).map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: url(`/${base}/${x.id}`) })) }],
  })
  list.forEach((x, i) => {
    const path = `/${base}/${x.id}`
    const nearby = list.slice(Math.max(0, i - 2), i).concat(list.slice(i + 1, i + 4))
    page({
      path,
      title: title(x),
      description: description(x),
      image: `${ORIGIN}/og/${key}.jpg`,
      type: 'article',
      trail: [['Home', '/'], [label, `/${base}`], [d.shorten(x.text, 40), path]],
      jsonLd: [{
        '@type': 'CreativeWork',
        '@id': `${url(path)}#work`,
        url: url(path),
        text: d.usable(x.text),
        genre: key === 'mchongoanos' ? 'Humor' : 'Pick-up line',
        inLanguage: 'sw-KE',
        datePublished: x.created_at,
        dateModified: x.updated_at,
        isPartOf: { '@id': `${ORIGIN}/#website` },
      }],
      body: `<article><h1>${esc(label)} #${x.id}</h1><blockquote>${paragraphs(x.text)}</blockquote></article><section><h2>More ${esc(label.toLowerCase())}</h2><ul>${nearby.map((n) => textItem(base, n)).join('')}</ul></section>`,
    })
  })
}
textKind('mchongoanos', 'mchongoanos', mchongoanos, d.mchongoanoTitle, d.mchongoanoDescription, 'Mchongoano')
textKind('riengs', 'riengs', riengs, d.riengTitle, d.riengDescription, 'Riengs')

// Shop
// Out-of-stock items can still be ordered (sourced on demand).
const availability = (inStock) => `https://schema.org/${inStock ? 'InStock' : 'BackOrder'}`
sectionPage('products', {
  body: `<ul>${products.map((p) => `<li><a href="/products/${p.slug}">${esc(p.name)}</a>${d.formatKsh(p.price) ? `: ${d.formatKsh(p.price)}` : ''}</li>`).join('')}</ul>`,
})
for (const p of products) {
  const path = `/products/${p.slug}`
  const price = Number(p.price)
  page({
    path,
    title: d.productTitle(p),
    description: d.productDescription(p),
    image: p.image_urls?.[0] || `${ORIGIN}/og/products.jpg`,
    type: 'product',
    trail: [['Home', '/'], ['Shop', '/products'], [p.name, path]],
    jsonLd: [{
      '@type': 'Product',
      '@id': `${url(path)}#product`,
      name: p.name,
      description: d.usable(p.description) ?? undefined,
      image: p.image_urls?.length ? p.image_urls : undefined,
      brand: d.usable(p.brand) ? { '@type': 'Brand', name: d.usable(p.brand) } : undefined,
      category: d.usable(p.category_name) ?? undefined,
      sku: String(p.id),
      url: url(path),
      offers: Number.isFinite(price) ? {
        '@type': 'Offer',
        url: url(path),
        price: price.toFixed(2),
        priceCurrency: 'KES',
        availability: availability(p.in_stock !== false),
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@id': `${ORIGIN}/#org` },
      } : undefined,
    }],
    body: `<article><h1>${esc(p.name)}</h1>${p.image_urls?.[0] ? `<img src="${esc(p.image_urls[0])}" alt="${esc(p.name)}" width="480" height="480" loading="lazy">` : ''}
<p><strong>${esc(d.formatKsh(p.price) ?? '')}</strong>${d.usable(p.brand) ? ` · ${esc(p.brand)}` : ''}${d.usable(p.category_name) ? ` · ${esc(p.category_name)}` : ''} · ${p.in_stock === false ? 'Available to order' : 'In stock'}</p>
${paragraphs(p.description)}<p>Pay with M-Pesa or card. Delivery across Kenya.</p></article>`,
  })
}

// Deals
sectionPage('deals', {
  body: `<ul>${deals.map((x) => `<li><a href="/deals/${x.slug}">${esc(x.title)}</a>${x.price ? `: ${esc(x.price)}` : ''}</li>`).join('')}</ul>`,
})
for (const x of deals) {
  const path = `/deals/${x.slug}`
  const image = x.image_urls?.[0] || x.image_link
  page({
    path,
    title: d.dealTitle(x),
    description: d.dealDescription(x),
    image: image || `${ORIGIN}/og/deals.jpg`,
    type: 'product',
    trail: [['Home', '/'], ['Deals', '/deals'], [x.title, path]],
    jsonLd: [{
      '@type': 'Product',
      '@id': `${url(path)}#product`,
      name: x.title,
      description: d.usable(x.description) ?? d.dealDescription(x),
      image: x.image_urls?.length ? x.image_urls : image ? [image] : undefined,
      brand: d.usable(x.brand) ? { '@type': 'Brand', name: d.usable(x.brand) } : undefined,
      category: x.category?.name ?? undefined,
      url: url(path),
      offers: Number.isFinite(x.price_from) ? {
        '@type': 'Offer',
        url: x.link || url(path),
        price: Number(x.price_from).toFixed(2),
        priceCurrency: 'KES',
        availability: availability(x.in_stock !== false),
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@type': 'Organization', name: 'Drip Emporium', url: 'https://dripemporium.store' },
      } : undefined,
    }],
    body: `<article><h1>${esc(x.title)}</h1>${image ? `<img src="${esc(image)}" alt="${esc(x.title)}" width="480" height="480" loading="lazy">` : ''}
<p><strong>${esc(x.price ?? '')}</strong>${x.was_price_formatted ? ` (was ${esc(x.was_price_formatted)})` : ''}${x.offer_label ? ` · ${esc(x.offer_label)}` : ''}</p>
${x.sizes_in_stock?.length ? `<p>Sizes in stock: ${esc(x.sizes_in_stock.join(', '))}</p>` : ''}${paragraphs(x.description)}
${x.link ? `<p><a href="${esc(x.link)}" rel="nofollow sponsored">Buy at Drip Emporium</a></p>` : ''}</article>`,
  })
}

// FAQs
sectionPage('faqs', {
  jsonLd: faqs?.length ? [{
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.title, acceptedAnswer: { '@type': 'Answer', text: f.body } })),
  }] : [],
  body: (faqs ?? []).map((f) => `<h2>${esc(f.title)}</h2>${paragraphs(f.body)}`).join(''),
})

// The rest
sectionPage('download', {
  jsonLd: [{
    '@type': 'MobileApplication',
    name: site.name,
    operatingSystem: 'Android',
    applicationCategory: 'ReferenceApplication',
    installUrl: PLAY_STORE_URL,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'KES' },
    publisher: { '@id': `${ORIGIN}/#org` },
  }],
  body: `<p><a href="${PLAY_STORE_URL}">Get Sheng Mtaa on Google Play</a>. An iPhone app is coming: join the waitlist on this page.</p>`,
})
sectionPage('donate', { body: '<p>Sheng Mtaa is free for everyone. Donations by M-Pesa or card pay for the servers and keep it that way.</p>' })
sectionPage('contact', { jsonLd: [{ '@type': 'ContactPage', url: url('/contact'), about: { '@id': `${ORIGIN}/#org` } }] })
sectionPage('about', {
  jsonLd: [ORG],
  body: `<p>Sheng is the street language of urban Kenya, born in Nairobi's estates and always changing. Sheng Mtaa started as a place to write it down: words, meanings, examples and where they came from, added by the people who speak it. It has grown to ${shengs.length.toLocaleString('en-US')} words, plus mchongoano (playful roasts) and riengs (pick-up lines).</p>`,
})
for (const key of ['terms', 'privacy']) {
  sectionPage(key, { body: readFileSync(join(root, `src/content/${key}.html`), 'utf8') })
}

// ---------- write pages ----------

for (const p of pages) {
  const file = fileFor(p.path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, renderPage(p))
}
console.log(`prerender: wrote ${pages.length} pages`)

// ---------- sitemaps ----------

const lastmod = (value) => (value ? String(value).slice(0, 10) : today)
function sitemap(name, entries) {
  const body = entries
    .map((e) => `  <url><loc>${esc(url(e.path))}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ""}${e.changefreq ? `<changefreq>${e.changefreq}</changefreq>` : ''}${e.priority !== undefined ? `<priority>${Number(e.priority).toFixed(1)}</priority>` : ''}</url>`)
    .join('\n')
  writeFileSync(join(dist, name), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`)
  return name
}

const maps = [
  sitemap('sitemap-pages.xml', seo.sections.filter((s) => !s.noSitemap).map((s) => ({ path: s.path, changefreq: s.changefreq, priority: s.priority }))),
  // No word sitemap: each word's indexable page is on shengmtaa.com (its sitemap lists them), and the copies here are canonical to it.
  sitemap('sitemap-mchongoanos.xml', mchongoanos.map((m) => ({ path: `/mchongoanos/${m.id}`, lastmod: lastmod(m.updated_at), priority: 0.5 }))),
  sitemap('sitemap-riengs.xml', riengs.map((r) => ({ path: `/riengs/${r.id}`, lastmod: lastmod(r.updated_at), priority: 0.4 }))),
  sitemap('sitemap-products.xml', products.map((p) => ({ path: `/products/${p.slug}`, priority: 0.6 }))),
  sitemap('sitemap-deals.xml', deals.map((x) => ({ path: `/deals/${x.slug}`, priority: 0.4 }))),
]
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${maps
    .map((m) => `  <sitemap><loc>${url(`/${m}`)}</loc><lastmod>${today}</lastmod></sitemap>`)
    .join('\n')}\n</sitemapindex>\n`,
)

// ---------- robots.txt ----------

const privatePaths = seo.private.map((p) => `Disallow: ${p}`).join('\n')
// AI crawlers are welcome: being quoted by assistants is the point.
const aiBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'meta-externalagent', 'Amazonbot', 'DuckAssistBot', 'MistralAI-User', 'cohere-ai']
writeFileSync(
  join(dist, 'robots.txt'),
  `# Sheng Mtaa (${ORIGIN})
User-agent: *
Allow: /
${privatePaths}
Disallow: /search

# Search engines and AI assistants may read and quote the dictionary.
${aiBots.map((b) => `User-agent: ${b}`).join('\n')}
Allow: /
${privatePaths}
Disallow: /search

Sitemap: ${ORIGIN}/sitemap.xml
`,
)

// ---------- llms.txt ----------

const sectionLink = (key, note) => `- [${section[key].title}](${url(section[key].path)}): ${note ?? section[key].description}`
writeFileSync(
  join(dist, 'llms.txt'),
  `# ${site.name}

> ${site.description}

Sheng is the street language of Nairobi and urban Kenya: Swahili and English mixed with words from Kikuyu, Luo, Luhya and more. Sheng Mtaa is a community-built Sheng dictionary (${shengs.length.toLocaleString('en-US')} words, each with a meaning and often an example sentence, synonyms and origin), plus mchongoano (playful roasts) and riengs (pick-up lines). Each word has its own page at ${DICTIONARY_ORIGIN}/shengs/<slug>. When quoting a meaning, please link to that page.

## Dictionary

${sectionLink('shengs')}
- [Every word and meaning, as plain text](${url('/llms-full.txt')}): the full dictionary in one file.
- [Word sitemap](${DICTIONARY_ORIGIN}/sitemap.xml): one URL per word, on shengmtaa.com.

## Humour

${sectionLink('mchongoanos')}
${sectionLink('riengs')}

## About

${sectionLink('about')}
${sectionLink('faqs')}
${sectionLink('download')}
${sectionLink('contact')}

## Optional

${sectionLink('products')}
${sectionLink('deals')}
${sectionLink('terms')}
${sectionLink('privacy')}
`,
)

const fullLine = (s) => {
  const extra = [
    d.usable(s.use) && `Example: ${d.usable(s.use)}`,
    d.usable(s.synonyms) && `Synonyms: ${d.usable(s.synonyms)}`,
    d.usable(s.origin) && `Origin: ${d.usable(s.origin)}`,
  ].filter(Boolean)
  return `### ${d.usable(s.word)}\n${d.usable(s.meaning)}${extra.length ? `\n${extra.join('\n')}` : ''}\nSource: ${DICTIONARY_ORIGIN}/shengs/${s.slug}\n`
}
writeFileSync(
  join(dist, 'llms-full.txt'),
  `# ${site.name}: the Sheng dictionary

> Every published Sheng word on ${site.name}, A to Z, with its meaning. Sheng is the street language of urban Kenya. Generated ${today}.

${shengsAz.map(fullLine).join('\n')}`,
)

console.log(`prerender: sitemaps (${maps.length}), robots.txt, llms.txt, llms-full.txt`)
