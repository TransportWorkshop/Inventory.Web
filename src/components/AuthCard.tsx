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
    <section className="panel mx-auto max-w-md p-6 sm:p-8">
      <LogoMark className="size-10" />
      <h1 className="mt-4 text-4xl">{title}</h1>
      <p className="mt-1 text-ink-soft">{intro}</p>
      <div className="mt-6 space-y-5">
        {notice}
        {children}
        <p className="border-t border-line pt-4 text-ink-soft">{footer}</p>
      </div>
    </section>
  )
}
