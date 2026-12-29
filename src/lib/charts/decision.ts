import type { Callout, Chart, Color } from '~/content/types'
import type { Markup } from '~/lib/markup'

/** A reviewed comparison. Omit the finding to retain a descriptive title. */
export interface Decision {
  question: string
  decision: string
  lookup: string
  title?: string
  subtitle?: string
  /** When the finding uses a different unit or a shorter history than the source view. */
  unit?: string
  period?: string
  note?: string
  alternative?: string
  callouts?: readonly Callout[]
  focus?: readonly string[]
  /** Replace category colours on bars, or recolour named series on columns. */
  colors?: Readonly<Record<string, Color>>
  plot?: (chart: Chart, width: 'wide' | 'narrow', social?: boolean) => Markup
}
