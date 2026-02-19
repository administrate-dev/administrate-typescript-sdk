export interface TokenInfo {
  name: string;
  permission: string;
  expires_at: string | null;
  [key: string]: unknown;
}

export interface AccountInfo {
  id: string;
  name: string;
  plan: string;
  [key: string]: unknown;
}

export interface MeResponse {
  token: TokenInfo;
  account: AccountInfo;
  [key: string]: unknown;
}

export interface Account {
  id: string;
  name: string;
  slug: string;
  billing_email: string | null;
  phone: string | null;
  timezone: string | null;
  logo_url: string | null;
  plan: string;
  plan_name: string;
  on_trial: boolean;
  trial_ends_at: string | null;
  usage: unknown | null;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}
