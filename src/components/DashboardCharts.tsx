'use client'

import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts'

type StudentStat = { level: number; count: number }
type GradeStat = { grade: string; count: number }
type CourseStat = { code: string; enrollments: number }

type Props = {
  studentStats: StudentStat[]
  gradeStats: GradeStat[]
  courseStats: CourseStat[]
}

const COLORS = ['#818cf8', '#a78bfa', '#f472b6', '#fbbf24', '#34d399', '#f87171']

export default function DashboardCharts({ studentStats, gradeStats, courseStats }: Props) {
  // Sort student stats by level
  const sortedStudentData = [...studentStats].sort((a, b) => a.level - b.level)
  
  // Format grade data for pie chart
  const pieData = gradeStats.map((s, i) => ({
    name: s.grade || 'No Grade',
    value: s.count
  })).sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px', marginTop: '32px' }}>
      
      {/* Students by Level */}
      <div className="glass-panel" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>Students by Level</h3>
        <div style={{ flex: 1, width: '100%', minHeight: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sortedStudentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
              <XAxis 
                dataKey="level" 
                stroke="var(--text-secondary)" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(val) => `Level ${val}`}
              />
              <YAxis 
                stroke="var(--text-secondary)" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Bar dataKey="count" fill="var(--accent-color)" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grade Distribution */}
      <div className="glass-panel" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>Grade Distribution</h3>
        <div style={{ flex: 1, width: '100%', minHeight: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
                label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Courses by Enrollment */}
      <div className="glass-panel" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column', gridColumn: '1 / -1' }}>
        <h3 style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>Enrollments per Course</h3>
        <div style={{ flex: 1, width: '100%', minHeight: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              layout="vertical" 
              data={courseStats.sort((a, b) => b.enrollments - a.enrollments).slice(0, 10)}
              margin={{ left: 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" horizontal={false} />
              <XAxis type="number" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis 
                type="category" 
                dataKey="code" 
                stroke="var(--text-secondary)" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
                width={80}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Bar dataKey="enrollments" fill="#a78bfa" radius={[0, 4, 4, 0]} barSize={25} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  )
}
