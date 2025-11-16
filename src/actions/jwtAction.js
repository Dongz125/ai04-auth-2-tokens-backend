const jwt = require('jsonwebtoken')

const jwtAction = {
    generateAccessToken: (userPayload) => {
        return jwt.sign(userPayload, process.env.ACCESS_TOKEN_SECRET, {
            expiresIn: '15m',
        })
    },

    generateRefreshToken: (userPayload) => {
        return jwt.sign(userPayload, process.env.REFRESH_TOKEN_SECRET, {
            expiresIn: '7d',
        })
    },
}

module.exports = jwtAction
