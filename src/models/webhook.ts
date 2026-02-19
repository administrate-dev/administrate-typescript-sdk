export interface Webhook {
  id: string;
  url: string;
  description: string | null;
  events: string[];
  enabled: boolean;
  consecutive_failures: number;
  last_triggered_at: string | null;
  secret: string | null;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}
