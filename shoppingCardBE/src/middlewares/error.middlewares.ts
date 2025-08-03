import { omit } from 'lodash'
import HTTP_STATUS from '~/constants/httpStatus'
import { Request, Response, NextFunction } from 'express'
import { ErrorWithStatus } from '~/models/Errors'

export const defaultErrorHandler = (error: any, req: Request, res: Response, next: NextFunction) => {
  //Lỗi của toàn bộ hệ thống sẽ đổ về đây
  // Có 2 dạng lỗi 1 là errorwithstatus và lỗi bth

  //* Lỗi của ErrorWithStatus:
  if (error instanceof ErrorWithStatus) {
    res.status(error.status).json(omit(error, ['status']))

    //* Lỗi khác ErrorWithStatus, nghĩa là lỗi bth, lỗi k có status,
    //*lỗi có tùm lum thứ stack, name, ko có status
  } else {
    // Lấy danh sách các thuộc tính lỗi
    Object.getOwnPropertyNames(error).forEach((key) => {
      // Đi vô từng thuộc tính và fix lại enumerable true
      Object.defineProperty(error, key, {
        enumerable: true
      })
    })
    // Sau đó ném ra lỗi kh có thông tin 500
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      message: error.message,
      errorInfor: omit(error, ['stack']) //đưa ra lỗi nhưng cất stack đi
    })
  }
}

//omit của thư viện lodash (chứa các hàm xử lý mảng, chuỗi)
