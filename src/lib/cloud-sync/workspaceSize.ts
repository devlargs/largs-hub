// The push size check, pure so it can be unit-tested.
//
// Firestore allows 1 MiB per document and counts strings as UTF-8 bytes, so
// the workspace is measured the same way: a CJK character is 3 bytes and an
// emoji 4, though JavaScript's string length counts them as 1 and 2 (#176).
// The limit leaves room for the doc's own fields.

export const MAX_WORKSPACE_BYTES = 900_000;

const encoder = new TextEncoder();

/** The workspace's size as UTF-8 bytes of its JSON. */
export function workspaceSizeBytes(workspace: unknown): number {
  return encoder.encode(JSON.stringify(workspace)).length;
}

export function isWorkspaceTooLarge(workspace: unknown): boolean {
  return workspaceSizeBytes(workspace) > MAX_WORKSPACE_BYTES;
}
