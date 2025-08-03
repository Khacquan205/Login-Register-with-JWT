import { Request } from 'express'
import sharp from 'sharp'
import { UPLOAD_IMAGE_DIR } from '~/constants/dir'
import { getNameFromFullnameFile, handleUploadImage, handleUploadVideo } from '~/utils/file'
import fs from 'fs'
import { MediaType } from '~/constants/enums'
import { Media } from '~/models/Other'

class MediasService {
  async handleUploadImage(req: Request) {
    const files = await handleUploadImage(req) //Lấy file trong req ra
    const result = await Promise.all(
      files.map(async (file) => {
        // Độ lại tên của file
        const newFilename = getNameFromFullnameFile(file.newFilename) + '.jpg'
        const newPath = UPLOAD_IMAGE_DIR + '/' + newFilename
        const infor = await sharp(file.filepath).jpeg().toFile(newPath)
        // Xóa bức trong thư mục tạm
        fs.unlinkSync(file.filepath)
        // Gửi thêm một đường link bấm ra có cái ảnh
        const urlImage: Media = {
          url: `http://localhost:3000/static/image/${newFilename}`, //
          type: MediaType.Image
        }
        return urlImage
      })
    )
    return result
  }

  async handleUploadVideo(req: Request) {
    const files = await handleUploadVideo(req) //Lấy file trong req ra
    const result = await Promise.all(
      files.map(async (file) => {
        // Gửi thêm một đường link bấm ra có cái ảnh
        const urlVideo: Media = {
          url: `http://localhost:3000/static/video/${file.newFilename}`, //
          type: MediaType.Video
        }
        return urlVideo
      })
    )
    return result
  }
}

const mediasService = new MediasService()
export default mediasService
