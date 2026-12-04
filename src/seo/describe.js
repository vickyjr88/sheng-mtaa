// Page titles and descriptions for single items. Plain JavaScript so the
// app and scripts/prerender.mjs share one copy and always agree.

const squash = (text) => String(text ?? '').replace(/\s+/g, ' ').trim()
const blank = (text) => !squash(text) || /^[-–.]+$/.test(squash(text)) || /^unknown$/i.test(squash(text))
export const usable = (text) => (blank(text) ? null : squash(text))

export function shorten(text, max) {
  const clean = squash(text)
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean
}

const sentence = (text) => {
  const clean = squash(text)
  return /[.!?…]$/.test(clean) ? clean : `${clean}.`
}

export function formatKsh(amount) {
  const value = Number(amount)
  return Number.isFinite(value) ? `KSh ${Math.round(value).toLocaleString('en-US')}` : null
}

export const shengTitle = (s) => `${squash(s.word)} meaning in Sheng`

export function shengDescription(s) {
  const parts = [`${squash(s.word)} means: ${sentence(s.meaning)}`]
  if (usable(s.use)) parts.push(`Example: ${sentence(s.use)}`)
  if (usable(s.synonyms)) parts.push(`Also: ${sentence(s.synonyms)}`)
  return shorten(parts.join(' '), 158)
}

export const mchongoanoTitle = (m) => `Mchongoano: ${shorten(m.text, 50)}`
export const mchongoanoDescription = (m) => shorten(`${squash(m.text)} Funny Kenyan mchongoano on Sheng Mtaa.`, 158)

export const riengTitle = (r) => `Rieng: ${shorten(r.text, 50)}`
export const riengDescription = (r) => shorten(`${squash(r.text)} A Sheng pick-up line on Sheng Mtaa.`, 158)

export function productTitle(p) {
  const price = formatKsh(p.price)
  return `${squash(p.name)}${price ? ` for ${price}` : ''}`
}

export function productDescription(p) {
  const price = formatKsh(p.price)
  const lead = `Buy ${squash(p.brand) ? `${squash(p.brand)} ` : ''}${squash(p.name)} in Kenya${price ? ` for ${price}` : ''}.`
  return shorten(usable(p.description) ? `${lead} ${squash(p.description)}` : `${lead} Pay with M-Pesa or card, delivery across Kenya.`, 158)
}

export function dealTitle(d) {
  return `${squash(d.title)}${d.price ? ` for ${squash(d.price)}` : ''}`
}

export function dealDescription(d) {
  const sizes = d.sizes_in_stock?.length ? ` Sizes in stock: ${d.sizes_in_stock.join(', ')}.` : ''
  const offer = d.on_offer && d.offer_label ? ` ${sentence(d.offer_label)}` : ''
  return shorten(`${squash(d.title)}${d.price ? `, ${squash(d.price)}` : ''} from Drip Emporium.${offer}${sizes}`, 158)
}
