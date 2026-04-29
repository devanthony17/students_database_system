import { NextResponse } from 'next/server'
import { auth } from '@/auth'

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const userRole = req.auth?.user?.role as string | undefined
  const pathname = req.nextUrl.pathname
  const isAuthPage = pathname.startsWith('/login')

  if (isAuthPage) {
    if (isLoggedIn) {
      if (userRole === 'STUDENT') return NextResponse.redirect(new URL('/student-dashboard', req.url))
      if (userRole === 'LECTURER') return NextResponse.redirect(new URL('/lecturer-dashboard', req.url))
      return NextResponse.redirect(new URL('/', req.url))
    }
    return null
  }

  if (!isLoggedIn) {
    return NextResponse.redirect(
      new URL(`/login`, req.url)
    )
  }

  // RBAC Routing
  if (userRole === 'STUDENT' && !pathname.startsWith('/student-dashboard')) {
    return NextResponse.redirect(new URL('/student-dashboard', req.url))
  }

  if (userRole === 'LECTURER' && !pathname.startsWith('/lecturer-dashboard')) {
    return NextResponse.redirect(new URL('/lecturer-dashboard', req.url))
  }

  if (userRole === 'ADMIN' && (pathname.startsWith('/student-dashboard') || pathname.startsWith('/lecturer-dashboard'))) {
     return NextResponse.redirect(new URL('/', req.url))
  }

  return null
})

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
