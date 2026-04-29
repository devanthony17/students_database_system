import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
const prisma = new PrismaClient()

async function main() {
  console.log(`Start seeding ...`)

  // Default Admin User
  const adminPassword = await bcrypt.hash('admin123!', 10)
  await prisma.user.upsert({
    where: { email: 'admin@ubids.edu.gh' },
    update: { role: 'ADMIN' },
    create: {
      email: 'admin@ubids.edu.gh',
      username: 'admin',
      name: 'System Administrator',
      password: adminPassword,
      role: 'ADMIN',
    },
  })

  // 12 Lecturers
  const departments = ['Computer Science', 'Information Systems', 'Mathematics', 'Physics', 'Statistics']
  const lecturerData = []
  for (let i = 1; i <= 12; i++) {
    const fullName = `Lecturer ${i}`
    const email = `lecturer${i}@ubids.edu.gh`
    const department = departments[i % departments.length]
    
    lecturerData.push({
      lecturerID: i,
      fullName,
      department,
      phone: `02440010${i.toString().padStart(2, '0')}`,
      email
    })
  }

  for (const l of lecturerData) {
    await prisma.lecturer.upsert({
      where: { lecturerID: l.lecturerID },
      update: {},
      create: l,
    })
    
    const lecturerPassword = await bcrypt.hash(`UBIDS@lecturer${l.lecturerID}!`, 10)
    await prisma.user.upsert({
      where: { email: l.email },
      update: { username: l.email },
      create: {
        email: l.email,
        username: l.email,
        name: l.fullName,
        password: lecturerPassword,
        role: 'LECTURER',
      },
    })
  }

  // 400 Students (100 per level)
  const programs = ['BSc Comp. Sci.', 'BSc Inf. Tech.', 'BSc Data Sci.', 'BSc Inf. Systems']
  const levels = [100, 200, 300, 400]
  for (let i = 1; i <= 400; i++) {
    const studentID = `UG${i.toString().padStart(7, '0')}`
    const fullName = `Student ${i}`
    const email = `student${i}@student.ubids.edu.gh`
    const program = programs[i % programs.length]
    const level = levels[Math.floor((i - 1) / 100)] // 1-100: 100, 101-200: 200, etc.
    const dateOfBirth = new Date(2000 + (i % 5), i % 12, (i % 28) + 1)

    await prisma.student.upsert({
      where: { studentID },
      update: { level },
      create: {
        studentID,
        fullName,
        program,
        level,
        dateOfBirth,
        email
      },
    })

    // Difficult password for students: UBIDS@<ID>!2025
    const studentPassword = await bcrypt.hash(`UBIDS@${studentID}!2025`, 10)
    await prisma.user.upsert({
      where: { email: email },
      update: { username: studentID },
      create: {
        email: email,
        username: studentID, // Use studentID as username
        name: fullName,
        password: studentPassword,
        role: 'STUDENT',
      },
    })
  }

  // 24 Courses (6 per level)
  const courseData = [
    // Level 100
    { courseCode: 'CSC101', title: 'Introduction to Programming', credits: 3, level: 100, lecturerID: 1 },
    { courseCode: 'MAT110', title: 'Discrete Mathematics', credits: 3, level: 100, lecturerID: 2 },
    { courseCode: 'INF101', title: 'Computer Literacy', credits: 2, level: 100, lecturerID: 3 },
    { courseCode: 'CSC102', title: 'Logic and Digital Systems', credits: 3, level: 100, lecturerID: 4 },
    { courseCode: 'INF105', title: 'Information Systems Theory', credits: 3, level: 100, lecturerID: 5 },
    { courseCode: 'MAT105', title: 'Algebra and Calculus', credits: 3, level: 100, lecturerID: 6 },

    // Level 200
    { courseCode: 'CSC206', title: 'Database Systems I', credits: 3, level: 200, lecturerID: 7 },
    { courseCode: 'CSC210', title: 'Data Structures', credits: 3, level: 200, lecturerID: 8 },
    { courseCode: 'INF201', title: 'Systems Analysis', credits: 3, level: 200, lecturerID: 9 },
    { courseCode: 'CSC215', title: 'Object Oriented Programming', credits: 3, level: 200, lecturerID: 10 },
    { courseCode: 'MAT201', title: 'Linear Algebra', credits: 3, level: 200, lecturerID: 11 },
    { courseCode: 'INF205', title: 'Web Technologies', credits: 3, level: 200, lecturerID: 12 },

    // Level 300
    { courseCode: 'INF305', title: 'Network Fundamentals', credits: 3, level: 300, lecturerID: 1 },
    { courseCode: 'CSC301', title: 'Software Engineering', credits: 3, level: 300, lecturerID: 2 },
    { courseCode: 'CSC310', title: 'Artificial Intelligence', credits: 3, level: 300, lecturerID: 3 },
    { courseCode: 'INF315', title: 'Cybersecurity Essentials', credits: 3, level: 300, lecturerID: 4 },
    { courseCode: 'MAT305', title: 'Statistics and Probability', credits: 3, level: 300, lecturerID: 5 },
    { courseCode: 'CSC320', title: 'Mobile App Development', credits: 3, level: 300, lecturerID: 6 },

    // Level 400
    { courseCode: 'CSC401', title: 'Distributed Systems', credits: 3, level: 400, lecturerID: 7 },
    { courseCode: 'INF405', title: 'Cloud Computing', credits: 3, level: 400, lecturerID: 8 },
    { courseCode: 'CSC410', title: 'Data Mining', credits: 3, level: 400, lecturerID: 9 },
    { courseCode: 'INF415', title: 'IT Project Management', credits: 3, level: 400, lecturerID: 10 },
    { courseCode: 'CSC499', title: 'Final Year Project', credits: 6, level: 400, lecturerID: 11 },
    { courseCode: 'INF420', title: 'Human Computer Interaction', credits: 3, level: 400, lecturerID: 12 },
  ]

  for (const c of courseData) {
    await prisma.course.upsert({
      where: { courseCode: c.courseCode },
      update: { level: c.level },
      create: c,
    })
  }

  // Create Enrollments with diverse grades
  console.log('Creating enrollments with grades...')
  const students = await prisma.student.findMany()
  const courses = await prisma.course.findMany()
  const possibleGrades = ['A', 'B', 'C', 'D', 'F']

  for (const student of students) {
    const levelCourses = courses.filter(c => c.level === student.level)
    for (const course of levelCourses) {
      // Assign a random grade to simulate diverse results
      const randomGrade = possibleGrades[Math.floor(Math.random() * possibleGrades.length)]
      
      await prisma.enrollment.upsert({
        where: {
          studentID_courseCode_trimester: {
            studentID: student.studentID,
            courseCode: course.courseCode,
            trimester: 'Trimester 1 2024/2025'
          }
        },
        update: {
          grade: randomGrade
        },
        create: {
          studentID: student.studentID,
          courseCode: course.courseCode,
          trimester: 'Trimester 1 2024/2025',
          grade: randomGrade
        }
      })
    }
  }

  console.log(`Seeding finished.`)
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
