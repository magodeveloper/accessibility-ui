// === SESIÓN ===
export interface Session {
  id: number;
  user_id: number;
  token_hash: string;
  ip_address?: string | null;
  user_agent?: string | null;
  expires_at: string; // ISO string
  is_active: boolean;
  last_activity?: string | null; // ISO string
  created_at: string; // ISO string
  updated_at: string; // ISO string
}

// === TOKEN DE SESIÓN (para respuestas de login) ===
export interface SessionToken {
  token: string;
  expires_at: string; // ISO string
}

// === DTO PARA CREAR SESIÓN ===
export interface CreateSessionDTO {
  user_id: number;
  token_hash: string;
  ip_address?: string;
  user_agent?: string;
  expires_at: string; // ISO string
}

// === DTO PARA ACTUALIZAR SESIÓN ===
export interface UpdateSessionDTO {
  token_hash?: string;
  ip_address?: string;
  user_agent?: string;
  expires_at?: string; // ISO string
  is_active?: boolean;
  last_activity?: string; // ISO string
}
