import type { ReactNode } from 'react'
import { LogoMark } from './Logo'

export function AuthCard({ title, intro, notice, children, footer }: {
  title: string
  intro: string
  notice?: ReactNode
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="auth-stage">
    <section className="auth-card panel mx-auto max-w-md overflow-hidden border-t-4 border-t-signal p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-12 items-center justify-center rounded-md border border-line bg-bench"><LogoMark className="size-8" /></span>
        <span className="font-display text-lg font-bold uppercase tracking-wider text-ink-soft">Pañol · Taller</span>
      </div>
      <h1 className="mt-5 text-4xl">{title}</h1>
      <p className="mt-2 leading-relaxed text-ink-soft">{intro}</p>
      <div className="mt-6 space-y-5">
        {notice}
        {children}
        <p className="border-t border-line pt-4 text-ink-soft">{footer}</p>
      </div>
    </section>
    </div>
  )
}
