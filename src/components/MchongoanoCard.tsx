import type { Mchongoano } from '../types/api'
import { QuoteCard } from './QuoteCard'

export function MchongoanoCard({ mchongoano }: { mchongoano: Mchongoano }) {
  return <QuoteCard to={`/mchongoanos/${mchongoano.id}`} text={mchongoano.text} accent="brand" />
}
