import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.js'

const port = Number(process.env.PORT || 5000)
const dist = fileURLToPath(new URL('../frontend/dist/', import.meta.url))
createApp({ dist: path.resolve(dist) }).listen(port, () => {
  console.log('CareerVerse listening at http://localhost:' + port)
})
