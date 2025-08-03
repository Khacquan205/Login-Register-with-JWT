// controller là handler có nhiệm vụ tập kết dữ liệu từ người dùng
// và phân phát vào các services đúng chỗ

// controller là nơi tập kết và xử lý logic cho các dữ liệu nhận đc
// trong controller các dữ liệu đều phải clean
import { NextFunction, Request, Response } from 'express'
import {
  ChangePasswordReqBody,
  LoginReqBody,
  LogoutReqBody,
  RefreshTokenReqBody,
  RegisterReqBody,
  ResetPasswordReqBody,
  TokenPayLoad,
  UpdateMeReqBody,
  VerifyEmailReqQuerry,
  VerifyForgotPassWordTokenReqBody
} from '~/models/requests/users.request'
import usersServices from '~/services/users.services'
import UsersServices from '~/services/users.services'
import { ParamsDictionary } from 'express-serve-static-core'
import { ErrorWithStatus } from '~/models/Errors'
import HTTP_STATUS from '~/constants/httpStatus'
import { USERS_MESSAGES } from '~/constants/messages'
import { UserVerifyStatus } from '~/constants/enums'

export const registerController = async (
  req: Request<ParamsDictionary, any, RegisterReqBody>,
  res: Response,
  next: NextFunction
) => {
  const { email } = req.body

  //gọi service và tạo user từ email, password trong req.body
  //    lưu user đó vào users collection của mongoDB

  //* Kiểm tra email đc gửi lên có tồn tại chưa
  const isDup = await usersServices.checkEmailExist(email)
  if (isDup) {
    throw new ErrorWithStatus({
      //Error bthg sẽ ko có status nên thay ErrorWithStatus mình tự chế
      status: HTTP_STATUS.UNPROCESSABLE_ENTITY, //422
      message: USERS_MESSAGES.EMAIL_ALREADY_EXISTS
    })
  }
  const result = await usersServices.register(req.body)

  res.status(HTTP_STATUS.CREATED).json({
    message: USERS_MESSAGES.REGISTER_SUCCESS,
    result
  })
}

export const loginController = async (
  req: Request<ParamsDictionary, any, LoginReqBody>,
  res: Response,
  next: NextFunction
) => {
  // Cần lấy email và password để tìm xem user nào đang sở hữu
  // Nếu ko có user nào thì ngừng
  //* Nếu có thì tạo access và refresh
  const { email, password } = req.body
  const result = await usersServices.login({ email, password })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.LOGIN_SUCCESS,
    result //acc và ref
  })
}

export const logoutController = async (
  req: Request<ParamsDictionary, any, LogoutReqBody>,
  res: Response,
  next: NextFunction
) => {
  //Xem thử user_id trong payload của refresh_token và access_token có giống kh?
  const { refresh_token } = req.body
  const { user_id: user_id_at } = req.decode_authorization as TokenPayLoad
  const { user_id: user_id_rf } = req.decode_refresh_token as TokenPayLoad
  if (user_id_at != user_id_rf) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNAUTHORIZED, //401
      message: USERS_MESSAGES.REFRESH_TOKEN_IS_INVALID
    })
  }
  // Nếu mà trùng rồi thì mình xem thử refresh_token có đc quyền dùng dịch vụ không?
  await usersServices.checkRefreshToken({
    user_id: user_id_at,
    refresh_token
  })

  // Khi nào có mã đó trong database thì mình tiến hành logout(xóa rf khỏi hệ thống)
  await usersServices.logout(refresh_token)
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.LOGOUT_SUCCESS
  })
}

export const verifyEmailTokenController = async (
  req: Request<ParamsDictionary, any, any, VerifyEmailReqQuerry>,
  res: Response,
  next: NextFunction
) => {
  // Khi họ bấm vào link, thì họ sẽ gửi email_verify_token thông qua
  // req.query
  const email_verify_token = req.query.email_verify_token as string
  const { user_id } = req.decode_email_verify_token as TokenPayLoad

  // Kiểm tra xem trong database có user nào sỡ hữu là user_id trong pay load
  //    và email_verify_token
  const user = await usersServices.checkEmailVerifyToken({ user_id, email_verify_token })

  // Kiểm tra xem user tìm đc bị banned hay chưa, chưa thì mới verify
  if (user.verify == UserVerifyStatus.Banned) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNAUTHORIZED, //402
      message: USERS_MESSAGES.EMAIL_HAS_BEEN_BANNED
    })
  } else {
    // Chưa verify thì mình verify
    const result = await usersServices.verifyEmail(user_id)
    // Sau khi verify thì
    res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.VERIFY_EMAIL_SUCCESS,
      result // ac và rf
    })
  }
}

