export interface SyncRun {
  id: string;
  instance_id: string;
  instance_name: string;
  sync_type: string;
  status: string;
  started_at: string | null;
  finished_at: string | null;
  duration_seconds: number | null;
  records_created: number;
  records_updated: number;
  error_message: string | null;
  created_at: string;
  [key: string]: unknown;
}

export interface SyncHealthSyncInfo {
  last_synced_at: string | null;
  last_run: SyncRun | null;
  [key: string]: unknown;
}

export interface SyncHealthEntry {
  instance_id: string;
  instance_name: string;
  client_id: string;
  client_name: string;
  sync_status: string;
  last_sync_error: string | null;
  workflows: SyncHealthSyncInfo;
  executions: SyncHealthSyncInfo;
  [key: string]: unknown;
}
