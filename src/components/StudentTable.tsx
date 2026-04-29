'use client'

import { useRouter } from 'next/navigation'
import CSVToolbar from '@/components/CSVToolbar'

type Student = {
  studentID: string
  fullName: string
  program: string
  level: number
  email: string
}

export default function StudentTable({ students }: { students: Student[] }) {
  const router = useRouter()

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
        <CSVToolbar
          exportUrl="/api/students/export"
          importUrl="/api/students/import"
          onImported={() => router.refresh()}
        />
      </div>

      <div className="table-container" style={{ marginTop: '20px' }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Full Name</th>
              <th>Program</th>
              <th>Level</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {students.map(student => (
              <tr key={student.studentID}>
                <td>{student.studentID}</td>
                <td><strong>{student.fullName}</strong></td>
                <td>{student.program}</td>
                <td style={{ textAlign: 'center' }}>{student.level}</td>
                <td>{student.email}</td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '24px' }}>No students found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
