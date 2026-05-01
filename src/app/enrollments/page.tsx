import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import EnrollmentTable from '@/components/EnrollmentTable'

export const dynamic = 'force-dynamic'

async function addEnrollment(formData: FormData) {
  'use server'
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    throw new Error('Unauthorized')
  }
  const studentID = formData.get('studentID') as string
  const courseCode = formData.get('courseCode') as string
  const trimester = formData.get('trimester') as string
  const grade = formData.get('grade') as string

  if (studentID && courseCode && trimester) {
    try {
      await prisma.enrollment.create({
        data: {
          studentID,
          courseCode,
          trimester,
          grade: grade || null,
        }
      })
      revalidatePath('/enrollments')
    } catch (e) {
      console.error(e)
      // Could handle unique constraint error here
    }
  }
}

export default async function EnrollmentsPage() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    redirect('/')
  }

  const [enrollments, students, courses] = await Promise.all([
    prisma.enrollment.findMany({
      include: { student: true, course: true },
      orderBy: { enrollmentID: 'desc' }
    }),
    prisma.student.findMany({ orderBy: { fullName: 'asc' } }),
    prisma.course.findMany({ orderBy: { courseCode: 'asc' } })
  ])

  return (
    <div className="container animate-fade-in">
      <h1 className="title">Enrollments & Results</h1>
      <p className="subtitle">Register students for courses and manage grades</p>

      <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
        {/* Add Enrollment Form */}
        <div className="glass-panel" style={{ height: 'fit-content' }}>
          <h2>New Enrollment</h2>
          <form action={addEnrollment} style={{ marginTop: '20px' }}>
            <div className="form-group">
              <label htmlFor="studentID">Student</label>
              <select id="studentID" name="studentID" required>
                <option value="">-- Select Student --</option>
                {students.map(s => (
                  <option key={s.studentID} value={s.studentID}>{s.fullName} ({s.studentID})</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="courseCode">Course</label>
              <select id="courseCode" name="courseCode" required>
                <option value="">-- Select Course --</option>
                {courses.map(c => (
                  <option key={c.courseCode} value={c.courseCode}>{c.courseCode} - {c.title}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="trimester">Trimester</label>
              <input type="text" id="trimester" name="trimester" required placeholder="e.g. 2025-First" />
            </div>

            <div className="form-group">
              <label htmlFor="grade">Grade (Optional)</label>
              <select id="grade" name="grade">
                <option value="">-- Not Graded Yet --</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
                <option value="F">F</option>
              </select>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>Enroll Student</button>
          </form>
        </div>

        {/* Enrollments List */}
        <div className="glass-panel">
          <h2>Enrollment Records</h2>
          <EnrollmentTable enrollments={enrollments} />
        </div>
      </div>
    </div>
  )
}
