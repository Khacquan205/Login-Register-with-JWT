// File này viết hàm validate nhận vào checkSchema
// Và trả ra middleware xử lý lỗi
import { ValidationChain, validationResult } from 'express-validator'
import { RunnableValidationChains } from 'express-validator/lib/middlewares/schema'
import { Request, Response, NextFunction } from 'express'
import { EntityError, ErrorWithStatus } from '~/models/Errors'
import HTTP_STATUS from '~/constants/httpStatus'

//* Nhận vào schema trả ra middleware(nếu có bug thì hiện thị ko thì next)
export const validate = (validation: RunnableValidationChains<ValidationChain>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    await validation.run(req) //run thì mới chép lỗi vào req đc
    const errors = validationResult(req) //lấy danh sách lỗi từ req ra
    if (errors.isEmpty()) {
      return next()
    } else {
      const errorObject = errors.mapped() //Lấy ds lỗi dưới dạng object
      //* Entity Error
      const entityError = new EntityError({ errors: {} }) //Đây là object lỗi mà mình muốn
      for (const key in errorObject) {
        //
        //*Lấy msg trong từng trường dữ liệu errorObject ra
        const { msg } = errorObject[key]
        //*Nếu msg lỗi có dạng ErrorWithStatus và status khác 422(msg bất thường) thì next ra cho ErrorHandler ở index (lỗi đặc biệt bị tách ra riêng)
        if (msg instanceof ErrorWithStatus && msg.status != HTTP_STATUS.UNPROCESSABLE_ENTITY) {
          return next(msg)
        }
        //* Nếu k phải dạng đặc biệt thì mình bỏ vào entityError
        entityError.errors[key] = msg
      }
      next(entityError)
    }
  }
}
