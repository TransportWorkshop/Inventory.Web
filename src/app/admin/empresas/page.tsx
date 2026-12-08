import type { Metadata } from 'next'
import { apiGet } from '@/lib/api'
import { requirePermission } from '@/lib/session'
import type { Company } from '@/lib/types'
import { BranchForm, CompanyForm } from './OrganizationForms'

export const metadata: Metadata = { title: 'Empresas y locales' }

export default async function CompaniesPage() {
  await requirePermission('admin')
  const companies = await apiGet<Company[]>('/api/companies')

  return (
    <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
      <section className="panel h-fit space-y-3 p-5" aria-labelledby="new-company">
        <h2 id="new-company" className="text-2xl">Nueva empresa</h2>
        <p className="text-sm text-ink-soft">Cada local tiene su propio catálogo de repuestos, stock, vehículos y órdenes.</p>
        <CompanyForm />
      </section>
      <div className="space-y-6">
        {companies.map((company) => (
          <section key={company.id} className="panel p-5" aria-labelledby={`company-${String(company.id)}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id={`company-${String(company.id)}`} className="text-2xl">{company.name}</h2>
              {!company.isEnabled && <span className="rounded border border-alert px-1.5 py-0.5 text-sm text-alert">Deshabilitada</span>}
            </div>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {company.branches.map((branch) => (
                <li key={branch.id} className="py-3">
                  <details>
                    <summary className="cursor-pointer">
                      <span className="font-medium">{branch.name}</span>
                      <span className="text-sm text-ink-soft">{branch.address ? `, ${branch.address}` : ''}{branch.isEnabled ? '' : ', deshabilitado'}</span>
                    </summary>
                    <div className="mt-3 max-w-md"><BranchForm companyId={company.id} branch={branch} /></div>
                  </details>
                </li>
              ))}
              {company.branches.length === 0 && <li className="py-3 text-ink-soft">Todavía no tiene locales.</li>}
            </ul>
            <div className="mt-4 grid gap-6 xl:grid-cols-2">
              <div>
                <h3 className="pb-2 font-display text-lg font-semibold">Agregar local</h3>
                <BranchForm companyId={company.id} />
              </div>
              <div>
                <h3 className="pb-2 font-display text-lg font-semibold">Datos de la empresa</h3>
                <CompanyForm company={company} />
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
