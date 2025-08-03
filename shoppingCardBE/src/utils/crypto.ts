import { createHash } from 'crypto'
import dotenv from 'dotenv'
dotenv.config()
//* Chuẩn bị hàm mã hóa 1 nội dun nào đó theo mã sha256
function sha256(content: string) {
  return createHash('sha256').update(content).digest('hex')
}

//* Viết hàm hashPassword
export function hashPassword(password: string) {
  return sha256(password + process.env.PASSWORD_SECRET)
}
