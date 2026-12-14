import { expect, test } from '@playwright/test'

test('line panels highlight one month and share the benchmark once @mobile', async ({ page, hasTouch }) => {
  await page.goto('/charts/cpi-inflation-by-division-2026/')
  const tip = page.locator('.tip')
  const marks = page.locator('[data-panel-x]')
  const highlighted = () => marks.evaluateAll((els) => els
    .filter((el) => getComputedStyle(el).fill !== 'rgba(0, 0, 0, 0)')
    .map((el) => el.getAttribute('data-panel-x')))
  const october = page.locator('[data-panel-x="2026-10"]:visible').first()
  if (hasTouch) await october.tap()
  else await october.hover()
  await expect(tip.locator('strong')).toHaveText('Oct 2026')
  await expect(tip).toContainText('Food and beverages: 8.51%')
  await expect(tip).toContainText('Clothing and footwear: 4.96%')
  expect((await tip.innerText()).match(/All items: 6.09%/g)).toHaveLength(1)
  expect(await highlighted()).toEqual(Array(4).fill('2026-10'))
  if (hasTouch) await october.tap()
  else {
    await page.locator('[data-panel-x="2026-01"]:visible').last().hover()
    expect(await highlighted()).toEqual(Array(4).fill('2026-01'))
    await page.mouse.move(0, 0)
  }
  await expect(tip).toBeHidden()
  expect(await highlighted()).toEqual([])
})

test('column panels share values across nested plots @mobile', async ({ page, hasTouch }) => {
  await page.goto('/charts/monsoon-2026-by-month/')
  const june = page.locator('[data-panel-x="Jun"]:visible')
  if (hasTouch) await june.first().tap()
  else await june.first().hover()
  await expect(page.locator('.tip')).toContainText('All India: -35.4%')
  await expect(page.locator('.tip')).toContainText('South Peninsula:')
  await expect(june.last()).not.toHaveCSS('fill', 'rgba(0, 0, 0, 0)')
})

test('matching series names retain their panel and active number format', async ({ page }) => {
  await page.goto('/charts/card-payments/')
  const june = page.locator('[data-panel-x="2020-06"]:visible').last()
  await june.hover()
  await expect(page.locator('.tip')).toContainText('Number of payments · Credit cards: 124.86 million')
  await page.getByRole('button', { name: 'Lakh · crore' }).first().click()
  await june.hover()
  await expect(page.locator('.tip')).toContainText('Number of payments · Credit cards: 12.49 crore')
  await expect(page.locator('.tip')).toContainText('Value of payments · Credit cards:')
})
