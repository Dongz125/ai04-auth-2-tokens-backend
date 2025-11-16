const jwt = require('jsonwebtoken')

const authMiddleware = {
    authenticateToken: (req, res, next) => {
        const authHeader = req.headers['authorization']
        const token = authHeader && authHeader.split(' ')[1]

        if (token == null) {
            // 401 Unauthorized
            return res.status(401).json({ message: 'Không tìm thấy token' })
        }

        jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
            if (err) {
                // 401 Unauthorized
                return res
                    .status(401)
                    .json({ message: 'Token không hợp lệ hoặc đã hết hạn' })
            }

            req.user = user
            next()
        })
    },
}

module.exports = authMiddleware
