type Text = string | null | undefined
export function usable(text: Text): string | null
export function shorten(text: Text, max: number): string
export function formatKsh(amount: string | number | null | undefined): string | null
export function shengTitle(s: { word: string }): string
export function shengDescription(s: { word: string; meaning: string; use?: Text; synonyms?: Text }): string
export function mchongoanoTitle(m: { text: string }): string
export function mchongoanoDescription(m: { text: string }): string
export function riengTitle(r: { text: string }): string
export function riengDescription(r: { text: string }): string
export function productTitle(p: { name: string; price: string | number }): string
export function productDescription(p: { name: string; brand?: Text; price: string | number; description?: Text }): string
export function dealTitle(d: { title: string; price?: Text }): string
export function dealDescription(d: {
  title: string
  price?: Text
  on_offer?: boolean
  offer_label?: Text
  sizes_in_stock?: string[]
}): string
