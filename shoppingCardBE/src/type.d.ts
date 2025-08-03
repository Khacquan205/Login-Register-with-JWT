//* File type này chức năng là định nghĩa lại tất cả các thư viện nếu cần
import { Request } from 'express'
import { TokenPayLoad } from './models/requests/users.request'

declare module 'express' {
  interface Request {
    decode_authorization?: TokenPayLoad
    decode_refresh_token?: TokenPayLoad
    decode_email_verify_token?: TokenPayLoad
    decode_forgot_password_token?: TokenPayLoad
  }
}
