import express from 'express'

const app = express()
const port = 3000

// Middleware to parse JSON
app.use(express.json())

let students = [
  {
    id: 1,
    name: 'Alice Smith',
    age: 19,
  },
  {
    id: 2,
    name: 'Bob Johnson',
    age: 21,
  },
]

// Logger middleware
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const duration = Date.now() - start
    console.log(
      `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`
    )
  })
  next()
})

// Home route
app.get('/', (req, res) => {
  res.send('Hello World!')
})

/* ======================
   STUDENTS CRUD ROUTES
   ====================== */

// GET all students
app.get('/students', (req, res) => {
  res.json(students)
})

// GET student by ID
app.get('/students/:id', (req, res) => {
  const id = Number(req.params.id)
  const student = students.find(s => s.id === id)

  if (!student) {
    return res.status(404).json({ message: 'Student not found' })
  }

  res.json(student)
})

// CREATE a new student
app.post('/students', (req, res) => {
  const { name, age } = req.body

  if (!name || !age) {
    return res.status(400).json({ message: 'Name and age are required' })
  }

  const newStudent = {
    id: students.length ? students[students.length - 1].id + 1 : 1,
    name,
    age,
  }

  students.push(newStudent)
  res.status(201).json(newStudent)
})

// UPDATE a student
app.put('/students/:id', (req, res) => {
  const id = Number(req.params.id)
  const { name, age } = req.body

  const student = students.find(s => s.id === id)

  if (!student) {
    return res.status(404).json({ message: 'Student not found' })
  }

  if (name) student.name = name
  if (age) student.age = age

  res.json(student)
})

// DELETE a student
app.delete('/students/:id', (req, res) => {
  const id = Number(req.params.id)
  const index = students.findIndex(s => s.id === id)

  if (index === -1) {
    return res.status(404).json({ message: 'Student not found' })
  }

  const deletedStudent = students.splice(index, 1)
  res.json(deletedStudent[0])
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
