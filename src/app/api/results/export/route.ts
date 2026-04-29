import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  const enrollments = await prisma.enrollment.findMany({
    include: {
      student: true,
      course: { include: { lecturer: true } }
    },
    orderBy: { enrollmentID: 'asc' }
  })

  const headers = ['enrollmentID', 'studentID', 'studentName', 'courseCode', 'courseTitle', 'lecturerName', 'trimester', 'grade']
  const rows = enrollments.map(e => [
    e.enrollmentID,
    e.studentID,
    `"${e.student.fullName}"`,
    e.courseCode,
    `"${e.course.title}"`,
    `"${e.course.lecturer.fullName}"`,
    `"${e.trimester}"`,
    e.grade ?? ''
  ].join(','))

  const csv = [headers.join(','), ...rows].join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="results.csv"',
    },
  })
}
