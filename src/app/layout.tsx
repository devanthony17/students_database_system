import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'
import Image from 'next/image'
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
            <aside style={{ 
              width: '280px', 
              padding: '32px 20px', 
              borderRight: '1px solid var(--glass-border)', 
              background: 'rgba(15, 23, 42, 0.6)', 
              backdropFilter: 'blur(10px)',
              display: 'flex', 
              flexDirection: 'column',
              boxShadow: '10px 0 30px rgba(0,0,0,0.1)'
            }}>
              {/* Logo and Title Header */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px', 
                marginBottom: '48px',
                padding: '0 8px'
              }}>
                <div style={{ 
                  width: '48px', 
                  height: '48px', 
                  position: 'relative',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: 'white',
                  padding: '4px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}>
                  <img 
                    src="/logo.png" 
                    alt="UBIDS Logo" 
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span className="title" style={{ fontSize: '1.25rem', lineHeight: '1', margin: 0 }}>UBIDS</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', letterSpacing: '0.1em' }}>CMS SYSTEM</span>
                </div>
              </div>

              <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                {session.user.role === 'ADMIN' && (
                  <>
                    <Link href="/" className="sidebar-link">Dashboard</Link>
                    <Link href="/students" className="sidebar-link">Students</Link>
                    <Link href="/lecturers" className="sidebar-link">Lecturers</Link>
                    <Link href="/courses" className="sidebar-link">Courses</Link>
                    <Link href="/enrollments" className="sidebar-link">Enrollments</Link>
                    <Link href="/reports" className="sidebar-link">Reports</Link>
                  </>
                )}
                
                {session.user.role === 'LECTURER' && (
                  <Link href="/lecturer-dashboard" className="sidebar-link">My Classes</Link>
                )}
                
                {session.user.role === 'STUDENT' && (
                  <Link href="/student-dashboard" className="sidebar-link">My Results</Link>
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
