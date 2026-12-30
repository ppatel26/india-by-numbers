import { expect, test } from '@playwright/test'
import manifest from '../../pipeline/editorial/iris/manifest.json' with { type: 'json' }

test('the office is the only source credit and links to every release @mobile', async ({ page }) => {
  await page.goto('/charts/time-use-paid-unpaid-work/')
  const footer = page.locator('figure.chart figcaption.foot')
  const office = footer.getByRole('link', { name: 'NSO: full sources' })
  await expect(office).toHaveText('NSO')
  await expect(footer.locator('.attribution')).toContainText('Source: NSO')
  await expect(footer.getByRole('link', { name: /Checked \d+ [A-Z][a-z]+ \d{4}/ })).toHaveAttribute('href', '/how-we-check/#hallmark')
  await page.evaluate(() => document.fonts.ready)
  const centres = await footer.locator('.publisher, .office, .checked, .seal').evaluateAll(items => items.map(item => {
    const box = item.getBoundingClientRect()
    return box.top + box.height / 2
  }))
  expect(centres).toHaveLength(4)
  expect(Math.max(...centres) - Math.min(...centres)).toBeLessThan(1)
  await expect(footer.locator('dt.visually-hidden')).toHaveText(['Period', 'Unit', 'Status'])
  await expect(footer.locator('dd')).toHaveText(['2019–2024', 'minutes per day', 'Survey estimate'], { useInnerText: true })
  await expect(footer.locator('.statuses svg rect[stroke-dasharray]')).toBeVisible()
  await expect(footer).not.toContainText(/MoSPI|Time Use Survey|min 15-59/)
  await office.click()
  await expect(page).toHaveURL(/#sources$/)
  await expect(page.locator('table.sources')).toContainText('NSO, MoSPI')
  await expect(page.locator('table.sources')).toContainText('Retrieved and checked')
})

test('the footer identifies both publishers and omits an empty status @mobile', async ({ page }) => {
  await page.goto('/charts/life-expectancy-srs-and-un/')
  const footer = page.locator('figure.chart figcaption.foot')
  await expect(footer.locator('.attribution')).toContainText('Sources: ORGI · World Bank')
  await expect(footer.locator('dd').first()).toHaveText('SRS 1970–75 to 2020–24, UN 1970–2023', { useInnerText: true })
  await page.goto('/charts/population-pyramid-1961/')
  await expect(footer.locator('dt')).toHaveText(['Period', 'Unit'])
  await expect(footer.locator('dd').last()).toHaveText('people', { useInnerText: true })
  await page.locator('[data-view="original"]').click()
  await expect(footer.locator('dd').last()).toHaveText('% of population', { useInnerText: true })
})

test('survey and provisional marks can coexist, with separate dates for overlapping windows @mobile', async ({ page }) => {
  await page.goto('/charts/childhood-vaccination/')
  const footer = page.locator('figure.chart figcaption.foot')
  await expect(footer.locator('.statuses span').filter({ hasText: 'Survey estimate' }).locator('svg rect')).toBeVisible()
  await expect(footer.locator('.statuses span').filter({ hasText: 'Provisional' }).locator('svg circle')).toBeVisible()
  await page.goto('/charts/causes-of-death/')
  await expect(footer.locator('dd').first()).toHaveText('2021–23, 2022–24', { useInnerText: true })
})

test('the period and unit follow the capacity view and its download @mobile', async ({ page }) => {
  await page.goto('/charts/power-capacity-by-source/')
  const chart = page.locator('figure.chart')
  const details = chart.locator('.hallmark dd')
  for (const [view, label] of [['chart', 'GW'], ['original', 'MW'], ['table', 'MW'], ['chart', 'GW']] as const) {
    await chart.locator(`[data-view="${view}"]`).click()
    const period = view === 'chart' ? 'Mar 2022 to Nov 2026' : '31 Dec 1947 to 30 Nov 2026'
    await expect(chart.getByRole('heading')).toContainText(view === 'chart' ? 'December 2024' : '1947', { useInnerText: true })
    await expect(details).toHaveText([period, label, 'Method break'], { useInnerText: true })
  }
  const svg = await (await page.request.get('/charts/power-capacity-by-source.svg')).text()
  expect(svg.replace(/<[^>]+>/g, '')).toMatch(/Source: CEA\s*Checked .*\s*Mar 2022 to Nov 2026\s+GW\s+Method break/)
})

// Check the painted type with the site's fonts. Unlike pixel baselines, these checks
// allow the data to change without approving new snapshots on every release.
test('reviewed charts keep labels legible in both number formats @mobile', async ({ page, isMobile }) => {
  for (const { slug } of manifest) {
    await page.goto(`/charts/${slug}/`)
    const plot = page.locator('figure.chart .view:visible svg.plot:visible').first()
    await expect(plot).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    expect(await plot.evaluate(el => (el as SVGSVGElement).viewBox.baseVal.width), slug).toBe(isMobile ? 358 : 912)
    for (const mode of ['intl', 'indian']) {
      if (isMobile) await page.locator('.menu summary').click()
      await page.locator(`button[data-numbers="${mode}"]:visible`).first().click()
      if (isMobile && await page.locator('.menu[open]').count()) await page.locator('.menu summary').click()
      const issues = await plot.evaluate(root => {
        const bounds = root.getBoundingClientRect()
        // Allow two SVG units of vertical font leading, independent of CSS scaling.
        const leading = 2 * bounds.width / (root as SVGSVGElement).viewBox.baseVal.width
        const labels = [...root.querySelectorAll('text')].map(el => ({ text: el.textContent, box: el.getBoundingClientRect() }))
          .filter(({ box }) => box.width && box.height)
        const errors: string[] = []
        for (const [i, { text, box }] of labels.entries()) {
          if (box.left < bounds.left - 1 || box.right > bounds.right + 1 || box.top < bounds.top - leading || box.bottom > bounds.bottom + leading) {
            errors.push(`clipped: ${text}`)
          }
          for (const other of labels.slice(0, i)) {
            const x = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left)
            const y = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top)
            // Font boxes include leading above and below the ink.
            if (x > 1 && y > Math.min(box.height, other.box.height) * 0.3) errors.push(`${text} overlaps ${other.text}`)
          }
        }
        return errors
      })
      expect.soft(issues, `${slug} ${mode}`).toEqual([])
    }
  }
})

