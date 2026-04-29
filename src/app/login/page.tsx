'use client'

import { useActionState } from 'react'
import { authenticate } from './actions'

export default function LoginPage() {
  const [errorMessage, dispatch, isPending] = useActionState(
    authenticate,
    undefined,
  )

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', width: '100%', background: 'linear-gradient(135deg, var(--bg-color-1), var(--bg-color-2))' }}>
      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 className="title" style={{ fontSize: '2rem', marginBottom: '8px' }}>UBIDS CMS</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Sign in to manage the university database</p>
        </div>

        <form action={dispatch}>
          <div className="form-group">
            <label htmlFor="identifier">Email or Student ID</label>
            <input
              id="identifier"
              type="text"
              name="identifier"
              placeholder="e.g. UG0000001 or admin@ubids.edu.gh"
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: '32px' }}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              placeholder="••••••••"
              required
              minLength={6}
            />
          </div>
          
          <button className="btn-primary" style={{ width: '100%', marginBottom: '16px' }} disabled={isPending}>
            {isPending ? 'Signing in...' : 'Sign In'}
          </button>
          
          {errorMessage && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '12px', borderRadius: '8px', textAlign: 'center', fontSize: '0.9rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              {errorMessage}
            </div>
          )}
        </form>
        
        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <p>Login format for Students:</p>
          <p>User: <strong>Student ID</strong> (e.g. UG0000001)</p>
          <p>Pass: <strong>UBIDS@ID!2025</strong> (e.g. UBIDS@UG0000001!2025)</p>
        </div>
      </div>
    </div>
  )
}
