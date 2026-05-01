export interface GradeInfo {
  grade: string;
  gradePoint: number;
}

export function calculateGrade(mark: number): GradeInfo {
  if (mark >= 80) return { grade: 'A', gradePoint: 4.0 };
  if (mark >= 75) return { grade: 'B+', gradePoint: 3.5 };
  if (mark >= 70) return { grade: 'B', gradePoint: 3.0 };
  if (mark >= 65) return { grade: 'C+', gradePoint: 2.5 };
  if (mark >= 60) return { grade: 'C', gradePoint: 2.0 };
  if (mark >= 55) return { grade: 'D+', gradePoint: 1.5 };
  if (mark >= 50) return { grade: 'D', gradePoint: 1.0 };
  return { grade: 'F', gradePoint: 0.0 };
}

export function calculateGPA(enrollments: any[]): number {
  const gradedEnrollments = enrollments.filter(e => e.mark !== null && e.mark !== undefined);
  if (gradedEnrollments.length === 0) return 0;

  let totalPoints = 0;
  let totalCredits = 0;

  gradedEnrollments.forEach(e => {
    const { gradePoint } = calculateGrade(e.mark);
    const credits = e.course?.credits || 0;
    totalPoints += gradePoint * credits;
    totalCredits += credits;
  });

  return totalCredits > 0 ? totalPoints / totalCredits : 0;
}

export function getClassification(cgpa: number): string {
  if (cgpa >= 3.5) return 'First Class';
  if (cgpa >= 3.0) return 'Second Class (Upper Division)';
  if (cgpa >= 2.5) return 'Second Class (Lower Division)';
  if (cgpa >= 2.0) return 'Third Class';
  if (cgpa >= 1.0) return 'Pass';
  return 'Fail';
}
