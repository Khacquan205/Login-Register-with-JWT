import express, { Request, Response } from 'express'
import { wrap } from 'module'
import {
  changePasswordController,
  forgotPasswordController,
  getMeController,
  loginController,
  logoutController,
  refreshTokenController,
  registerController,
  resendVerifyEmailController,
  resetPasswordController,
  updateMeController,
  verifyEmailTokenController,
  verifyForgotPasswordTokenController
} from '~/controllers/users.controllers'
import { filterMiddleware } from '~/middlewares/common.middlewares'
import {
  accessTokenValidator,
  changePasswordValidator,
  emailVerifyTokenValidator,
  forgotPasswordTokenValidator,
  forgotPasswordValidator,
  loginValidator,
  refreshTokenValidator,
  registerValidator,
  resetPasswordValidator,
  updateMeValidator
} from '~/middlewares/users.middlewares'
import { UpdateMeReqBody } from '~/models/requests/users.request'
import { WrapAsync } from '~/utils/handlers'

// Tạo userRoute
const userRouter = express.Router()

/*
  desc: Register a new user
  path: /register
  method: post
  body: {
    name: string,
    email: string,
    password: string,
    confirm_password: string,
    date_of_birth: string nhưng có dạng ISO8601
  }
*/
userRouter.post('/register', registerValidator, WrapAsync(registerController))

/*
  desc: login
  path: /users/login
  method: POST
  body: {
    email: string
    password: string
  }
*/
userRouter.post('/login', loginValidator, WrapAsync(loginController))

/*
  desc: logout
  path: users/logout
  method: POST
  headers:{
    Authorization: 'Bearer <access_token>'
  }
  body: {
    refresh_token: string
  }
*/
userRouter.post('/logout', accessTokenValidator, refreshTokenValidator, WrapAsync(logoutController))

/*
  desc: verify email
  sự kiện diễn ra khi: người dùng nhấn vào link có trong email của họ
  thì evt sẽ đc gửi lên sever be thông qua req.query
  path: users/verify-email/?email_verify_token=string
  method: GET
*/
userRouter.get('/verify-email', emailVerifyTokenValidator, WrapAsync(verifyEmailTokenController))
//emailVerifyTokenValidator: Ktra xác thực email
//verifyEmailTokenController: Chuẩn bị xác thực

/*
  desc: resend email verify token
  người dùng sẽ dùng chức năng này khi làm mất, lạc email
  phải đăng nhập thì mới cho verify
  header{
    Authorization: 'Bearer <access_token>'
  }
  method: POST
*/
userRouter.post('/resend-verify-email', accessTokenValidator, WrapAsync(resendVerifyEmailController))

/*
  desc: forgot password
  Khi quên mật khẩu thì dùng chức năng này
  path: users/forgot-password
  method: POST
  body: {
    email: string
  }
*/
userRouter.post('/forgot-password', forgotPasswordValidator, WrapAsync(forgotPasswordController))

/*
  desc: verify forgot password token to reset password
  Kiểm tra xem forgot pass word token còn đúng và hiệu lực không?
  path: users/verify-forgot-password
  method: POST
  body: {
    forgot_password_token: string
  }
*/
userRouter.post(
  '/verify-forgot-password',
  forgotPasswordTokenValidator, //Hàm này kiểm tra forgot_password_token
  WrapAsync(verifyForgotPasswordTokenController) //Hàm này thông báo
)

/*
  desc: reset password
  path: users/reset-password
  method: POST
  body: {
    password: string,
    confirm_password: string,
    forgot_password_token: string
  }
*/
userRouter.post(
  '/reset-password',
  forgotPasswordTokenValidator,
  resetPasswordValidator, //Kiểm tra password, confirm_password, forgot_password_token
  WrapAsync(resetPasswordController)
)

/*
  desc: get my profile
  path: users/me
  method: POST
  header {
    authorization: 'Bearer <access_token>'
  }
*/
userRouter.post('/me', accessTokenValidator, WrapAsync(getMeController))

/*
des: update profile của user
path: '/me'
method: patch (update thông tin bằng cách truyền mỗi giá trị cần thay đổi)
Header: {Authorization: Bearer <access_token>}
body: {
  name?: string
  date_of_birth?: Date
  bio?: string // optional
  location?: string // optional
  website?: string // optional
  username?: string // optional
  avatar?: string // optional
  cover_photo?: string // optional}
*/
userRouter.patch(
  '/me',
  //Cần 1 hàm sàn lọc req.body ở đây để lấy những gì mình muốn update tránh gửi dư
  filterMiddleware<UpdateMeReqBody>([
    'name',
    'date_of_birth',
    'bio',
    'location',
    'website',
    'avatar',
    'username',
    'cover_photo'
  ]),
  accessTokenValidator,
  updateMeValidator,
  WrapAsync(updateMeController)
)

/*
  desc: change-password
  đổi mật khẩu
  path: users/change-password
  method: PUT (gửi lên và mong đợi đc update)
  headers: {
    Authorization: 'Bearer <access_token></access_token>'
  }
  body: {
    old_password: string,
    password: string,
    confirm_password: string
  }
*/
userRouter.put(
  '/change-password', //
  accessTokenValidator,
  changePasswordValidator,
  WrapAsync(changePasswordController)
)

/*
  desc: refresh-token
  chức năng này dùng khi ac hết hạn, cần lấy về ac mới (quà tặng kèm rf mới)
  path: users/refresh-token
  method: POST
  body: {
  refresh_token: string
  }
*/
userRouter.post(
  '/refresh-token',
  refreshTokenValidator, //
  WrapAsync(refreshTokenController)
)

export default userRouter

// Trong middleware không cần quan tâm next hay throw
// Chỉ quan trọng ở handler
//! Mặc định : sever rớt mạng thì dùng  try-catch để next hoặc throw xuống tần errorhandler
