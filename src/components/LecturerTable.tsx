'use client'

import { useRouter } from 'next/navigation'
import CSVToolbar from '@/components/CSVToolbar'

type Lecturer = {
  lecturerID: number
  fullName: string
  department: string
  email: string
  phone: string | null
}

export default function LecturerTable({ lecturers }: { lecturers: Lecturer[] }) {
  const router = useRouter()

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
        <CSVToolbar
          exportUrl="/api/lecturers/export"
          importUrl="/api/lecturers/import"
          onImported={() => router.refresh()}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Department</th>
              <th>Contact</th>
            </tr>
          </thead>
          <tbody>
            {lecturers.map(lecturer => (
              <tr key={lecturer.lecturerID}>
                <td>{lecturer.lecturerID}</td>
                <td><strong>{lecturer.fullName}</strong></td>
                <td>{lecturer.department}</td>
                <td>
                  <div>{lecturer.email}</div>
                  {lecturer.phone && (
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {lecturer.phone}
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {lecturers.length === 0 && (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '24px' }}>
                  No lecturers found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
