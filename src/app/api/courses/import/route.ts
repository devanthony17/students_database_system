import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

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
        const courseCode = (row.courseCode || row.course_code || row.Code || '').trim()
        const title = (row.title || row.Title || row.Name || '').trim()
        const credits = parseInt(row.credits || row.Credits || '0')
        const level = parseInt(row.level || row.Level || '100')
        const lecturerEmail = (row.lecturerEmail || row.LecturerEmail || row.lecturer || '').trim()

        if (!courseCode || !title || !credits || !lecturerEmail) {
          errors.push(`Row skipped (missing fields): ${JSON.stringify(row)}`)
          continue
        }

        const lecturer = await prisma.lecturer.findUnique({
          where: { email: lecturerEmail }
        })

        if (!lecturer) {
          errors.push(`Row skipped (lecturer ${lecturerEmail} not found): ${JSON.stringify(row)}`)
          continue
        }

        await prisma.course.upsert({
          where: { courseCode },
          update: { title, credits, level, lecturerID: lecturer.lecturerID },
          create: { courseCode, title, credits, level, lecturerID: lecturer.lecturerID }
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
