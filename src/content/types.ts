/**
 * The content model. Topic modules in src/content/topics/ are plain data in
 * these shapes. Every number a reader sees comes from a CSV in research/data,
 * picked by a `Pick`; prose may quote numbers, and tests/unit/prose.test.ts
 * checks each one against the chart data.
 */

export const TOPICS = [
  'population',
  'prices',
  'economy',
  'trade',
  'jobs',
  'living-standards',
  'agriculture',
  'health',
  'education',
  'science-and-technology',
  'elections',
  'crime-and-justice',
  'defence',
  'transport',
  'climate',
  'religion-and-culture',
  'ai-in-india',
  'household-finance',
] as const
export type TopicSlug = (typeof TOPICS)[number]

export type Status = 'Provisional' | 'Projection' | 'Survey estimate' | 'Modelled estimate' | 'Snapshot' | 'Method break'

/** Chart colours. `ink` is India, `s1` the selected state. See src/styles/tokens.css. */
export type Color = 'ink' | 'slate' | 'other' | 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7' | 's8'
  | 'year1' | 'year2' | 'year3' | 'year4' | 'rule'
  | 'div-1' | 'div-2' | 'div-3'

export interface Source {
  publisher: string
  release: string
  /** Publisher release date: YYYY-MM-DD; YYYY-MM or YYYY when the publisher gives no day; or 'not stated'. */
  released: string
  url: string
  /**
   * This release carries the chart's newest figures, though the publisher states no date for it.
   * Short source lines and "Latest release" then give no date, so an older dated release of the same
   * publisher doesn't pass for the date of the latest data.
   */
  newest?: true
}

/** Select rows from one CSV in research/data. */
export interface Pick {
  /** Path under research/data, for example 'prices/cpi-inflation-monthly.csv'. */
  file: string
  /** Keep rows where each column equals the value, or one of the values. */
  where?: Record<string, string | readonly string[]>
  /** Column that holds the x value. Default 'period'; 'geography' for by-state charts. */
  x?: string
  /** Column that holds the number. Default 'value'. */
  y?: string
  /** Multiply each value, to put two files on one axis (projections in thousands beside counts in persons). The CSV keeps the published value and unit. */
  multiply?: number
  /** Column with the label to show for each x, when x is not the label (for example x 'mid_year', label 'period'). */
  xLabel?: string
  /** Column with a note for each value, shown in tooltips and tables (for example an estimate basis). */
  note?: string
  /** Columns with the lower and upper bounds of a confidence interval, drawn as whiskers. */
  interval?: readonly [string, string]
}

export interface Series extends Pick {
  key: string
  label: string
  color: Color
  /** Dashed line: projections. */
  dash?: boolean
  /** Read for figures and the table, but not drawn. */
  hidden?: boolean
  /** This series' number format, when it differs from the chart's (for example mm beside %). */
  format?: Format
}

export interface Format {
  /** Digits after the point. Default: as many as the data has, up to 2. */
  decimals?: number
  /** '%' prints 6.09%, '₹' prints ₹93.57, 'US$' prints US$441.7, 'pp' prints 1.20 pp, '°C' prints 0.65°C. */
  unit?: '%' | '₹' | 'US$' | 'pp' | '°C' | ''
  /** Print a plus sign on positive values: +0.65°C. */
  signed?: boolean
  /** Multiply the published value first, for example 1000 for "thousand persons". */
  multiply?: number
  /** Words after the number, for example ' mm' or ' years'. */
  suffix?: string
  /** 'crore' and 'lakh' print 1.43 billion by default, and 142.6 crore in lakh and crore mode. */
  scale?: 'crore' | 'lakh' | 'lakh crore' | 'none'
  /** Digits after the point in the million form, when they differ from `decimals`. */
  intlDecimals?: number
}

export interface Axis {
  min?: number
  max?: number
  /** Distance between gridlines. */
  step?: number
}

export interface Breakpoint {
  /** The x value where the new method starts. */
  x: string
  label: string
  /** Label for the side before the break, for example 'NSS 2014 survey'. */
  before?: string
}

/** One small multiple: a group of series keys, with its own label, and optionally its own scale. */
export interface Panel {
  label: string
  /** Short measure name when the table prints full counts or puts units in cells. */
  tableLabel?: string
  series: readonly string[]
  /** This panel gets its own value scale (and its first series' units). */
  own?: boolean
  /** Reference lines for this panel only, for example an assembly's majority. */
  refs?: readonly ValueRef[]
  /** A short line beside the label, for example "Turnout 85.38%". */
  note?: string
}

/** A reference line at a value on the value axis. */
export interface ValueRef {
  value: number
  label: string
}

