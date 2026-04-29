import { prisma } from '@/lib/prisma'
import DashboardCharts from '@/components/DashboardCharts'

export const dynamic = 'force-dynamic'

export default async function Dashboard() {
  const [
    studentCount, 
    lecturerCount, 
    courseCount, 
    enrollmentCount,
    studentByLevel,
    enrollmentByGrade,
    coursesWithCounts
  ] = await Promise.all([
    prisma.student.count(),
    prisma.lecturer.count(),
    prisma.course.count(),
    prisma.enrollment.count(),
    prisma.student.groupBy({
      by: ['level'],
      _count: { studentID: true }
    }),
    prisma.enrollment.groupBy({
      by: ['grade'],
      _count: { enrollmentID: true }
    }),
    prisma.course.findMany({
      select: {
        courseCode: true,
        _count: { select: { enrollments: true } }
      }
    })
  ])

  // Map data for charts
  const studentStats = studentByLevel.map(s => ({ level: s.level, count: s._count.studentID }))
  const gradeStats = enrollmentByGrade.map(g => ({ grade: g.grade ?? 'No Grade', count: g._count.enrollmentID }))
  const courseStats = coursesWithCounts.map(c => ({ code: c.courseCode, enrollments: c._count.enrollments }))

  return (
    <div className="container animate-fade-in">
      <h1 className="title">Dashboard</h1>
      <p className="subtitle">Welcome to the UBIDS Course Management System</p>

      <div className="grid-3" style={{ marginBottom: '32px' }}>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)' }}>Total Students</h3>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--accent-color)' }}>{studentCount}</p>
        </div>
        
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)' }}>Total Lecturers</h3>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', color: '#818cf8' }}>{lecturerCount}</p>
        </div>
        
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ color: 'var(--text-secondary)' }}>Active Courses</h3>
          <p style={{ fontSize: '3rem', fontWeight: 'bold', color: '#a78bfa' }}>{courseCount}</p>
        </div>
      </div>

      {/* Analytics Charts */}
      <DashboardCharts 
        studentStats={studentStats} 
        gradeStats={gradeStats} 
        courseStats={courseStats} 
      />
      
      <div className="glass-panel" style={{ marginTop: '32px' }}>
        <h2>System Overview</h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          The relational database system provides a structured and efficient way to manage academic data. 
          Use the navigation on the left to add, edit, or view records across different entities.
        </p>
      </div>
    </div>
  )
}
