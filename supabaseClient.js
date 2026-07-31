import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";
import { auth } from "./firebaseConfig";


const supabaseUrl = "https://lyrbwupbakxyualuqqmv.supabase.co";
const supabaseAnonKey = "sb_publishable_C2bEChc-kdacWw-lkF1aQQ_wAxJcYxP";
export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey,
  {
    accessToken: async () => {
      if (!auth.currentUser) return null;
      return auth.currentUser.getIdToken();
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
);