import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { dbPromise } from './db/database.js'

const app = new Hono()

// route ทดสอบ
app.get('/', (c) => {
  return c.text('Server is running')
})

//CREATE Course
app.post('/api/courses', async (c) => {
  const body = await c.req.json()
  const { CourseID, CourseName, Credits, Description, Semester } = body

  if (!CourseID || !CourseName || !Credits || !Semester) {
    return c.json({ error: 'ข้อมูลไม่ครบถ้วน' }, 400)
  }

  const db = await dbPromise
  await db.run(
    `INSERT INTO courses 
     (CourseID, CourseName, Credits, Description, Semester)
     VALUES (?, ?, ?, ?, ?)`,
    CourseID,
    CourseName,
    Credits,
    Description,
    Semester
  )

  return c.json({ message: 'course created', CourseID })
})

//READ all Courses
app.get('/api/courses', async (c) => {
  const db = await dbPromise
  const courses = await db.all('SELECT * FROM courses')
  return c.json(courses)
})

//UPDATE Course
app.put('/api/courses/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const { CourseName, Credits, Description, Semester } = body

  const db = await dbPromise
  const result = await db.run(
    `UPDATE courses 
     SET CourseName = ?, Credits = ?, Description = ?, Semester = ?
     WHERE CourseID = ?`,
    CourseName,
    Credits,
    Description,
    Semester,
    id
  )

  if (result.changes === 0) {
    return c.json({ error: 'course not found' }, 404)
  }

  return c.json({ message: 'course updated', CourseID: id })
})

//DELETE Course
app.delete('/api/courses/:id', async (c) => {
  const id = c.req.param('id')

  const db = await dbPromise
  const result = await db.run(
    'DELETE FROM courses WHERE CourseID = ?',
    id
  )

  if (result.changes === 0) {
    return c.json({ error: 'course not found' }, 404)
  }

  return c.json({ message: 'course deleted', CourseID: id })
})

//Init DB
async function initDB() {
  const db = await dbPromise
  await db.exec(`
    CREATE TABLE IF NOT EXISTS courses (
      CourseID TEXT PRIMARY KEY,
      CourseName TEXT NOT NULL,
      Credits INTEGER NOT NULL,
      Description TEXT,
      Semester TEXT NOT NULL
    )
  `)
  console.log('courses table ready')
}

initDB()

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
