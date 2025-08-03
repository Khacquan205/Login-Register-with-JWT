import { pick } from 'lodash'
import { Request, Response, NextFunction } from 'express'

// Hàm mod lại req.body theo mảng các key mình muốn
export const filterMiddleware = <T>(filterKeys: Array<keyof T>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    req.body = pick(req.body, filterKeys) // Lọc ra các dữ liệu mà mình muốn
    next()
  }
}
// Sử dụng generic để định nghĩa ts
