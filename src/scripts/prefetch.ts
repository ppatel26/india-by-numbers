/** Hover prefetch fallback for browsers without Speculation Rules (Firefox, Safari). */
if (!('supports' in HTMLScriptElement && HTMLScriptElement.supports('speculationrules'))) {
  const seen = new Set<string>([location.pathname])
  const warm = (a: HTMLAnchorElement) => {
    if (a.origin !== location.origin || a.hasAttribute('download')) return
    const p = a.pathname
    if (seen.has(p) || p.startsWith('/api/') || p.startsWith('/data/') || p.startsWith('/og/') || /\.\w+$/.test(p)) return
    seen.add(p)
    const link = document.createElement('link')
    link.rel = 'prefetch'
    link.href = a.href
    document.head.append(link)
  }
  document.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType !== 'mouse') return
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]')
      if (a) warm(a)
    },
    { passive: true },
  )
}
