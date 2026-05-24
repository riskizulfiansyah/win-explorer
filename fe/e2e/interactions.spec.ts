import { test, expect } from '@playwright/test'

test.describe('Explorer Interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('double-clicking a file opens it in a new tab', async ({ page }) => {
    const rootFolder = page
      .locator('#sidebar-tree [id^="tree-node-"]:not(#tree-node-this-storage)')
      .first()
    await expect(rootFolder).toBeVisible()
    await rootFolder.click()

    await expect(page.locator('#file-list [id^="file-row-"]').first()).toBeVisible()

    const fileRow = page.locator('#file-list [id^="file-row-"]', { hasText: /\./ }).first()
    await expect(fileRow).toBeVisible()

    const popupPromise = page.waitForEvent('popup', { timeout: 5000 })
    await fileRow.dblclick()

    const popup = await popupPromise
    expect(popup).toBeTruthy()
    await popup.close()
  })

  test('clicking empty space in content pane deselects the active row', async ({ page }) => {
    const firstRow = page.locator('#file-list [id^="file-row-"]').first()
    await expect(firstRow).toBeVisible()

    await firstRow.click()
    await expect(firstRow).toHaveClass(/bg-\[#1f6feb\]/)

    const emptySpace = page.locator('#file-list > div:last-child')
    await emptySpace.click()

    await expect(firstRow).not.toHaveClass(/bg-\[#1f6feb\]/)
  })

  test('clicking a folder in the sidebar expands it and shows children', async ({ page }) => {
    const rootFolder = page
      .locator('#sidebar-tree [id^="tree-node-"]:not(#tree-node-this-storage)')
      .first()
    await expect(rootFolder).toBeVisible()

    await rootFolder.click()

    const childNode = page
      .locator('#sidebar-tree [id^="tree-node-"]:not(#tree-node-this-storage)')
      .nth(1)
    await expect(childNode).toBeVisible()

    const chevron = rootFolder.locator('svg').first()
    await expect(chevron).toHaveClass(/rotate-90/)
  })

  test('content pane and breadcrumb update when selecting a folder in sidebar', async ({ page }) => {
    const rootFolder = page
      .locator('#sidebar-tree [id^="tree-node-"]:not(#tree-node-this-storage)')
      .first()
    await expect(rootFolder).toBeVisible()
    await rootFolder.click()

    await expect(page.locator('#file-list [id^="file-row-"]').first()).toBeVisible()

    const breadcrumb = page.locator('#status-breadcrumb')
    const crumbLabels = breadcrumb.locator(':scope > span > span:first-child')
    await expect(crumbLabels).toHaveCount(2)
    await expect(crumbLabels.first()).toHaveText('This Storage')
  })

  test('status bar displays correct file type when selecting a file', async ({ page }) => {
    const rootFolder = page
      .locator('#sidebar-tree [id^="tree-node-"]:not(#tree-node-this-storage)')
      .first()
    await expect(rootFolder).toBeVisible()
    await rootFolder.click()

    await expect(page.locator('#file-list [id^="file-row-"]').first()).toBeVisible()

    const fileRow = page.locator('#file-list [id^="file-row-"]', { hasText: /\./ }).first()
    await expect(fileRow).toBeVisible()
    await fileRow.click()

    const fileType = page.locator('#status-file-type')
    await expect(fileType).toBeVisible()
    const text = await fileType.textContent()
    expect(text?.trim()).toBeTruthy()
  })

  test('breadcrumb shows full path after navigating two levels deep', async ({ page }) => {
    const rootFolder = page
      .locator('#sidebar-tree [id^="tree-node-"]:not(#tree-node-this-storage)')
      .first()
    await expect(rootFolder).toBeVisible()
    await rootFolder.click()

    await expect(page.locator('#file-list [id^="file-row-"]').first()).toBeVisible()

    const firstChild = page.locator('#file-list [id^="file-row-"]').first()
    await firstChild.dblclick()

    const crumbLabels = page.locator('#status-breadcrumb > span > span:first-child')
    await expect(crumbLabels).toHaveCount(3)
    await expect(crumbLabels.first()).toHaveText('This Storage')
  })
})
