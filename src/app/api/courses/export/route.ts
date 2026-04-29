import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  const courses = await prisma.course.findMany({
    include: { lecturer: true },
    orderBy: { courseCode: 'asc' }
  })

  const headers = ['courseCode', 'title', 'credits', 'level', 'lecturerEmail', 'lecturerName']
  const rows = courses.map(c => [
    c.courseCode,
    `"${c.title}"`,
    c.credits,
    c.level,
    c.lecturer.email,
    `"${c.lecturer.fullName}"`
  ].join(','))

  const csv = [headers.join(','), ...rows].join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="courses.csv"',
    },
  })
}
