import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  const students = await prisma.student.findMany({
    orderBy: { studentID: 'asc' }
  })

  const headers = ['studentID', 'fullName', 'program', 'level', 'dateOfBirth', 'email']
  const rows = students.map(s => [
    s.studentID,
    `"${s.fullName}"`,
    `"${s.program}"`,
    s.level,
    new Date(s.dateOfBirth).toISOString().split('T')[0],
    s.email
  ].join(','))

  const csv = [headers.join(','), ...rows].join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="students.csv"',
    },
  })
}
