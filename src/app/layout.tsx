import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'
import { auth, signOut } from '@/auth'

export const metadata: Metadata = {
  title: 'UBIDS Course Management',
  description: 'Relational Database System for UBIDS',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  return (
    <html lang="en">
      <body>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          {/* Sidebar */}
          {session?.user && (
            <aside style={{ width: '260px', padding: '32px 24px', borderRight: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column' }}>
              <div className="title" style={{ fontSize: '1.5rem', marginBottom: '40px' }}>UBIDS CMS</div>
              <nav style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
                {session.user.role === 'ADMIN' && (
                  <>
                    <Link href="/" className="btn-secondary" style={{ border: 'none', background: 'transparent', textAlign: 'left' }}>Dashboard</Link>
                    <Link href="/students" className="btn-secondary" style={{ border: 'none', background: 'transparent', textAlign: 'left' }}>Students</Link>
                    <Link href="/lecturers" className="btn-secondary" style={{ border: 'none', background: 'transparent', textAlign: 'left' }}>Lecturers</Link>
                    <Link href="/courses" className="btn-secondary" style={{ border: 'none', background: 'transparent', textAlign: 'left' }}>Courses</Link>
                    <Link href="/enrollments" className="btn-secondary" style={{ border: 'none', background: 'transparent', textAlign: 'left' }}>Enrollments</Link>
                    <Link href="/reports" className="btn-secondary" style={{ border: 'none', background: 'transparent', textAlign: 'left' }}>Reports</Link>
                  </>
                )}
                
                {session.user.role === 'LECTURER' && (
                  <Link href="/lecturer-dashboard" className="btn-secondary" style={{ border: 'none', background: 'transparent', textAlign: 'left' }}>My Classes</Link>
                )}
                
                {session.user.role === 'STUDENT' && (
                  <Link href="/student-dashboard" className="btn-secondary" style={{ border: 'none', background: 'transparent', textAlign: 'left' }}>My Results</Link>
                )}
              </nav>
              
              <div style={{ marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '24px' }}>
                <div style={{ marginBottom: '16px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Logged in as:<br/>
                  <strong style={{ color: 'var(--text-primary)' }}>{session.user.email}</strong>
                </div>
                <form action={async () => {
                  'use server';
                  await signOut();
                }}>
                  <button type="submit" className="btn-secondary" style={{ width: '100%', borderColor: 'rgba(239, 68, 68, 0.3)', color: '#ef4444' }}>
                    Sign Out
                  </button>
                </form>
              </div>
            </aside>
          )}
          
          {/* Main Content */}
          <main style={{ flex: 1, overflowY: 'auto' }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
