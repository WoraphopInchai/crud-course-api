import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { dbPromise } from './db/database.js'

const app = new Hono()

// ✅ route ทดสอบ
app.get('/', (c) => {
  return c.text('Server is running')
})

// ✅ CREATE role
app.post('/roles', async (c) => {
  const body = await c.req.json()
  const { name } = body

  if (!name) {
    return c.json({ error: 'name is required' }, 400)
  }

  const db = await dbPromise
  const result = await db.run(
    'INSERT INTO roles (name) VALUES (?)',
    name
  )

  return c.json({
    message: 'role created',
    id: result.lastID,
    name
  })
})

// ✅ READ roles (get all)
app.get('/roles', async (c) => {
  const db = await dbPromise
  const roles = await db.all('SELECT * FROM roles')
  return c.json(roles)
})

// ✅ UPDATE role
app.put('/roles/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const body = await c.req.json()
  const { name } = body

  if (!name) {
    return c.json({ error: 'name is required' }, 400)
  }

  const db = await dbPromise
  const result = await db.run(
    'UPDATE roles SET name = ? WHERE id = ?',
    name,
    id
  )

  if (result.changes === 0) {
    return c.json({ error: 'role not found' }, 404)
  }

  return c.json({
    message: 'role updated',
    id,
    name
  })
})

// ✅ DELETE role
app.delete('/roles/:id', async (c) => {
  const id = Number(c.req.param('id'))

  const db = await dbPromise
  const result = await db.run(
    'DELETE FROM roles WHERE id = ?',
    id
  )

  if (result.changes === 0) {
    return c.json({ error: 'role not found' }, 404)
  }

  return c.json({
    message: 'role deleted',
    id
  })
})


// ✅ สร้างตาราง roles
async function initDB() {
  const db = await dbPromise
  await db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    )
  `)
  console.log('roles table ready')
}

initDB()

serve({
  fetch: app.fetch,
  port: 3000
}, (info) => {
  console.log(`Server is running on http://localhost:${info.port}`)
})
