import { usePageTitle } from '../hooks/usePageTitle'

export function AboutPage() {
  usePageTitle('About')
  return (
    <div className="space-y-4 rounded-2xl border border-line bg-surface p-6">
      <h1 className="text-xl font-black text-ink">Mtaa ya Sheng</h1>
      <p className="text-ink-soft">Nothing generates a good chuckle like Mchongoano. Ahh the good old' days...</p>
      <p className="text-ink-soft">Wacha tukupeleke na rieng...</p>
    </div>
  )
}
