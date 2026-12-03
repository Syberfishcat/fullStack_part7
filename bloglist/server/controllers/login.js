const jwt = require('jsonwebtoken')
const loginRouter = require('express').Router()
const bcrypt = require('bcrypt')
const User = require('../models/user')

loginRouter.post('/', async (request, response) => {
    const { username, password } = request.body
    if (!username || !password) {
        return response.status(400).json({
            error: 'username and password are required'
        })
    }

    const user = await User.findOne({ username })
    const passwordValid = user === null 
        ? false 
        : await bcrypt.compare(password, user.passwordHash)
    if(!(user && passwordValid)) {
        return response.status(401).json({ error: 'invalid username or password'})
    }

    const userForToken = {
        username: user.username,
        id: user._id
    }

    const token = jwt.sign(userForToken, process.env.SECRET)

    return response.json({
        username: user.username,
        name: user.name,
        token: token
    })

})

module.exports = loginRouter