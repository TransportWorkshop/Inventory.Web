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
    <section className="auth-card panel mx-auto grid max-w-4xl overflow-hidden md:grid-cols-[0.85fr_1fr]">
      <div className="auth-identity relative overflow-hidden bg-steel p-6 text-white sm:p-8 md:p-10">
        <div className="relative z-10 flex items-center gap-3">
          <LogoMark className="size-10" />
          <span className="font-display text-xl font-bold uppercase tracking-wider">Pañol · Taller</span>
        </div>
        <div className="relative z-10 mt-8 hidden md:block">
          <span className="inline-block border-l-4 border-signal pl-3 text-xs font-semibold uppercase tracking-widest text-signal">Gestión del taller</span>
          <p className="mt-5 max-w-xs font-display text-4xl font-semibold leading-tight">El control de tu taller, en un solo lugar.</p>
          <p className="mt-4 max-w-xs leading-relaxed text-slate-300">Repuestos, movimientos y órdenes de trabajo organizados para el día a día.</p>
        </div>
        <div aria-hidden="true" className="auth-identity-shape" />
      </div>
      <div className="p-6 sm:p-8 md:p-10">
        <h1 className="text-4xl">{title}</h1>
        <p className="mt-2 leading-relaxed text-ink-soft">{intro}</p>
        <div className="mt-6 space-y-5">
          {notice}
          {children}
          <p className="border-t border-line pt-4 text-ink-soft">{footer}</p>
        </div>
      </div>
    </section>
    </div>
  )
}
