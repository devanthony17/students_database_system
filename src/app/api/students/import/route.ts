import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split('\n').map(l => l.trim()).filter(Boolean)
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
  return lines.slice(1).map(line => {
    // Handle quoted fields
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

    const hashedPassword = await bcrypt.hash('password123', 10)
    let imported = 0
    const errors: string[] = []

    for (const row of rows) {
      try {
        const dob = new Date(row.dateOfBirth || row.DateOfBirth || row.date_of_birth)
        if (isNaN(dob.getTime())) {
          errors.push(`Row skipped (invalid date): ${JSON.stringify(row)}`)
          continue
        }

        const email = (row.email || row.Email || '').trim()
        const fullName = (row.fullName || row.full_name || row.name || row.Name || '').trim()
        const program = (row.program || row.Program || row.department || '').trim()
        const level = parseInt(row.level || row.Level || '100')
        let studentID = (row.studentID || row.StudentID || row.student_id || '').trim()

        if (!email || !fullName) {
          errors.push(`Row skipped (missing email or name): ${JSON.stringify(row)}`)
          continue
        }

        // Generate ID if missing
        if (!studentID) {
          const lastStudent = await prisma.student.findFirst({
            orderBy: { studentID: 'desc' }
          })
          const lastNum = lastStudent ? parseInt(lastStudent.studentID.replace('UG', '')) : 0
          studentID = `UG${(lastNum + 1).toString().padStart(7, '0')}`
        }

        await prisma.student.upsert({
          where: { email },
          update: { fullName, program, level, dateOfBirth: dob },
          create: { studentID, fullName, program, level, dateOfBirth: dob, email }
        })

        await prisma.user.upsert({
          where: { email },
          update: {},
          create: { email, name: fullName, password: hashedPassword, role: 'STUDENT' }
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
