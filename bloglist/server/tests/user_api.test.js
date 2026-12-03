const { test, after, describe, beforeEach } = require('node:test')
const assert = require('node:assert')
const supertest = require('supertest')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const helper = require('./test_helper')
const app = require('../app')
const User = require('../models/user')

const api = supertest(app)


describe('user api test', async () => {
    beforeEach(async () => {
        await User.deleteMany({})

        const saltRounds = 10
        const users = await Promise.all(
            helper.initialUsers.map(async user => {
                const passwordHash = await bcrypt.hash(user.password, saltRounds)
                return {
                    username: user.username,
                    name: user.name,
                    passwordHash: passwordHash
                }
            })
        )

        await User.insertMany(users)
    })

    describe('add user test', async () => {
        test('user with dumplicated username cannot be added', async () => {
            const initialUser = await helper.userInDb();
            const user = {
                username: "mluukkai",
                name: "Matti Luukkainen1",
                password: "qww"
            }
    
            const result = await api
                .post('/api/users')
                .send(user)
                .expect(400)
                .expect('Content-Type', /application\/json/)
            
            const currentUsers = await helper.userInDb()

            assert.strictEqual(initialUser.length, currentUsers.length)
            assert(result.body.error.includes('expected `username` to be unique'))
        })
    
        test('username that less than 3 characters cannot be added', async () => {
            const initialUser = await helper.userInDb();
            const user = {
                username: "ml",
                name: "Matti Luukkainen1",
                password: "qww"
            }
    
            const result = await api
                .post('/api/users')
                .send(user)
                .expect(400)
                .expect('Content-Type', /application\/json/)
            
            const currentUsers = await helper.userInDb()

            assert.strictEqual(initialUser.length, currentUsers.length)
            assert(result.body.error.includes('is shorter than the minimum allowed length'))
        })
    
        test('password that less than 3 characters cannot be added', async () => {
            const initialUser = await helper.userInDb();
            const user = {
                username: "ml22",
                name: "Matti Luukkainen1",
                password: "qw"
            }
    
            const result = await api
                .post('/api/users')
                .send(user)
                .expect(400)
                .expect('Content-Type', /application\/json/)
            
            const currentUsers = await helper.userInDb()

            assert.strictEqual(initialUser.length, currentUsers.length)
            assert(result.body.error.includes('invalid password'))
        })

        test('user without password cannot be added', async () => {
            const initialUser = await helper.userInDb();
            const user = {
                username: "ml22",
                name: "Matti Luukkainen1",
            }
    
            const result = await api
                .post('/api/users')
                .send(user)
                .expect(400)
                .expect('Content-Type', /application\/json/)
            
            const currentUsers = await helper.userInDb()

            assert.strictEqual(initialUser.length, currentUsers.length)
            assert(result.body.error.includes('invalid password'))
        })

        test('user without username cannot be added', async () => {
            const initialUser = await helper.userInDb();
            const user = {
                name: "Matti Luukkainen1",
                password: "qwer"
            }
    
            const result = await api
                .post('/api/users')
                .send(user)
                .expect(400)
                .expect('Content-Type', /application\/json/)
            
            const currentUsers = await helper.userInDb()

            assert.strictEqual(initialUser.length, currentUsers.length)
            assert(result.body.error.includes('Path `username` is required.'))
        })

        test('valid user can be added', async () => {
            const initialUser = await helper.userInDb();
            const user = {
                username: "Matti22",
                name: "Matti Luukkainen1",
                password: "qwer"
            }
    
            await api
                .post('/api/users')
                .send(user)
                .expect(201)
                .expect('Content-Type', /application\/json/)

            const currentUsers = await helper.userInDb()
            const currentUserNames = currentUsers.map(user => user.username)

            assert.strictEqual(initialUser.length + 1, currentUsers.length)
            assert(currentUserNames.includes('Matti22'))
        })
    })
})

after(async () => {
  await mongoose.connection.close()
})