/** A labelled point: value and period by default, or your own text. */
export interface Callout {
  series: string
  x: string
  label?: string
}

/** Notes drawn on a time axis. */
interface TimeNotes {
  breaks?: readonly Breakpoint[]
  /** Plain vertical markers, for example 'Today' or a survey change that is not a method break. */
  markers?: readonly Breakpoint[]
  /** Shaded x ranges, for example years that exclude a state. */
  spans?: readonly { from: string; to: string; label: string }[]
  callouts?: readonly Callout[]
}

interface ChartBase {
  slug: string
  title: string
  /** Row keys to emphasise in a comparison without changing the source order. */
  focus?: readonly string[]
  /** Keep the catalogue title and data intact when the figure leads with a finding. */
  editorial?: {
    form: 'reference' | import('~/lib/charts/editorial').Finding
    reason: string
    /** Retain the source plot when it answers a different question. */
    alternative?: string
  }
  /** Optional shorter or search-friendly <title> for the chart's own page. */
  seoTitle?: string
  /** Optional search description for the chart's own page and Dataset JSON-LD; overrides descriptionOf(). */
  seoDescription?: string
  subtitle: string
  /** A map can show just one group or date from a wider comparison. */
  mapCopy?: { title?: string; subtitle?: string; note?: string }
  /** Replace plot instructions in the table. An empty string hides the line. */
  tableCopy?: {
    title?: string
    subtitle?: string
    note?: string
    unit?: string
    /** Short versions of source notes. Unrecognised notes appear in full. */
    footnotes?: Readonly<Record<string, string>>
  }
  /** Hallmark punches: office, unit, period. */
  punches: { office: string; unit: string; period: string }
  /** Use when the row dates alone do not describe all reporting periods. */
  coverage?: string
  /** Cross-country comparisons that do not use the state register. */
  geography?: string
  status?: readonly Status[]
  /** When only one observation period is provisional, identify it in the plot and credit. */
  provisionalPeriod?: string
  note?: string
  sources: readonly Source[]
  format?: Format
  /** Chart page: "What you should know about this data". */
  know?: readonly string[]
  /** Chart page: "How we process this figure", in order. */
  processing?: readonly string[]
  /** Chart page: slugs of charts, in any topic, listed first under "Related charts". */
  related?: readonly string[]
  /** YYYY-MM-DD: the day we last checked this chart against its publisher. Default: SITE.checked. */
  checked?: string
  /** YYYY-MM-DD from the publisher's calendar, 'YYYY-MM-DD (estimated)' when we infer it from past releases, or 'not announced'. */
  nextRelease?: string
  /**
   * Required when the chart reads licensed data (research/licensed/README.md): the publisher lets us
   * show it but not offer it for download. The chart then has no CSV and no source file.
   */
  licence?: Licence
}

/** A publisher's own terms for a chart's data, in place of the site's CC BY licence. */
export interface Licence {
  /** The credit line the publisher asks for, verbatim. */
  credit: string
  /** The publisher's terms and conditions. */
  terms: string
}

