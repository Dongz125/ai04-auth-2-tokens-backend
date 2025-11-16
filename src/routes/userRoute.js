const express = require('express')
const userController = require('../controllers/userController')
const authMiddleware = require('../middlewares/authMiddleware')

const router = express.Router()

router.post('/register', userController.register)
router.post('/login', userController.login)
router.post('/refresh', userController.refreshToken)
router.get('/profile', authMiddleware.authenticateToken, userController.getProfile)

module.exports = router
