import express from 'express'
import bcrypt from 'bcryptjs'

// const password = 'skywalker96'

// const hashed = await bcrypt.hash(password, 10)

// console.log(hashed)//$2b$10$Difplf2m4h6rANlSgnr4hu86rHlqeZuvgbGEQ6bV8fYDYKwiAw9BO

const userInDb = {
    name: 'Luke Skywalker',
    password: '$2b$10$Difplf2m4h6rANlSgnr4hu86rHlqeZuvgbGEQ6bV8fYDYKwiAw9BO'
}

const loginAttempt = {
    name: 'Luke Skywalker',
    password: 'skywalker95'
}

const userIsValid = await bcrypt.compare(loginAttempt.password, userInDb.password)
console.log(userIsValid)
const app = express()

app.listen(3000, () => console.log('listening 3000'))
