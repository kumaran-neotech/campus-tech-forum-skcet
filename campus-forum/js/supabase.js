import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://yxjhhxqzjfkciunngorp.supabase.co";
const SUPABASE_KEY = "sb_publishable_3vVp9MNp_2Kt8-RFbFPXwQ_dMcQFUhY";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
