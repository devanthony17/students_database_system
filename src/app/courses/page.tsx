import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import CourseTable from '@/components/CourseTable'

export const dynamic = 'force-dynamic'

async function addCourse(formData: FormData) {
  'use server'
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    throw new Error('Unauthorized')
  }
  const courseCode = formData.get('courseCode') as string
  const title = formData.get('title') as string
  const credits = parseInt(formData.get('credits') as string)
  const lecturerID = parseInt(formData.get('lecturerID') as string)

  if (courseCode && title && credits && lecturerID) {
    await prisma.course.create({
      data: {
        courseCode,
        title,
        credits,
        lecturerID,
      }
    })
    revalidatePath('/courses')
  }
}

export default async function CoursesPage() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    redirect('/')
  }

  const [courses, lecturers] = await Promise.all([
    prisma.course.findMany({
      include: { lecturer: true },
      orderBy: { courseCode: 'asc' }
    }),
    prisma.lecturer.findMany({
      orderBy: { fullName: 'asc' }
    })
  ])

  return (
    <div className="container animate-fade-in">
      <h1 className="title">Courses</h1>
      <p className="subtitle">Manage course offerings and assign lecturers</p>

      <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
        {/* Add Course Form */}
        <div className="glass-panel" style={{ height: 'fit-content' }}>
          <h2>Add Course</h2>
          <form action={addCourse} style={{ marginTop: '20px' }}>
            <div className="form-group">
              <label htmlFor="courseCode">Course Code</label>
              <input type="text" id="courseCode" name="courseCode" required placeholder="e.g. CSC101" />
            </div>
            
            <div className="form-group">
              <label htmlFor="title">Course Title</label>
              <input type="text" id="title" name="title" required placeholder="e.g. Intro to Programming" />
            </div>

            <div className="form-group">
              <label htmlFor="credits">Credit Hours</label>
              <input type="number" id="credits" name="credits" min="1" max="6" required placeholder="3" />
            </div>

            <div className="form-group">
              <label htmlFor="lecturerID">Assigned Lecturer</label>
              <select id="lecturerID" name="lecturerID" required>
                <option value="">-- Select Lecturer --</option>
                {lecturers.map(l => (
                  <option key={l.lecturerID} value={l.lecturerID}>{l.fullName}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>Create Course</button>
          </form>
        </div>

        {/* Courses List */}
        <div className="glass-panel">
          <h2>Course Catalog</h2>
          <CourseTable courses={courses} />
        </div>
      </div>
    </div>
  )
}