export const resendVerifyEmailController = async (
  req: Request<ParamsDictionary, any, any>,
  res: Response,
  next: NextFunction
) => {
  // Dùng user_id tìm user đó
  const { user_id } = req.decode_authorization as TokenPayLoad
  // Kiểm tra user đó có verify hay bị banned không?
  const user = await usersServices.findUserById(user_id)
  if (!user) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.NOT_FOUND,
      message: USERS_MESSAGES.USER_NOT_FOUND
    })
  }
  if (user.verify == UserVerifyStatus.Verified) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.OK,
      message: USERS_MESSAGES.EMAIL_HAS_BEEN_VERIFIED
    })
  } else if (user.verify == UserVerifyStatus.Banned) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.OK,
      message: USERS_MESSAGES.EMAIL_HAS_BEEN_BANNED
    })
  } else {
    //Chưa verify thì resend
    await usersServices.resendEmailVerify(user_id)
    res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.RESEND_EMAIL_VERIFY_TOKEN_SUCCESS
    })
  }
  // nếu k thì mới resendEmailVerify
}

export const forgotPasswordController = async (
  req: Request<ParamsDictionary, any, any>,
  res: Response,
  next: NextFunction
) => {
  const { email } = req.body
  const hasUser = await usersServices.checkEmailExist(email)
  if (!hasUser) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.NOT_FOUND,
      message: USERS_MESSAGES.USER_NOT_FOUND
    })
  } else {
    await usersServices.forgotPassword(email)
    res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.CHECK_EMAIL_TO_RESET_PASSWORD
    })
  }
}

export const verifyForgotPasswordTokenController = async (
  req: Request<ParamsDictionary, any, VerifyForgotPassWordTokenReqBody>,
  res: Response,
  next: NextFunction
) => {
  //Front-ent gửi mã forgot_password_token để nhờ mình xác minh
  // mình đã xác minh forgot_password_token là chuẩn ở middleware
  // giờ mình xác mình forgot_password_token còn hiệu lực với user_id
  const { user_id } = req.decode_forgot_password_token as TokenPayLoad
  const { forgot_password_token } = req.body
  await usersServices.checkForgotPasswordToken({
    user_id,
    forgot_password_token
  })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.VERIFY_FORGOT_PASSWORD_TOKEN_SUCCESS
  })
}

export const resetPasswordController = async (
  req: Request<ParamsDictionary, any, ResetPasswordReqBody>,
  res: Response,
  next: NextFunction
) => {
  //Front-ent gửi mã forgot_password_token để nhờ mình xác minh
  // mình đã xác minh forgot_password_token là chuẩn ở middleware
  // giờ mình xác mình forgot_password_token còn hiệu lực với user_id
  const { user_id } = req.decode_forgot_password_token as TokenPayLoad
  const { forgot_password_token, password } = req.body
  await usersServices.checkForgotPasswordToken({
    user_id,
    forgot_password_token
  })
  // reset password nếu token oke
  await usersServices.resetPassword({ user_id, password })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.RESET_PASSWORD_SUCCESS
  })
}

export const getMeController = async (req: Request<ParamsDictionary, any, any>, res: Response, next: NextFunction) => {
  //dùng user_id tìm user và loại bỏ một vài thông tin nhạy cảm
  // trước khi res cho người dùng
  const { user_id } = req.decode_authorization as TokenPayLoad

  const userInfor = await usersServices.getMe(user_id)

  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.GET_PROFILE_SUCCESS,
    userInfor
  })
}

export const updateMeController = async (
  req: Request<ParamsDictionary, any, UpdateMeReqBody>,
  res: Response,
  next: NextFunction
) => {
  // Người dùng truyền lên access_token để mình biết họ là ai
  const { user_id } = req.decode_authorization as TokenPayLoad
  // update những gì mà họ cung cấp trong body
  const payload = req.body
  // ktra email đã verify chưa r thì mới cho update
  const isVerified = await usersServices.checkEmailVerified(user_id)
  if (!isVerified) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.FORBIDDEN, //403
      message: USERS_MESSAGES.USER_NOT_VERIFIED
    })
  }
  // Nếu đã verify thì tiến hành cập nhật
  const userInfor = await usersServices.updateMe({ user_id, payload })
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.UPDATE_PROFILE_SUCCESS,
    userInfor
  })
}

export const changePasswordController = async (
  req: Request<ParamsDictionary, any, ChangePasswordReqBody>,
  res: Response,
  next: NextFunction
) => {
  const { user_id } = req.decode_authorization as TokenPayLoad
  const { old_password, password } = req.body
  await usersServices.changePassword({
    user_id,
    old_password,
    password
  })
  //Nếu đổi thành công thì
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.CHANGE_PASSWORD_SUCCESS
  })
}

export const refreshTokenController = async (
  req: Request<ParamsDictionary, any, RefreshTokenReqBody>,
  res: Response,
  next: NextFunction
) => {
  const { user_id } = req.decode_refresh_token as TokenPayLoad
  const { refresh_token } = req.body
  await usersServices.checkRefreshToken({ user_id, refresh_token })
  // Nếu ktra rf còn hiệu lực thì tiến hành refreshtoken cho ng dùng
  const result = await usersServices.refreshToken({ user_id, refresh_token })
  // Trả ra người dùng
  res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.REFRESH_TOKEN_SUCCESS,
    result //ac và rf mới
  })
}
