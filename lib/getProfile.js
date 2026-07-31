import { auth } from "../firebaseConfig";
import { supabase } from "../supabaseClient";

export async function getMyProfile() {
  const user = auth.currentUser;
  if (!user) return null;

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("firebase_uid", user.uid)
    .maybeSingle();

  if (error) throw error;
  return data;
}