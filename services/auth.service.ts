import { supabaseClient } from "./supabase/client"
import { loginSchema } from "@/schema/loginSchema"
import { z } from "zod"

export async function login(payload: z.infer<typeof loginSchema>) {
  const { email, password } = payload;

  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email,
      password,
    })

  if (error) {
    throw new Error(error.message)
  }

  return data
}

export async function logout() {
  const { error } = await supabaseClient.auth.signOut()

  if (error) {
    throw new Error(error.message)
  }

  return true
}
