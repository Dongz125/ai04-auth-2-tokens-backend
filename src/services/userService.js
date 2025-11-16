const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { prisma } = require('../config/prismaClient.js')
const { default: jwtAction } = require('../actions/jwtAction.js')

const userService = {
    register: async (email, password) => {
        try {
            // Kiểm tra dữ liệu đầu vào
            if (!email || !password) {
                return {
                    status: 'error',
                    code: 400,
                    data: null,
                    message: 'Email và mật khẩu là bắt buộc',
                }
            }

            // Kiểm tra email tồn tại
            const existingUser = await prisma.user.findUnique({
                where: { email },
            })
            if (existingUser) {
                return {
                    status: 'error',
                    code: 409, // Conflict
                    data: null,
                    message: 'Email đã tồn tại',
                }
            }

            // Hash mật khẩu
            const hashedPassword = await bcrypt.hash(password, 10)

            // Tạo user mới
            await prisma.user.create({
                data: { email, password: hashedPassword },
                select: { id: true, email: true, createdAt: true },
            })

            return {
                status: 'success',
                code: 200,
                data: null,
                message: 'Đăng ký thành công',
            }
        } catch (error) {
            console.error('Lỗi khi đăng ký user:', error)
            return {
                status: 'error',
                code: 500,
                data: null,
                message: 'Đã xảy ra lỗi trong quá trình đăng ký',
            }
        }
    },

    login: async (email, password) => {
        try {
            // Kiểm tra dữ liệu đầu vào
            if (!email || !password) {
                return {
                    status: 'error',
                    code: 400,
                    data: null,
                    message: 'Email và mật khẩu là bắt buộc',
                }
            }

            // Tìm user theo email
            const user = await prisma.user.findUnique({ where: { email } })
            if (!user) {
                return {
                    status: 'error',
                    code: 404,
                    data: null,
                    message: 'Email hoặc mật khẩu không chính xác',
                }
            }

            // So sánh mật khẩu
            const isPasswordValid = await bcrypt.compare(
                password,
                user.password,
            )
            if (!isPasswordValid) {
                return {
                    status: 'error',
                    code: 404,
                    data: null,
                    message: 'Email hoặc mật khẩu không chính xác',
                }
            }

            // Tạo JWT token chỉ chứa thông tin cần thiết
            const { password: _, ...userData } = user
            const accessToken = jwtAction.generateAccessToken(userData)
            const refreshToken = jwtAction.generateRefreshToken(userData)

            // Trả về kết quả
            return {
                status: 'success',
                code: 200,
                data: { accessToken, refreshToken },
                message: 'Đăng nhập thành công',
            }
        } catch (error) {
            console.error('Lỗi khi đăng nhập:', error)
            return {
                status: 'error',
                code: 500,
                data: null,
                message: 'Đã xảy ra lỗi trong quá trình đăng nhập',
            }
        }
    },

    refreshToken: async (token) => {
        try {
            if (!token) {
                return {
                    status: 'error',
                    code: 401,
                    message: 'Không tìm thấy refresh token',
                }
            }

            let userPayload
            try {
                userPayload = jwt.verify(
                    token,
                    process.env.REFRESH_TOKEN_SECRET,
                )
            } catch (err) {
                return {
                    status: 'error',
                    code: 403, // Forbidden
                    message: 'Refresh token không hợp lệ hoặc đã hết hạn',
                }
            }

            const user = await prisma.user.findUnique({
                where: { id: userPayload.id },
            })
            if (!user) {
                return {
                    status: 'error',
                    code: 404,
                    message: 'Người dùng không còn tồn tại',
                }
            }

            // create new access token
            const { password: _, ...newUserPayload } = user
            const newAccessToken = jwtAction.generateAccessToken(newUserPayload)

            return {
                status: 'success',
                code: 200,
                data: { accessToken: newAccessToken },
                message: 'Làm mới token thành công',
            }
        } catch (error) {
            console.error('Lỗi khi làm mới token:', error)
            return {
                status: 'error',
                code: 500,
                message: 'Lỗi máy chủ nội bộ',
            }
        }
    },
}

module.exports = userService
