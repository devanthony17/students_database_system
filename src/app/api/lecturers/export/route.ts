import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  const lecturers = await prisma.lecturer.findMany({
    orderBy: { lecturerID: 'asc' }
  })

  const headers = ['lecturerID', 'fullName', 'department', 'email', 'phone']
  const rows = lecturers.map(l => [
    l.lecturerID,
    `"${l.fullName}"`,
    `"${l.department}"`,
    l.email,
    l.phone || ''
  ].join(','))

  const csv = [headers.join(','), ...rows].join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="lecturers.csv"',
    },
  })
}
