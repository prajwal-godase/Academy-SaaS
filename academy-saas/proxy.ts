import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"

export async function proxy(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.AUTH_SECRET })
  const path = req.nextUrl.pathname

  // Public routes (login)
  if (path === "/login") {
    if (token) {
      const role = token.role as string
      if (role === "admin") return NextResponse.redirect(new URL("/admin", req.url))
      if (role === "tutor") return NextResponse.redirect(new URL("/tutor", req.url))
      if (role === "student") return NextResponse.redirect(new URL("/student", req.url))
    }
    return NextResponse.next()
  }

  // Root
  if (path === "/") {
    if (!token) return NextResponse.redirect(new URL("/login", req.url))
    const role = token.role as string
    if (role === "admin") return NextResponse.redirect(new URL("/admin", req.url))
    if (role === "tutor") return NextResponse.redirect(new URL("/tutor", req.url))
    if (role === "student") return NextResponse.redirect(new URL("/student", req.url))
    return NextResponse.redirect(new URL("/login", req.url))
  }

  // Protected routes — require auth
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  const role = token.role as string

  if (path.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(new URL("/login", req.url))
  }
  if (path.startsWith("/tutor") && role !== "tutor") {
    return NextResponse.redirect(new URL("/login", req.url))
  }
  if (path.startsWith("/student") && role !== "student") {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
