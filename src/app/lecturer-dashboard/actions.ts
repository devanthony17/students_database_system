'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { calculateGrade } from '@/lib/grading'

export async function updateMark(formData: FormData) {
  const session = await auth()
  if (!session?.user?.email || session.user.role !== 'LECTURER') {
    throw new Error('Unauthorized')
  }

  const enrollmentID = parseInt(formData.get('enrollmentID') as string)
  const mark = parseFloat(formData.get('mark') as string)

  if (enrollmentID && !isNaN(mark)) {
    // Verify ownership
    const enrollment = await prisma.enrollment.findUnique({
      where: { enrollmentID },
      include: { course: true }
    })

    const lecturer = await prisma.lecturer.findUnique({
      where: { email: session.user.email }
    })

    if (!enrollment || !lecturer || enrollment.course.lecturerID !== lecturer.lecturerID) {
      throw new Error('Unauthorized: You do not teach this course')
    }

    // Calculate grade based on mark
    const { grade } = calculateGrade(mark)

    await prisma.enrollment.update({
      where: { enrollmentID },
      data: { 
        mark: mark,
        grade: grade 
      }
    })
    revalidatePath('/lecturer-dashboard')
  }
}