test('defence budget colours group spending by purpose, not segment position @mobile', async ({ page }) => {
  await page.goto('/charts/defence-budget-split-2026-27/')
  const plot = page.locator('figure.chart svg.plot:visible')
  const segment = (name: string) => plot.locator(`[data-tip^="${name}:"] rect`).evaluate(rect => {
    const { fill, fillOpacity } = getComputedStyle(rect)
    return { fill, fillOpacity }
  })
  const pay = await segment('Pay and allowances')
  const capital = await segment('Capital spending')
  const civil = await segment('Civil organisations')
  expect(new Set([pay.fill, capital.fill, civil.fill]).size).toBe(3)
  for (const [first, second] of [[pay, await segment('Defence pensions')], [capital, await segment('Upkeep and operations')]] as const) {
    expect(first.fill).toBe(second.fill)
    expect(first.fillOpacity).not.toBe(second.fillOpacity)
  }
})

test('state highlights match the benchmark, including the closest states on each side @mobile', async ({ page }) => {
  for (const slug of ['cpi-inflation-by-state', 'prison-occupancy-by-state']) {
    await page.goto(`/charts/${slug}/`)
    const plot = page.locator('figure.chart svg.plot:visible')
    const heading = await plot.locator('text[text-anchor="middle"]').textContent()
    const benchmark = parseFloat(heading!.split(' ')[1]!)
    const rows = await plot.locator('.row').evaluateAll(rows => rows.map(row => ({
      value: parseFloat(row.querySelector(':scope > text:last-child')!.textContent!),
      fill: getComputedStyle(row.querySelector('circle')!).fill,
    })))
    const above = new Set(rows.filter(r => r.value > benchmark).map(r => r.fill))
    const below = new Set(rows.filter(r => r.value <= benchmark).map(r => r.fill))
    expect(above.size).toBe(1)
    expect(below.size).toBe(1)
    expect(above).not.toEqual(below)
  }
})

test('farm loan colours group the two kinds of moneylender apart from the bank @mobile', async ({ page }) => {
  await page.goto('/charts/farm-loans-by-source/')
  const fill = (lender: string) => page.locator(`figure.chart svg.plot:visible [data-tip^="${lender}"] rect`)
    .evaluate(rect => getComputedStyle(rect).fill)
  const lenders = await fill('Professional moneylender')
  expect(await fill('Agricultural moneylender')).toBe(lenders)
  expect(new Set([lenders, await fill('Scheduled commercial bank'), await fill('Regional rural bank')]).size).toBe(3)
})

