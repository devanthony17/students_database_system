'use server'

import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function updateGrade(formData: FormData) {
  const enrollmentID = parseInt(formData.get('enrollmentID') as string)
  const grade = formData.get('grade') as string

  if (enrollmentID) {
    await prisma.enrollment.update({
      where: { enrollmentID },
      data: { grade: grade || null }
    })
    revalidatePath('/lecturer-dashboard')
  }
}
