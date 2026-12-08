import { NextResponse, type NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  if (request.cookies.has('inventory_session')) return NextResponse.next()
  const login = new URL('/login', request.url)
  login.searchParams.set('next', request.nextUrl.pathname)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ['/repuestos/:path*', '/categorias/:path*', '/vehiculos/:path*', '/ordenes/:path*', '/movimientos/:path*', '/clientes/:path*', '/auditoria/:path*', '/admin/:path*'],
}
