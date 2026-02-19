export interface ApiTokenCreatedBy {
  id: string;
  name: string | null;
  [key: string]: unknown;
}

export interface ApiToken {
  id: string;
  name: string;
  permission: string;
  permission_label: string;
  token_hint: string;
  ip_allowlist: string[];
  last_used_at: string | null;
  expires_at: string | null;
  revoked: boolean;
  active: boolean;
  created_by: ApiTokenCreatedBy;
  token: string | null;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}
