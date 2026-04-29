'use client'

import { useRouter } from 'next/navigation'
import CSVToolbar from '@/components/CSVToolbar'

type Course = {
  courseCode: string
  title: string
  credits: number
  level: number
  lecturer: { fullName: string }
}

export default function CourseTable({ courses }: { courses: Course[] }) {
  const router = useRouter()

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
        <CSVToolbar
          exportUrl="/api/courses/export"
          importUrl="/api/courses/import"
          onImported={() => router.refresh()}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Title</th>
              <th>Credits</th>
              <th>Level</th>
              <th>Assigned To</th>
            </tr>
          </thead>
          <tbody>
            {courses.map(course => (
              <tr key={course.courseCode}>
                <td><strong>{course.courseCode}</strong></td>
                <td>{course.title}</td>
                <td style={{ textAlign: 'center' }}>{course.credits}</td>
                <td style={{ textAlign: 'center' }}>{course.level}</td>
                <td>{course.lecturer.fullName}</td>
              </tr>
            ))}
            {courses.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '24px' }}>
                  No courses found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
