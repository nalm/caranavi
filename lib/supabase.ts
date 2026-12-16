import { createClient } from '@supabase/supabase-js';

export type Reading = {
  id: string;
  nickname: string;
  birth_year: number;
  birth_month: number;
  birth_day: number;
  result_code: number;
  animal: string;
  nature: string;
  personality: string;
  created_at: string;
};

export type CompatibilityReading = {
  id: string;
  person_a_nickname: string;
  person_a_birth_year: number;
  person_a_birth_month: number;
  person_a_birth_day: number;
  person_a_code: number;
  person_a_animal: string;
  person_a_nature: string;
  person_a_personality: string;
  person_b_nickname: string;
  person_b_birth_year: number;
  person_b_birth_month: number;
  person_b_birth_day: number;
  person_b_code: number;
  person_b_animal: string;
  person_b_nature: string;
  person_b_personality: string;
  score: number;
  grade: string;
  headline: string;
  created_at: string;
};

type Database = {
  public: {
    Tables: {
      readings: {
        Row: Reading;
        Insert: Omit<Reading, 'id' | 'created_at'>;
        Update: Partial<Omit<Reading, 'id' | 'created_at'>>;
        Relationships: [];
      };
      compatibility_readings: {
        Row: CompatibilityReading;
        Insert: Omit<CompatibilityReading, 'id' | 'created_at'>;
        Update: Partial<Omit<CompatibilityReading, 'id' | 'created_at'>>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};

let _client: ReturnType<typeof createClient<Database>> | null = null;
let _adminClient: ReturnType<typeof createClient<Database>> | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getSupabase() {
  if (!_client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error('Supabase env vars are not set');
    _client = createClient<Database>(url, key);
  }
  return _client;
}

/**
 * 서버 전용 관리자 클라이언트.
 * SUPABASE_SERVICE_ROLE_KEY가 설정되어 있으면 RLS를 우회해 관리자 전용 테이블을 조회합니다.
 */
export function getSupabaseAdmin() {
  if (!_adminClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
    }
    _adminClient = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return _adminClient;
}
