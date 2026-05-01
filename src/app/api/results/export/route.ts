import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { auth } from '@/auth'

export async function GET() {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let whereClause = {}

  if (session.user.role === 'LECTURER') {
    const lecturer = await prisma.lecturer.findUnique({
      where: { email: session.user.email }
    })
    if (!lecturer) return NextResponse.json({ error: 'Lecturer not found' }, { status: 404 })
    whereClause = { course: { lecturerID: lecturer.lecturerID } }
  } else if (session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const enrollments = await prisma.enrollment.findMany({
    where: whereClause,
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