test('farm table explains each missing estimate once, even after sorting @mobile', async ({ page }) => {
  await page.goto('/charts/farm-income-and-debt-by-state/?tab=table')
  const panel = page.getByRole('tabpanel')
  await expect(panel.locator('tbody tr')).toHaveCount(37)
  await expect(panel.locator('td[aria-label="No data"]')).toHaveText(Array(16).fill('–'))
  await expect(panel.getByText(/Grouped with other UTs/)).toHaveCount(1)
  await expect(panel.getByRole('rowheader', { name: 'Chandigarh' })).toHaveAccessibleDescription(/Grouped with other UTs/)
  await expect(page.locator('figure .subtitle:visible')).toContainText(/2018–19.*first interview, January–August 2019/)
  await panel.getByRole('button', { name: /Income a month/i }).click()
  await expect(panel.locator('tbody tr').nth(1)).toContainText('Meghalaya')
  await expect(panel.getByRole('rowheader', { name: 'Delhi' })).toHaveAccessibleDescription(/No estimate in NSS round 77/)
  await expect(panel.getByRole('rowheader', { name: 'Ladakh' })).toHaveAccessibleDescription(/Counted with Jammu and Kashmir/)
  await page.getByRole('tab', { name: 'Chart' }).click()
  await expect(page.locator('figure .subtitle:visible')).toContainText('Each dot')
  await expect(page.locator('figure .note:visible')).toContainText('unpaid family labour')
})

test('a deaths-only map drops the comparison with registered births @mobile', async ({ page }) => {
  await page.goto('/charts/registration-of-births-and-deaths-by-state/')
  const chart = page.locator('figure.chart')
  await chart.getByRole('tab', { name: 'Map' }).click()
  await expect(chart.getByRole('heading')).toHaveAccessibleName(/Death registrations by state and UT/)
  await expect(chart.locator('.subtitle:visible')).toHaveText('Registered deaths as a share of estimated deaths.')
  await expect(chart.locator('.note:visible')).not.toContainText('birth')
  await chart.getByRole('tab', { name: 'Chart' }).click()
  await expect(chart.getByRole('heading')).toHaveAccessibleName(/Nagaland.*births/)
})

test('the sample warning appears once per view and stays in the download', async ({ page, request }) => {
  const path = '/charts/infant-mortality-by-state'
  await page.goto(`${path}/`)
  const figure = page.locator('figure.chart')
  for (const name of ['Chart', 'Map', 'Table']) {
    await figure.getByRole('tab', { name }).click()
    await expect(figure.locator('p:visible').filter({ hasText: '130 SRS sample units' })).toHaveCount(1)
    await expect(figure.locator('.note:visible')).toContainText(/period/i)
  }
  const svg = await request.get(`${path}.svg`)
  expect(await svg.text()).toContain('130 SRS sample units')
})

test('school survey limits appear once, before each comparison @mobile', async ({ page }) => {
  for (const slug of ['school-spending-by-state', 'government-school-share-by-state', 'private-coaching-by-state']) {
    await page.goto(`/charts/${slug}/`)
    const chart = page.locator('figure.chart')
    for (const name of ['Chart', 'Map', 'Table']) {
      await chart.getByRole('tab', { name }).click()
      const text = await chart.innerText()
      expect(text.match(/did not design this survey for state estimates/g)).toHaveLength(1)
      expect(text.match(/no rural sample/gi)).toHaveLength(1)
      await expect(chart.locator('.survey ~ [role="tabpanel"]:visible')).toHaveCount(1)
    }
  }
})

test('the current account keeps its yearly history and source table @mobile', async ({ page }) => {
  await page.goto('/charts/current-account-parts/')
  const panel = page.getByRole('tabpanel')
  await expect(panel).toContainText('after private transfers')
  await page.getByRole('tab', { name: 'History' }).click()
  await expect(panel.locator('[data-panel-x="2006-07"]:visible').first()).toBeVisible()
  await page.getByRole('tab', { name: 'Table' }).click()
  await expect(panel).toContainText('2006-07')
  await page.getByRole('tab', { name: 'Chart' }).click()
  await expect(panel).toContainText('after private transfers')
})

test('the 1961 pyramid still switches to another census on the topic page @mobile', async ({ page }) => {
  await page.goto('/population/#population-pyramid-1961')
  const card = page.locator('#population-pyramid-1961')
  await card.getByRole('tab', { name: 'Pyramid' }).click()
  await expect(card.locator('.original svg.plot:visible')).toBeVisible()
  await card.locator('[data-period="population-pyramid"]').click()
  await expect(page.locator('#population-pyramid svg.plot:visible')).toBeVisible()
})
