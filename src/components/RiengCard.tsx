import type { Rieng } from '../types/api'
import { QuoteCard } from './QuoteCard'

export function RiengCard({ rieng }: { rieng: Rieng }) {
  return <QuoteCard to={`/riengs/${rieng.id}`} text={rieng.text} accent="accent" />
}
