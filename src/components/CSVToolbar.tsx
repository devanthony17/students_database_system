'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

export default function CSVToolbar({ exportUrl, importUrl, onImported }: {
  exportUrl: string
  importUrl?: string
  onImported?: () => void
}) {
  const [importing, setImporting] = useState(false)
  const router = useRouter()
  const [result, setResult] = useState<{
    imported?: number
    errors?: string[]
    total?: number
    error?: string
  } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImporting(true)
    setResult(null)

    const formData = new FormData()
    formData.append('file', file)

    const res = await fetch(importUrl!, { method: 'POST', body: formData })
    const data = await res.json()
    setResult(data)
    setImporting(false)
    if (fileRef.current) fileRef.current.value = ''
    if (data.imported > 0) {
      router.refresh()
      if (onImported) onImported()
    }
  }

  // Determine status style
  const hasErrors = !!(result?.errors && result.errors.length > 0)
  const isSuccess = !result?.error && result?.imported !== undefined
  const isPartial = isSuccess && hasErrors && (result?.imported ?? 0) > 0
  const isFullFail = !!(result?.error || (hasErrors && !result?.imported))

  const statusColor = isFullFail ? '#ef4444' : isPartial ? '#f59e0b' : '#22c55e'
  const statusBg    = isFullFail ? 'rgba(239,68,68,0.15)' : isPartial ? 'rgba(245,158,11,0.15)' : 'rgba(34,197,94,0.15)'

  return (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
      <a href={exportUrl} download className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
        </svg>
        Export CSV
      </a>

      {importUrl && (
        <label className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l4-4m0 0l4 4m-4-4v12"/>
          </svg>
          {importing ? 'Importing...' : 'Import CSV'}
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            onChange={handleImport}
            style={{ display: 'none' }}
            disabled={importing}
          />
        </label>
      )}

      {result && (
        <div style={{
          padding: '8px 14px',
          borderRadius: '8px',
          fontSize: '0.85rem',
          background: statusBg,
          color: statusColor,
          border: '1px solid currentColor'
        }}>
          {result.error
            ? `✗ ${result.error}`
            : `✓ ${result.imported} of ${result.total} rows imported${hasErrors ? ` (${result.errors!.length} skipped)` : ''}`
          }
        </div>
      )}
    </div>
  )
}