export type Chart =
  | (ChartBase &
      TimeNotes & {
        kind: 'line'
        series: readonly Series[]
        y?: Axis
        /** Shaded range, for example the RBI tolerance band; `since` is the x where it starts. */
        band?: { from: number; to: number; label: string; since?: string }
        /** Reference lines, with an optional start period for each line. */
        refs?: readonly { y: number; label: string; since?: string; below?: boolean; align?: 'start' | 'end' }[]
        /** Small multiples: one panel per group of series keys. */
        panels?: readonly Panel[]
        /** Label each line and its last value instead of using a shared key. */
        panelEndLabels?: boolean
        /** Draw steps: a value holds until the next one (policy rates). */
        step?: boolean
        /** Join every value, however far apart: survey rounds come at uneven intervals, with no round missing. */
        joined?: boolean
        /** Hold the last value flat to this date (YYYY-MM-DD), for step lines. */
        extendTo?: string
      })
  | (ChartBase &
      TimeNotes & {
      kind: 'columns'
      series: readonly Series[]
      y?: Axis
      /** Small multiples, two to a row on wide screens. */
      panels?: readonly Panel[]
      /** Stack the series in each column. Positive parts stack up from zero, negative parts down. */
      stacked?: boolean
      /** Colour each column by its sign, for example rainfall above or below normal. */
      sign?: { above: Color; below: Color; aboveLabel: string; belowLabel: string }
      /** Columns for the whole period (the year, the season), by x: drawn in ink and set apart by a dashed rule. */
      whole?: readonly string[]
    })
  | (ChartBase &
      TimeNotes & {
        kind: 'area'
        series: readonly Series[]
        y?: Axis
      })
  | (ChartBase & {
      /** One value per state and UT: ranked bars, tile map and table in one frame. */
      kind: 'states'
      data: Pick
      /** The view that opens first. */
      open?: 'map' | 'chart'
      /** Map colours: 'seq' for size, 'div' for the gap from India. */
      scale?: 'seq' | 'div'
      /** Which end is better, for ranks on state pages. Omit when neither is. */
      better?: 'high' | 'low'
      /** Short label used on state pages, for example 'Inflation'. */
      short: string
      /** Fixed map bin edges, low to high, when the board sets them. */
      bins?: readonly number[]
      /** On the chart's own page, a slider steps the map through these values of a column (months, years). */
      timeline?: { column: string; values: readonly string[] }
      /** India's value is a total of the states (capacity, seats): no gap from India, no India line. */
      total?: boolean
      /** Why a state has no value, shown in its tooltip and the table: { manipur: 'Not surveyed in NFHS-6' }. */
      missing?: Readonly<Record<string, string>>
      /** Leave the rank column out of the table, where the publisher warns against comparing states (recorded crime). */
      noRank?: boolean
    })
  | (ChartBase & {
      /** Several values per row, as dots on one line: two periods, or women and men. */
      kind: 'dots'
      series: readonly Series[]
      panels?: readonly Panel[]
      order?: readonly string[]
      labels?: Readonly<Record<string, string>>
      rowHead?: string
      /** Column that names the rows. Default 'geography'. */
      by?: string
      /** Hollow ring for these series keys (earlier periods). */
      hollow?: readonly string[]
      /** Sort rows by this series, drawn or hidden. Default: the first drawn. */
      sortBy?: string
      /** Rows that go first, whatever their value: usually ['india']. */
      pin?: readonly string[]
      /** Value axis range, when 0 would squash the dots (fertility from 1.0). */
      axis?: Axis
      /** Add a Map tab that colours this series (rows must be states). */
      map?: { series: string; scale?: 'seq' | 'div'; better?: 'high' | 'low' }
      /** Vertical reference lines, for example the replacement level of 2.1. */
      refs?: readonly ValueRef[]
      /** Why a row has no value, shown in the map tooltip: { manipur: 'Not surveyed in NFHS-6' }. */
      missing?: Readonly<Record<string, string>>
    })
  | (ChartBase & {
      /** Horizontal bars by category. Several series are grouped, or stacked to 100. */
      kind: 'bars'
      series: readonly Series[]
      /** Column that names the categories. */
      by: string
      stacked?: boolean
      /** Category order and display labels. Default: by value, high to low. */
      order?: readonly string[]
      labels?: Readonly<Record<string, string>>
      /** Heading of the category column in the table view. Default: "Category". */
      rowHead?: string
      /** Highlight one category with series-1, for example India's latest value. */
      highlight?: string
      /** A fixed colour per category, for example each religion's slot. */
      colors?: Readonly<Record<string, Color>>
      /** Text where a category has no value: { 'anaemia-women-15-49': 'Not in NFHS-6' }. */
      missing?: Readonly<Record<string, string>>
      /** Vertical reference lines, for example "All items 6.09%". */
      refs?: readonly ValueRef[]
      /** Value axis range; panels on a shared scale set it. */
      axis?: Axis
      /** Small multiples, two to a row on wide screens. */
      panels?: readonly Panel[]
    })
  | (ChartBase & {
      kind: 'pyramid'
      left: Series
      right: Series
      /** Column that holds the age group. */
      by: string
      /** Share axis maximum, in percent: one value for every period, so the tabs compare. */
      max?: number
    })
  | (ChartBase & {
      /**
       * One dot per state or UT at its values on two measures: an association, never a cause.
       * India is a pair of crossed reference lines, not a dot. No fitted line.
       */
      kind: 'scatter'
      /** The horizontal measure. `label` names the measure and its unit ("Income a month, ₹"). */
      x: Series & { axis?: Axis }
      /** The vertical measure. */
      y: Series & { axis?: Axis }
      /** States and UTs labelled on phones too (outliers). On the page, every label that fits shows. */
      labels?: readonly string[]
      /** Why a state has no point, shown in the table: { goa: 'No value in NSS round 77' }. */
      missing?: Readonly<Record<string, string>>
    })
  | (ChartBase & {
      /** Two periods per state or UT: a line from the first value to the second, on one scale. */
      kind: 'slope'
      /** The first period, then the second. Each picks one value per state, by geography. */
      series: readonly [Series, Series]
      axis?: Axis
      /** States and UTs labelled on phones besides India and the largest movers. */
      labels?: readonly string[]
      /** Why a state has no value at one end, shown in the table. */
      missing?: Readonly<Record<string, string>>
    })
  | (ChartBase & {
      /**
       * Parts of a whole as tiles sized by value, at most two levels. Pick the parts only: never a
       * parent and its children both. A hidden series may pick the published total, for the check.
       */
      kind: 'treemap'
      series: readonly Series[]
      /** Column that names the parts. */
      by: string
      /** Parts whose `column` holds one of these values sit inside a parent tile with that label. */
      parent?: { column: string; groups: Readonly<Record<string, string>> }
      labels?: Readonly<Record<string, string>>
      /** Heading of the part column in the table view. Default: "Part". */
      rowHead?: string
      /** A fixed colour per part or per parent label. */
      colors?: Readonly<Record<string, Color>>
    })
  | (ChartBase & {
      /**
       * Flows that reconcile: each row is one flow from a node to a node. Every node with flows in
       * and out must balance, within `tolerance`, or the build stops.
       */
      kind: 'sankey'
      data: Pick
      /** Columns that name the start and the end of each flow. */
      from: string
      to: string
      labels?: Readonly<Record<string, string>>
      /** A colour for the flows out of each start node. Default: slate. */
      colors?: Readonly<Record<string, Color>>
      /** Largest gap allowed between flows in and out of a node, in the data unit. Default 0. */
      tolerance?: number
    })
  | (ChartBase & {
      kind: 'table'
      data: Pick
      /** Column that names the rows. */
      by: string
      /** Heading of the row-name column. Default: "State or UT" for geography, else the column name. */
      rowHead?: string
      /** `text` shows a text cell in short form: { 'Vote share published in ECI Report 20': 'ECI' }. */
      columns: readonly { key: string; label: string; where?: Pick['where']; y?: string; format?: Format; text?: Readonly<Record<string, string>> }[]
      /** Colour numeric cells in bins, low to high edges (a heat table), with a legend. */
      bins?: readonly number[]
    })

