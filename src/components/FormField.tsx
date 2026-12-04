import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'

const controlClass =
  'mt-1 w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-ink placeholder:text-tan focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30'

interface FieldProps {
  label: string
  hint?: string
  value: string
  onChange: (value: string) => void
}

export function TextField({
  label,
  hint,
  value,
  onChange,
  ...rest
}: FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={controlClass} {...rest} />
      {hint && <p className="mt-1 text-xs text-tan">{hint}</p>}
    </div>
  )
}

export function TextAreaField({
  label,
  hint,
  value,
  onChange,
  ...rest
}: FieldProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'>) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} className={controlClass} {...rest} />
      {hint && <p className="mt-1 text-xs text-tan">{hint}</p>}
    </div>
  )
}

export function FormErrors({ messages }: { messages: string[] }) {
  if (!messages.length) return null
  return (
    <ul role="alert" className="space-y-1 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
      {messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  )
}
