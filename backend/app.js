import express from 'express'
import mysql from 'mysql2/promise'
import cors from 'cors'

const app = express()
const port = 3000

app.use(cors())
app.use(express.json())

// Environment variables
const DB_HOST = process.env.DB_HOST || 'mysql'
const DB_USER = process.env.DB_USER || 'studentuser'
const DB_PASSWORD = process.env.DB_PASSWORD || 'studentpass'
const DB_NAME = process.env.DB_NAME || 'studentsdb'

let db // will hold the pool

// Function to initialize DB and table
async function initDatabase() {
  try {
    // 1️⃣ Connect without database first
    const connection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
    })

    // 2️⃣ Create DB if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`)
    console.log(`Database "${DB_NAME}" ready`)

    await connection.end()

    // 3️⃣ Create pool for actual DB
    db = await mysql.createPool({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    })

    // 4️⃣ Create table if not exists
    await db.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        age INT NOT NULL
      );
    `)
    console.log('Students table ready')

  } catch (err) {
    console.error('Error initializing database:', err.message)
    console.log('Retrying in 5 seconds...')
    setTimeout(initDatabase, 5000)
  }
}

// Initialize DB first
await initDatabase()

// ------------------ CRUD ROUTES ------------------

// GET all students
app.get('/students', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM students')
    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET student by ID
app.get('/students/:id', async (req, res) => {
  const id = req.params.id
  try {
    const [rows] = await db.query('SELECT * FROM students WHERE id = ?', [id])
    if (rows.length === 0) return res.status(404).json({ message: 'Student not found' })
    res.json(rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// CREATE student
app.post('/students', async (req, res) => {
  const { name, age } = req.body
  if (!name || !age) return res.status(400).json({ message: 'Name and age required' })

  try {
    const [result] = await db.query('INSERT INTO students (name, age) VALUES (?, ?)', [name, age])
    res.status(201).json({ id: result.insertId, name, age })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// UPDATE student
app.put('/students/:id', async (req, res) => {
  const id = req.params.id
  const { name, age } = req.body
  try {
    const [result] = await db.query('UPDATE students SET name = ?, age = ? WHERE id = ?', [name, age, id])
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Student not found' })
    res.json({ id, name, age })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE student
app.delete('/students/:id', async (req, res) => {
  const id = req.params.id
  try {
    const [result] = await db.query('DELETE FROM students WHERE id = ?', [id])
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Student not found' })
    res.json({ message: 'Deleted successfully' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ------------------ START SERVER ------------------
app.listen(port, () => console.log(`Backend listening on port ${port}`))
