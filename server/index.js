require('dotenv').config()
const express = require('express')
const cors = require('cors')
const auth = require('./middleware/auth')

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ status: 'Server is running' }))

const dashboardRoutes = require('./routes/dashboard')

app.use('/api/auth',      require('./routes/auth'))
app.use('/api/dashboard', auth, dashboardRoutes)
app.use('/api/projects',        auth, require('./routes/projects'))
app.use('/api/vulnerabilities', auth, require('./routes/vulnerabilities'))
app.use('/api/reports', auth, require('./routes/reports'))
app.use('/api/users', auth, require('./routes/users'))

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
