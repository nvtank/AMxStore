import { createClient } from '@supabase/supabase-js';
import { Database } from './types/supabase';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';

// Client cho frontend (với anon key)
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Client cho backend (với service key - có quyền admin)
export const supabaseAdmin = createClient<Database>(supabaseUrl, supabaseServiceKey);

// Export types
export * from './types/supabase';