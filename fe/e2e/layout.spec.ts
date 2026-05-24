import { test, expect } from '@playwright/test'

test.describe('Explorer Layout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('renders top bar with application title', async ({ page }) => {
    const topBar = page.locator('#top-bar')
    await expect(topBar).toBeVisible()
    await expect(topBar.getByText('Win Explorer')).toBeVisible()
  })

  test('renders sidebar with EXPLORER label and tree', async ({ page }) => {
    const sidebar = page.locator('#sidebar')
    await expect(sidebar).toBeVisible()

    const tree = page.locator('#sidebar-tree')
    await expect(tree).toBeVisible()

    await expect(sidebar.getByText('Explorer', { exact: false })).toBeVisible()
  })

  test('renders content pane with column headers', async ({ page }) => {
    const contentPane = page.locator('#content-pane')
    await expect(contentPane).toBeVisible()

    const headers = page.locator('#column-headers')
    await expect(headers).toBeVisible()
    await expect(headers.getByText('Name', { exact: false })).toBeVisible()
    await expect(headers.getByText('Date Modified', { exact: false })).toBeVisible()
    await expect(headers.getByText('Date Created', { exact: false })).toBeVisible()
  })

  test('renders status bar with breadcrumb and file info', async ({ page }) => {
    const statusBar = page.locator('#status-bar')
    await expect(statusBar).toBeVisible()

    const breadcrumb = page.locator('#status-breadcrumb')
    await expect(breadcrumb).toBeVisible()

    // On initial load, breadcrumb shows only the root segment
    await expect(breadcrumb.getByText('This Storage')).toBeVisible()

    await expect(page.locator('#status-file-type')).toHaveText('HTML Document')
    await expect(page.locator('#status-read-only')).toHaveText('Read-only')
  })

  test('breadcrumb shows only This Storage at root', async ({ page }) => {
    const breadcrumb = page.locator('#status-breadcrumb')
    // Each crumb renders as an outer <span> containing an inner <span> with the label
    const crumbLabels = breadcrumb.locator(':scope > span > span:first-child')
    await expect(crumbLabels).toHaveCount(1)
    await expect(crumbLabels.first()).toHaveText('This Storage')
  })

  test('breadcrumb updates to show folder path after selecting a folder', async ({ page }) => {
    // Wait for root folders to load — skip the static "This Storage" node
    const firstFolderNode = page.locator(
      '#sidebar-tree [id^="tree-node-"]:not(#tree-node-this-storage)'
    ).first()
    await expect(firstFolderNode).toBeVisible()

    // Click the first real folder in the tree
    await firstFolderNode.click()

    const breadcrumb = page.locator('#status-breadcrumb')
    // Breadcrumb must now have at least 2 segments: This Storage > <folder name>
    const crumbLabels = breadcrumb.locator(':scope > span > span:first-child')
    await expect(crumbLabels).toHaveCount(2)
    await expect(crumbLabels.first()).toHaveText('This Storage')
  })

  test('double-click on a folder in content pane navigates and expands tree', async ({ page }) => {
    // Wait for root folders to appear in the content pane
    const firstContentRow = page.locator('#file-list [id^="file-row-"]').first()
    await expect(firstContentRow).toBeVisible()

    // Extract the folder UUID — FileRow id is "file-row-<uuid>"
    const rowId = await firstContentRow.getAttribute('id')
    const folderId = rowId?.replace('file-row-', '') ?? ''

    // Double-click the folder row
    await firstContentRow.dblclick()

    // The corresponding sidebar tree node must be visible and active after double-click
    const treeNode = page.locator(`#tree-node-${folderId}`)
    await expect(treeNode).toBeVisible()
  })

  test('clicking a file row selects it', async ({ page }) => {
    const row = page.locator('#file-list [id^="file-row-"]').first()
    await row.click()
    // Selected row should have the blue background class applied
    await expect(row).toHaveClass(/bg-\[#1f6feb\]/)
  })

  test('clicking This Storage collapses all root folder nodes', async ({ page }) => {
    // Root folder tree nodes should be visible initially
    const firstFolderNode = page.locator(
      '#sidebar-tree [id^="tree-node-"]:not(#tree-node-this-storage)'
    ).first()
    await expect(firstFolderNode).toBeVisible()

    // Click "This Storage" to collapse the entire tree
    await page.locator('#tree-node-this-storage').click()

    // Root folder nodes should now be hidden
    await expect(firstFolderNode).not.toBeVisible()
  })
})
