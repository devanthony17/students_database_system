import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import LecturerTable from '@/components/LecturerTable'

export const dynamic = 'force-dynamic'

async function addLecturer(formData: FormData) {
  'use server'
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    throw new Error('Unauthorized')
  }
  const fullName = formData.get('fullName') as string
  const department = formData.get('department') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string

  if (fullName && department && email) {
    await prisma.lecturer.create({
      data: {
        fullName,
        department,
        email,
        phone: phone || null,
      }
    })
    revalidatePath('/lecturers')
  }
}

export default async function LecturersPage() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    redirect('/')
  }

  const lecturers = await prisma.lecturer.findMany({
    orderBy: { fullName: 'asc' }
  })

  return (
    <div className="container animate-fade-in">
      <h1 className="title">Lecturers</h1>
      <p className="subtitle">Manage academic staff</p>

      <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
        {/* Add Lecturer Form */}
        <div className="glass-panel" style={{ height: 'fit-content' }}>
          <h2>Add Lecturer</h2>
          <form action={addLecturer} style={{ marginTop: '20px' }}>
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input type="text" id="fullName" name="fullName" required placeholder="e.g. Dr. Amina Boateng" />
            </div>
            
            <div className="form-group">
              <label htmlFor="department">Department</label>
              <input type="text" id="department" name="department" required placeholder="e.g. Computer Science" />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" name="email" required placeholder="a.boateng@ubids.edu.gh" />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone (Optional)</label>
              <input type="text" id="phone" name="phone" placeholder="e.g. 0244001001" />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>Add Staff</button>
          </form>
        </div>

        {/* Lecturers List */}
        <div className="glass-panel">
          <h2>Staff Directory</h2>
          <LecturerTable lecturers={lecturers} />
        </div>
      </div>
    </div>
  )
}
