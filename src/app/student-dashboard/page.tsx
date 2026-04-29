import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function StudentDashboard() {
  const session = await auth()
  
  if (!session?.user?.email) {
    redirect('/login')
  }

  const student = await prisma.student.findUnique({
    where: { email: session.user.email },
    include: {
      enrollments: {
        include: {
          course: true
        },
        orderBy: { trimester: 'desc' }
      }
    }
  })

  if (!student) {
    return (
      <div className="container animate-fade-in">
        <h1 className="title">Student Record Not Found</h1>
        <p className="subtitle">Please contact administration.</p>
      </div>
    )
  }

  return (
    <div className="container animate-fade-in">
      <h1 className="title">My Results</h1>
      <p className="subtitle">Welcome, {student.fullName}</p>

      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>Student Information</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div><strong>Student ID:</strong> {student.studentID}</div>
          <div><strong>Program:</strong> {student.program}</div>
          <div><strong>Email:</strong> {student.email}</div>
          <div><strong>Date of Birth:</strong> {new Date(student.dateOfBirth).toLocaleDateString()}</div>
        </div>
      </div>

      <div className="glass-panel">
        <h2>Academic Record</h2>
        <div className="table-container" style={{ marginTop: '20px' }}>
          <table>
            <thead>
              <tr>
                <th>Course Code</th>
                <th>Course Title</th>
                <th>Credits</th>
                <th>Trimester</th>
                <th>Grade</th>
              </tr>
            </thead>
            <tbody>
              {student.enrollments.map(enrollment => (
                <tr key={enrollment.enrollmentID}>
                  <td><strong>{enrollment.courseCode}</strong></td>
                  <td>{enrollment.course.title}</td>
                  <td>{enrollment.course.credits}</td>
                  <td>{enrollment.trimester}</td>
                  <td>
                    {enrollment.grade ? (
                      <span style={{ 
                        padding: '4px 8px', 
                        borderRadius: '4px', 
                        background: enrollment.grade === 'F' ? 'rgba(2ef, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)',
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
              {student.enrollments.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '24px' }}>No courses registered yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
