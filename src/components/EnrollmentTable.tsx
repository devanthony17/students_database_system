'use client'

import { useRouter } from 'next/navigation'
import CSVToolbar from '@/components/CSVToolbar'

type Enrollment = {
  enrollmentID: number
  courseCode: string
  trimester: string
  grade: string | null
  student: { fullName: string }
}

export default function EnrollmentTable({ enrollments }: { enrollments: Enrollment[] }) {
  const router = useRouter()

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
        <CSVToolbar
          exportUrl="/api/results/export"
          importUrl="/api/results/import"
          onImported={() => router.refresh()}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Student</th>
              <th>Course</th>
              <th>Trimester</th>
              <th>Grade</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.map(enrollment => (
              <tr key={enrollment.enrollmentID}>
                <td>{enrollment.enrollmentID}</td>
                <td>{enrollment.student.fullName}</td>
                <td>{enrollment.courseCode}</td>
                <td>{enrollment.trimester}</td>
                <td>
                  {enrollment.grade ? (
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background: enrollment.grade === 'F' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)',
                      color: enrollment.grade === 'F' ? '#ef4444' : '#22c55e',
                      fontWeight: 'bold'
                    }}>
                      {enrollment.grade}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-secondary)' }}>Pending</span>
                  )}
                </td>
              </tr>
            ))}
            {enrollments.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '24px' }}>No enrollments found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
