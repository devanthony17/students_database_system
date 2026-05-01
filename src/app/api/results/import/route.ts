import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split('\n').map(l => l.trim()).filter(Boolean)
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
  return lines.slice(1).map(line => {
    const values: string[] = []
    let current = ''
    let inQuotes = false
    for (const ch of line) {
      if (ch === '"') { inQuotes = !inQuotes }
      else if (ch === ',' && !inQuotes) { values.push(current.trim()); current = '' }
      else { current += ch }
    }
    values.push(current.trim())
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']))
  })
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const isLecturer = session.user.role === 'LECTURER'
    const isAdmin = session.user.role === 'ADMIN'

    if (!isLecturer && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    let currentLecturer: any = null
    if (isLecturer) {
      currentLecturer = await prisma.lecturer.findUnique({
        where: { email: session.user.email }
      })
      if (!currentLecturer) return NextResponse.json({ error: 'Lecturer record not found' }, { status: 404 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const text = await file.text()
    const rows = parseCSV(text)

    if (rows.length === 0) {
      return NextResponse.json({ error: 'CSV is empty or invalid' }, { status: 400 })
    }

    let imported = 0
    const errors: string[] = []

    for (const row of rows) {
      try {
        // Support both numeric studentID and student email/name lookup
        const studentID = (row.studentID || row.StudentID || row.student_id || '').trim()
        const courseCode = (row.courseCode || row.CourseCode || row.course_code || '').trim()
        const trimester = (row.trimester || row.Trimester || '').trim().replace(/^"|"$/g, '')
        const grade = (row.grade || row.Grade || '').trim().replace(/^"|"$/g, '') || null

        if (!studentID || !courseCode || !trimester) {
          errors.push(`Row skipped (missing studentID, courseCode, or trimester): ${JSON.stringify(row)}`)
          continue
        }

        // Verify student and course exist
        const [student, course] = await Promise.all([
          prisma.student.findUnique({ where: { studentID } }),
          prisma.course.findUnique({ where: { courseCode } }),
        ])

        if (!student) {
          errors.push(`Row skipped (student ${studentID} not found): ${JSON.stringify(row)}`)
          continue
        }
        if (!course) {
          errors.push(`Row skipped (course "${courseCode}" not found): ${JSON.stringify(row)}`)
          continue
        }

        // Ownership Check for Lecturers
        if (isLecturer && course.lecturerID !== currentLecturer.lecturerID) {
          errors.push(`Row skipped (Forbidden: You do not teach course "${courseCode}"): ${JSON.stringify(row)}`)
          continue
        }

        // Valid grades only
        const validGrades = ['A', 'B', 'C', 'D', 'F', null]
        const normalizedGrade = grade ? grade.toUpperCase() : null
        if (normalizedGrade && !validGrades.includes(normalizedGrade)) {
          errors.push(`Row skipped (invalid grade "${grade}"): ${JSON.stringify(row)}`)
          continue
        }

        await prisma.enrollment.upsert({
          where: { studentID_courseCode_trimester: { studentID, courseCode, trimester } },
          update: { grade: normalizedGrade },
          create: { studentID, courseCode, trimester, grade: normalizedGrade },
        })

        imported++
      } catch (e: any) {
        errors.push(`Row error: ${e.message}`)
      }
    }

    return NextResponse.json({ imported, errors, total: rows.length })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
