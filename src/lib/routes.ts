/** Static routes that make one file per chart. */
import type { APIRoute } from 'astro'
import { charts, type Placed } from '~/content'

/** `data`: the file carries the chart's values, so charts under a publisher licence get none. */
export function chartFiles(make: (p: Placed) => { body: string | Uint8Array<ArrayBuffer>; type: string }, opts: { images?: boolean; data?: boolean } = {}) {
  const getStaticPaths = () =>
    charts
      .filter((c) => !opts.images || c.chart.kind !== 'table')
      .filter((c) => !opts.data || !c.chart.licence)
      .map((c) => ({ params: { slug: c.chart.slug }, props: { placed: c } }))
  const GET: APIRoute = ({ props }) => {
    const { body, type } = make((props as { placed: Placed }).placed)
    return new Response(body, { headers: { 'Content-Type': type } })
  }
  return { getStaticPaths, GET }
}
