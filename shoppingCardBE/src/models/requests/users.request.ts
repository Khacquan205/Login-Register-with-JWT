import { JwtPayload } from 'jsonwebtoken'
import { TokenType } from '~/constants/enums'
import { ParsedQs } from 'qs'
// File lưu các định nghĩa về request

// Định nghĩa khi đăng kí thì body gửi lên cái gì
export interface RegisterReqBody {
  name: string
  email: string
  password: string
  confirm_password: string
  date_of_birth: string
}

// Định nghĩa khi đăng nhập thì body gửi lên cái gì
export interface LoginReqBody {
  email: string
  password: string
}

export interface TokenPayLoad extends JwtPayload {
  user_id: string
  token_type: TokenType
}

export interface LogoutReqBody {
  refresh_token: string
}

// Định nghĩa querry
export interface VerifyEmailReqQuerry extends ParsedQs {
  email_verify_token: string
}

//Định nghĩa request body của forgot password token
export interface VerifyForgotPassWordTokenReqBody {
  forgot_password_token: string
}

//
export interface ResetPasswordReqBody {
  password: string
  confirm_password: string
  forgot_password_token: string
}

export interface UpdateMeReqBody {
  name?: string
  date_of_birth?: Date
  bio?: string // optional
  location?: string // optional
  website?: string // optional
  username?: string // optional
  avatar?: string // optional
  cover_photo?: string // optional}
}

export interface ChangePasswordReqBody {
  old_password: string
  password: string
  confirm_password: string
}

export interface RefreshTokenReqBody {
  refresh_token: string
}
