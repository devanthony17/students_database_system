'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'

export async function updateGrade(formData: FormData) {
  const session = await auth()
  if (!session?.user?.email || session.user.role !== 'LECTURER') {
    throw new Error('Unauthorized')
  }

  const enrollmentID = parseInt(formData.get('enrollmentID') as string)
  const grade = formData.get('grade') as string

  if (enrollmentID) {
    // Verify that this enrollment belongs to a course taught by this lecturer
    const enrollment = await prisma.enrollment.findUnique({
      where: { enrollmentID },
      include: {
        course: true
      }
    })

    const lecturer = await prisma.lecturer.findUnique({
      where: { email: session.user.email }
    })

    if (!enrollment || !lecturer || enrollment.course.lecturerID !== lecturer.lecturerID) {
      throw new Error('Unauthorized: You do not teach this course')
    }

    await prisma.enrollment.update({
      where: { enrollmentID },
      data: { grade: grade || null }
    })
    revalidatePath('/lecturer-dashboard')
  }
}
