import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { updateMark } from './actions'
import CSVToolbar from '@/components/CSVToolbar'

export const dynamic = 'force-dynamic'

export default async function LecturerDashboard() {
  const session = await auth()
  
  if (!session?.user?.email) {
    redirect('/login')
  }

  const lecturer = await prisma.lecturer.findUnique({
    where: { email: session.user.email },
    include: {
      courses: {
        include: {
          enrollments: {
            include: {
              student: true
            },
            orderBy: { studentID: 'asc' }
          }
        }
      }
    }
  })

  if (!lecturer) {
    return (
      <div className="container animate-fade-in">
        <h1 className="title">Lecturer Record Not Found</h1>
        <p className="subtitle">Please contact administration.</p>
      </div>
    )
  }

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 className="title" style={{ marginBottom: '8px' }}>My Classes</h1>
          <p className="subtitle">Welcome, {lecturer.fullName} ({lecturer.department})</p>
        </div>
        <div className="glass-panel" style={{ padding: '12px 20px' }}>
          <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem', fontWeight: 'bold' }}>Bulk Results Upload</p>
          <CSVToolbar 
            exportUrl="/api/results/export" 
            importUrl="/api/results/import" 
          />
        </div>
      </div>

      {lecturer.courses.map(course => (
        <div key={course.courseCode} className="glass-panel" style={{ marginBottom: '32px' }}>
          <div style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, color: 'var(--accent-color)' }}>{course.courseCode} - {course.title}</h2>
            <div style={{ display: 'flex', gap: '20px', marginTop: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Credits: {course.credits}</span>
              <span style={{ color: 'var(--text-secondary)' }}>Enrolled: {course.enrollments.length}</span>
            </div>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Trimester</th>
                  <th>Mark (0-100)</th>
                  <th>Grade</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {course.enrollments.map(enrollment => (
                  <tr key={enrollment.enrollmentID}>
                    <td>{enrollment.studentID}</td>
                    <td><strong>{enrollment.student.fullName}</strong></td>
                    <td>{enrollment.trimester}</td>
                    <td>
                      <form action={updateMark} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <input type="hidden" name="enrollmentID" value={enrollment.enrollmentID} />
                        <input 
                          type="number" 
                          name="mark" 
                          step="0.1" 
                          min="0" 
                          max="100" 
                          defaultValue={enrollment.mark || ''} 
                          style={{ padding: '6px', width: '80px' }}
                          placeholder="Score"
                          required
                        />
                        <button type="submit" className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>Save</button>
                      </form>
                    </td>
                    <td>
                      {enrollment.grade ? (
                        <span style={{ 
                          fontWeight: 'bold', 
                          color: enrollment.grade === 'F' ? '#ef4444' : '#22c55e',
                          background: enrollment.grade === 'F' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                          padding: '4px 10px',
                          borderRadius: '6px'
                        }}>
                          {enrollment.grade}
                        </span>
                      ) : '-'}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {enrollment.mark ? 'Graded' : 'Pending'}
                    </td>
                  </tr>
                ))}
                {course.enrollments.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '24px' }}>No students enrolled.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {lecturer.courses.length === 0 && (
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>You are not assigned to teach any courses currently.</p>
        </div>
      )}
    </div>
  )
}
