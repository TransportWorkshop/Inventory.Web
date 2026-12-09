'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

export function SearchInput({ initialValue }: { initialValue?: string }) {
  const [value, setValue] = useState(initialValue ?? '')
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const current = params.toString()

  useEffect(() => {
    if (value === (initialValue ?? '')) return
    const timer = setTimeout(() => {
      const next = new URLSearchParams(current)
      if (value.trim()) next.set('q', value.trim())
      else next.delete('q')
      next.delete('page')
      router.replace(`${pathname}?${next.toString()}`, { scroll: false })
    }, 400)
    return () => { clearTimeout(timer) }
  }, [value, initialValue, current, pathname, router])

  return <input id="q" name="q" type="search" value={value} onChange={(event) => { setValue(event.target.value) }} maxLength={100} className="field" />
}
