import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'

import { calculateGPA, getClassification } from '@/lib/grading'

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

  const cgpa = calculateGPA(student.enrollments)
  const classification = getClassification(cgpa)

  return (
    <div className="container animate-fade-in">
      <h1 className="title">My Results</h1>
      <p className="subtitle">Welcome, {student.fullName}</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--accent-color)' }}>
          <h2 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Cumulative GPA</h2>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--accent-color)' }}>{cgpa.toFixed(2)}</div>
        </div>
        
        <div className="glass-panel" style={{ borderLeft: '4px solid #818cf8' }}>
          <h2 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Academic Class</h2>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{classification}</div>
        </div>

        <div className="glass-panel">
          <h2 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Student Info</h2>
          <div style={{ fontSize: '0.9rem' }}>
            <strong>ID:</strong> {student.studentID}<br/>
            <strong>Program:</strong> {student.program}
          </div>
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
                <th>Mark</th>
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
                  <td>{enrollment.mark ?? '-'}</td>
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
