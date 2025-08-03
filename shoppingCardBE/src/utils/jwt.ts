//* File này lưu hàm dùng để tạo ra 1 token

import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
import { TokenPayLoad } from '~/models/requests/users.request'
dotenv.config()

export const signToken = ({
  //* Nhận vào object có các trường dữ liệu này
  payload,
  privateKey,
  options = { algorithm: 'HS256' } //Mã hóa sha256
}: {
  //* Định nghĩa các trường dữ liệu đó
  payload: string | Buffer | object
  privateKey: string //nếu trống thì sử dụng giá trị trong JWT_SECRET còn điền thì dùng key đó để kí
  options: jwt.SignOptions
}) => {
  //* Trả về promise (promise trả ra string)
  return new Promise<string>((resolve, reject) => {
    jwt.sign(payload, privateKey, options, (error, token) => {
      //(error, token) => {} nhận vào bất đồng bộ
      // Sau khi kí xong chạy xong chạy cái hàm này
      if (error)
        throw reject(error) //nếu thất bại nhận dc bug
      else return resolve(token as string) //nếu thành công đưa cái chuỗi token
    })
  })
}

// Ví dụ cách xài (xài dưới dạng object)
// signToken({
//     payload: "123123",
//     privateKey: "123123",
//     options: "123123"
// })

//* Làm hàm kiểm tra 1 token có đúng với chữ ký không
//* nếu đúng thì trả ra payload đang có trong token đó
export const verifyToken = ({ token, privateKey }: { token: string; privateKey: string }) => {
  return new Promise<TokenPayLoad>((resolve, reject) => {
    jwt.verify(token, privateKey, (error, decode) => {
      if (error) throw reject(error)
      else return resolve(decode as TokenPayLoad)
    })
  })
}
