/**
 * Data files the site may not show yet. Each one waits for something only the owner can do,
 * such as asking a publisher for permission. No chart may read these files, and no prose may
 * quote a number that appears only in them (tests/unit/content.test.ts, tests/unit/prose.test.ts).
 * Remove a file from this list when the reason no longer holds.
 */
export interface GatedFile {
  /** Path under research/data. */
  file: string
  /** Why the site cannot show it yet. */
  reason: string
}

export const GATED: readonly GatedFile[] = []

export const isGated = (file: string): boolean => GATED.some((g) => g.file === file)