export type ChartKind = Chart['kind']

/** A headline figure. The value is read from the chart's data. */
export interface Figure {
  chart: string
  /** Series key. Default: the first series, or India for 'states' charts. */
  series?: string
  /** x value. Default: the latest. */
  x?: string
  /** Show the difference from this earlier observation of the same series. */
  changeFrom?: string
  label: string
  /** Replaces the period punch, for example 'From 7 Oct 2026'. */
  period?: string
  /** Replaces the chart's format, for a figure read from a hidden series in another unit. */
  format?: Format
}

/** One chart at each of several time scales (2026 day by day, since 1998 month by month): one card with a period switch. */
export interface Period {
  /** The switch label: "2026, daily". */
  label: string
  /** On phones: "Daily". */
  short: string
  chart: Chart
}

export type Block = { text: string } | { chart: Chart } | { periods: readonly Period[] }

export interface Part {
  title: string
  lede: string
  blocks: readonly Block[]
}

/**
 * One line in an "About the data" row: one short fact, or a name and what applies to it, such as
 * ['SRS', 'Yearly. Latest on 20 May 2026.']. A row of names alone shows as a table, else as bullets.
 */
export type AboutLine = string | readonly [name: string, text: string]

export interface AboutTheData {
  /** One paragraph above the six rows. */
  intro?: string
  /** Who publishes what: one [publisher, what it publishes] pair each. */
  publisher: readonly (readonly [name: string, text: string])[]
  frequency: readonly AboutLine[]
  revisions: readonly AboutLine[]
  breaks: readonly AboutLine[]
  coverage: readonly AboutLine[]
  missing: readonly AboutLine[]
}

export interface Topic {
  slug: TopicSlug
  name: string
  /** Credit the inspiration for a visual story separately from the data publishers. */
  inspiration?: { label: string; href: string }
  /** Optional <title> for the topic page; default is `${name}: charts and data`. */
  seoTitle?: string
  /** Optional search description for the topic page; default is prosePlain(standfirst). */
  seoDescription?: string
  hindi: string
  /** One plain question for the home and topics lists. */
  question: string
  standfirst: string
  /** Shared context for the figures when the share image omits the introduction. */
  shareCaption?: string
  figures: readonly [Figure, Figure, Figure]
  /** Meta strip, for example 'CPI for November 2026, expected 14 Dec 2026'. */
  nextRelease: string
  parts: readonly Part[]
  about: AboutTheData
  sources: readonly Source[]
  related: readonly { label: string; href: string }[]
  /** Short notes in the rail, under "Comparing", for example the Census 2027 note. */
  /** Short notes in the rail: a date or a word, then what happens. */
  rail?: readonly { title: string; rows: readonly (readonly [string, string])[]; source?: string }[]
}
