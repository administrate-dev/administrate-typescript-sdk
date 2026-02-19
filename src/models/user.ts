export interface User {
  id: string;
  email: string;
  name: string | null;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  timezone: string | null;
  avatar_url: string | null;
  role: string;
  joined_at: string;
  [key: string]: unknown;
}

export interface Invitation {
  id: number;
  email: string;
  role: string;
  expires_at: string;
  created_at: string;
  [key: string]: unknown;
}
