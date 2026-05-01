import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

function calculateGrade(mark: number): string {
  if (mark >= 80) return 'A';
  if (mark >= 75) return 'B+';
  if (mark >= 70) return 'B';
  if (mark >= 65) return 'C+';
  if (mark >= 60) return 'C';
  if (mark >= 55) return 'D+';
  if (mark >= 50) return 'D';
  return 'F';
}

async function main() {
  console.log('Fetching all enrollments...')
  const enrollments = await prisma.enrollment.findMany()
  console.log(`Found ${enrollments.length} enrollments. Updating with random marks...`)

  let count = 0
  for (const e of enrollments) {
    // Generate a realistic mark with a bias towards passing
    const mark = Math.floor(Math.random() * (98 - 40 + 1) + 40)
    const grade = calculateGrade(mark)

    await prisma.enrollment.update({
      where: { enrollmentID: e.enrollmentID },
      data: { 
        mark: mark,
        grade: grade
      }
    })
    
    count++
    if (count % 100 === 0) console.log(`Updated ${count} records...`)
  }

  console.log('Done! All marks have been uploaded and grades calculated.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
