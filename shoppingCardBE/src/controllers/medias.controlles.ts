import { Request, Response, NextFunction, response } from 'express'
import HTTP_STATUS from '~/constants/httpStatus'
import mediasService from '~/services/medias.services'

export const uploadImageController = async (
  req: Request, //
  res: Response,
  next: NextFunction
) => {
  // __dirname: đường dẫn đến folder chứa file này
  //path.resolve('upload'): là đường dẫn mà mình mong muốn lưu file vào
  // đang hướng về uploads dù uploads k tồn tại và đây là đường dẫn trong mơ mà mình muốn lưu trữ hình ảnh

  // Gọi hàm này đưa req vào nó sẽ sào nấu
  const urlImage = await mediasService.handleUploadImage(req)
  //Thông báo thành công
  res.status(HTTP_STATUS.OK).json({
    message: 'Upload file successfully',
    urlImage
  })
}

export const uploadVideoController = async (
  req: Request, //
  res: Response,
  next: NextFunction
) => {
  // __dirname: đường dẫn đến folder chứa file này
  //path.resolve('upload'): là đường dẫn mà mình mong muốn lưu file vào
  // đang hướng về uploads dù uploads k tồn tại và đây là đường dẫn trong mơ mà mình muốn lưu trữ hình ảnh

  // Gọi hàm này đưa req vào nó sẽ sào nấu
  const urlVideo = await mediasService.handleUploadVideo(req)
  //Thông báo thành công
  res.status(HTTP_STATUS.OK).json({
    message: 'Upload file successfully',
    urlVideo
  })
}
