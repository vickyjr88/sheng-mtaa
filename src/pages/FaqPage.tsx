import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchFaqs } from '../api/info'
import { ErrorMessage } from '../components/ErrorMessage'
import { Spinner } from '../components/Spinner'
import { usePageTitle } from '../hooks/usePageTitle'

export function FaqPage() {
  usePageTitle('FAQs')
  const { data, isPending, isError } = useQuery({ queryKey: ['faqs'], queryFn: fetchFaqs, staleTime: 60 * 60 * 1000 })

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <h1 className="text-2xl font-black text-ink">Frequently asked questions</h1>
      {isPending && <Spinner />}
      {isError && <ErrorMessage />}
      {data && (
        <div className="mt-4 divide-y divide-line rounded-xl border border-line">
          {data.map((faq) => (
            <details key={faq.title} className="group px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-ink">
                {faq.title}
                <span aria-hidden="true" className="text-xl text-tan transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm text-ink-soft">{faq.body}</p>
            </details>
          ))}
        </div>
      )}
      <p className="mt-5 text-sm text-ink-soft">
        Still stuck?{' '}
        <Link to="/contact" className="font-semibold text-brand-600 hover:underline">
          Contact us
        </Link>
        .
      </p>
    </div>
  )
}
