import type { BaseEntity } from "./base.types";

export interface Session extends BaseEntity {
  user_id: number;
  token: string;
  expires_at: string;
}

export interface CreateSessionDTO {
  user_id: number;
  token: string;
  expires_at: string;
}