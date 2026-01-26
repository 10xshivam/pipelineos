import { NextResponse } from "next/server";
import { supabaseAuthServer } from "@/services/supabase/auth-server";

const PUBLIC_PATHS = ["/login", "/signup"];
const PROTECTED_PATHS = ["/dashboard"];

function isPublicPath(path: string) {
  return PUBLIC_PATHS.some(
    (publicPath) => path === publicPath || path.startsWith(publicPath + "/"),
  );
}

function isProtectedPath(path: string) {
  return PROTECTED_PATHS.some(
    (protectedPath) =>
      path === protectedPath || path.startsWith(protectedPath + "/"),
  );
}

export async function proxy(req: Request) {
  const url = new URL(req.url);
  const path = url.pathname;

  const supabase = await supabaseAuthServer();
  const { data } = await supabase.auth.getSession();
  const isLoggedIn = !!data.session;

  if (isLoggedIn && isPublicPath(path)) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }
  if (!isLoggedIn && isProtectedPath(path)) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"],
};
