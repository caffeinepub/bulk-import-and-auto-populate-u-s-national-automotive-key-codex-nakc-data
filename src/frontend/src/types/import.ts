export interface ImportItemFailure {
  id: string;
  reason: string;
}

export interface ImportSummary {
  created: bigint;
  updated: bigint;
  skipped: bigint;
  failed: bigint;
  failures: Array<ImportItemFailure>;
}
