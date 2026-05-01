import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import PrintButton from '@/components/PrintButton'
import CSVToolbar from '@/components/CSVToolbar'

export const dynamic = 'force-dynamic'

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ level?: string }>
}) {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    redirect('/')
  }

  const { level } = await searchParams
  const levelFilter = level ? parseInt(level) : undefined

  const courses = await prisma.course.findMany({
    where: levelFilter ? { level: levelFilter } : {},
    include: {
      enrollments: {
        include: {
          student: true
        }
      },
      lecturer: true
    },
    orderBy: { courseCode: 'asc' }
  })

  // Analytics Processing
  const coursePerformance = courses.map(c => {
    const total = c.enrollments.length
    const passed = c.enrollments.filter(e => e.grade && ['A', 'B', 'C', 'D'].includes(e.grade)).length
    const failed = c.enrollments.filter(e => e.grade === 'F').length
    const passRate = total > 0 ? (passed / total) * 100 : 0
    return { ...c, passRate, passed, failed }
  })

  const lowPerforming = coursePerformance
    .filter(c => c.enrollments.length > 0 && c.passRate < 60)
    .sort((a, b) => a.passRate - b.passRate)
  
  const highPerforming = coursePerformance
    .filter(c => c.enrollments.length > 0 && c.passRate >= 85)
    .sort((a, b) => b.passRate - a.passRate)

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1 className="title" style={{ marginBottom: '8px' }}>Performance & Enrollment Report</h1>
          <p className="subtitle" style={{ margin: 0 }}>Generated on: {new Date().toLocaleDateString()} {levelFilter ? `| Level ${levelFilter}` : '| All Levels'}</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '8px', marginRight: '16px' }}>
            <a href="/reports" className={`btn-secondary ${!levelFilter ? 'active' : ''}`} style={{ padding: '6px 12px', fontSize: '0.85rem', backgroundColor: !levelFilter ? 'var(--accent-color)' : '' }}>All</a>
            {[100, 200, 300, 400].map(l => (
              <a 
                key={l} 
                href={`/reports?level=${l}`} 
                className={`btn-secondary ${levelFilter === l ? 'active' : ''}`}
                style={{ padding: '6px 12px', fontSize: '0.85rem', backgroundColor: levelFilter === l ? 'var(--accent-color)' : '' }}
              >
                {l}
              </a>
            ))}
          </div>
          <CSVToolbar exportUrl="/api/results/export" />
          <PrintButton />
        </div>
      </div>

      {/* Insights Section */}
      <div className="grid-3" style={{ marginBottom: '32px' }}>
        <div className="glass-panel" style={{ borderLeft: '4px solid #ef4444' }}>
          <h3 style={{ color: '#ef4444', marginBottom: '12px' }}>Low Performing Courses</h3>
          {lowPerforming.length > 0 ? (
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              {lowPerforming.slice(0, 3).map(c => (
                <li key={c.courseCode} style={{ marginBottom: '8px' }}>
                  <strong>{c.courseCode}</strong>: {c.passRate.toFixed(1)}% Pass Rate
                </li>
              ))}
            </ul>
          ) : <p>None identified at this level.</p>}
        </div>

        <div className="glass-panel" style={{ borderLeft: '4px solid #22c55e' }}>
          <h3 style={{ color: '#22c55e', marginBottom: '12px' }}>High Performing Courses</h3>
          {highPerforming.length > 0 ? (
            <ul style={{ paddingLeft: '20px', margin: 0 }}>
              {highPerforming.slice(0, 3).map(c => (
                <li key={c.courseCode} style={{ marginBottom: '8px' }}>
                  <strong>{c.courseCode}</strong>: {c.passRate.toFixed(1)}% Pass Rate
                </li>
              ))}
            </ul>
          ) : <p>None identified at this level.</p>}
        </div>

        <div className="glass-panel" style={{ borderLeft: '4px solid var(--accent-color)' }}>
          <h3 style={{ color: 'var(--accent-color)', marginBottom: '12px' }}>Recommendations</h3>
          <div style={{ fontSize: '0.9rem', lineHeight: '1.5' }}>
            {lowPerforming.length > 0 ? (
              <p>⚠️ <strong>Immediate Attention:</strong> Schedule review meetings with lecturers of courses with &lt;60% pass rate ({lowPerforming.map(c => c.courseCode).join(', ')}).</p>
            ) : (
              <p>✅ <strong>Academic Health:</strong> Performance is stable. No urgent interventions needed.</p>
            )}
            {highPerforming.length > 2 && (
              <p>🌟 <strong>Best Practice:</strong> Consider {highPerforming[0].lecturer.fullName}'s teaching methodology for faculty workshops.</p>
            )}
          </div>
        </div>
      </div>

      {/* Course Details List */}
      <div className="grid-3" style={{ gridTemplateColumns: '1fr' }}>
        {coursePerformance.map(course => (
          <div key={course.courseCode} className="glass-panel" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px', marginBottom: '16px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ margin: 0, color: 'var(--accent-color)' }}>{course.courseCode} - {course.title}</h2>
                <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Lecturer: {course.lecturer.fullName}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: course.passRate < 60 ? '#ef4444' : '#22c55e' }}>
                  {course.passRate.toFixed(1)}% Pass Rate
                </div>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  {course.passed} Passed | {course.failed} Failed
                </span>
              </div>
            </div>
            
            {course.enrollments.length > 0 ? (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Student Name</th>
                      <th>Program</th>
                      <th>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {course.enrollments.map(enrollment => (
                      <tr key={enrollment.enrollmentID}>
                        <td>{enrollment.studentID}</td>
                        <td><strong>{enrollment.student.fullName}</strong></td>
                        <td>{enrollment.student.program}</td>
                        <td style={{ fontWeight: 'bold', color: enrollment.grade === 'F' ? '#ef4444' : '#22c55e' }}>
                          {enrollment.grade || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', padding: '16px 0' }}>No students currently enrolled.</p>
            )}
          </div>
        ))}
      </div>
      
      {/* Print styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body { background: white; color: black; }
          .glass-panel { border: 1px solid #ccc; box-shadow: none; background: white; break-inside: avoid; }
          .btn-secondary { display: none !important; }
          .title { background: none; -webkit-text-fill-color: black; color: black; }
          aside { display: none !important; }
          .container { max-width: 100%; padding: 0; }
        }
      `}} />
    </div>
  )
}
