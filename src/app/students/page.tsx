import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import StudentTable from '@/components/StudentTable'

export const dynamic = 'force-dynamic'

async function addStudent(formData: FormData) {
  'use server'
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    throw new Error('Unauthorized')
  }
  const fullName = formData.get('fullName') as string
  const program = formData.get('program') as string
  const email = formData.get('email') as string
  const dateOfBirth = formData.get('dateOfBirth') as string
  const level = parseInt(formData.get('level') as string || '100')

  if (fullName && program && email && dateOfBirth) {
    const lastStudent = await prisma.student.findFirst({
      orderBy: { studentID: 'desc' }
    })
    const lastNum = lastStudent ? parseInt(lastStudent.studentID.replace('UG', '')) : 0
    const studentID = `UG${(lastNum + 1).toString().padStart(7, '0')}`

    await prisma.student.create({
      data: {
        studentID,
        fullName,
        program,
        level,
        email,
        dateOfBirth: new Date(dateOfBirth),
      }
    })
    revalidatePath('/students')
  }
}

export default async function StudentsPage({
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

  const students = await prisma.student.findMany({
    where: levelFilter ? { level: levelFilter } : {},
    orderBy: { fullName: 'asc' }
  })

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 className="title" style={{ margin: 0 }}>Students</h1>
          <p className="subtitle" style={{ margin: 0 }}>Manage all registered students in the system</p>
        </div>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
        {/* Add Student Form */}
        <div className="glass-panel" style={{ height: 'fit-content' }}>
          <h2>Add New Student</h2>
          <form action={addStudent} style={{ marginTop: '20px' }}>
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input type="text" id="fullName" name="fullName" required placeholder="e.g. John Doe" />
            </div>
            
            <div className="form-group">
              <label htmlFor="program">Program</label>
              <input type="text" id="program" name="program" required placeholder="e.g. BSc Computer Science" />
            </div>

            <div className="form-group">
              <label htmlFor="level">Level</label>
              <select id="level" name="level" required defaultValue="100">
                <option value="100">Level 100</option>
                <option value="200">Level 200</option>
                <option value="300">Level 300</option>
                <option value="400">Level 400</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name="email" required placeholder="john@student.ubids.edu.gh" />
            </div>

            <div className="form-group">
              <label htmlFor="dateOfBirth">Date of Birth</label>
              <input type="date" id="dateOfBirth" name="dateOfBirth" required />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>Register Student</button>
          </form>
        </div>

        {/* Students List */}
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>Student Directory</h2>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Filter Level:</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <a href="/students" className={`btn-secondary ${!levelFilter ? 'active' : ''}`} style={{ padding: '4px 10px', fontSize: '0.8rem', backgroundColor: !levelFilter ? 'var(--accent-color)' : '' }}>All</a>
                {[100, 200, 300, 400].map(l => (
                  <a 
                    key={l} 
                    href={`/students?level=${l}`} 
                    className={`btn-secondary ${levelFilter === l ? 'active' : ''}`}
                    style={{ padding: '4px 10px', fontSize: '0.8rem', backgroundColor: levelFilter === l ? 'var(--accent-color)' : '' }}
                  >
                    {l}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <StudentTable students={students} />
        </div>
      </div>
    </div>
  )
}
