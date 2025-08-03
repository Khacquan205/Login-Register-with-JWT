//
import fs from 'fs' // là thư viện giúp thao tác với file trong máy tính
import path from 'path'
import { Request } from 'express'
import formidable, { File } from 'formidable'
import { UPLOAD_IMAGE_TEMP_DIR, UPLOAD_VIDEO_DIR } from '~/constants/dir'

//TODO initFolder kiểm tra thư mục lưu ảnh có chưa chưa có thì nó tạo file mới để chứa
export const initFolder = () => {
  //chuẩn bị đường dẫn đến thư mục lưu ảnh

  //kiểm tra xem đường dẫn này có dẫn tới đâu k
  //nếu k thì chưa có => tạo thôi
  ;[UPLOAD_VIDEO_DIR, UPLOAD_IMAGE_TEMP_DIR].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      // tạo
      fs.mkdirSync(dir, {
        recursive: true
      })
    }
  })
}

//TODO Tạo hàm handleUploadSingleImage
//hàm này nhận vào req, ép req đi qua lưới lọc formidable
//chỉ lấy file img thôi và return ra ngoài các file thu đc
export const handleUploadImage = async (req: Request) => {
  //cbi lưới 
  const form = formidable({
    uploadDir: UPLOAD_IMAGE_TEMP_DIR,
    maxFiles: 4, //tối đa 4 file
    maxFileSize: 300 * 1024, //tối đa 300kb 1 file
    maxTotalFileSize: 300 * 1024 * 4, //kích thước của tất cả các file
    keepExtensions: true, //giữ lại đuôi của file
    filter: ({ name, originalFilename, mimetype }) => {
      //name: là tên của field đang chứa file
      //originalFilename: là tên gốc ban đầu của file
      //mimetype: kiểu của file đc up lên 'video/mp4' 'video/mkv'  'image/png'   'image/jpeg'
      //cái đòn né null
      const valid = name == 'image' && Boolean(mimetype?.includes('image'))
      if (!valid) {
        form.emit('error' as any, new Error('File type is not valid') as any)
      }
      return valid
    }
  })
  //mình xài cái lưới lọc trêns
  return new Promise<File[]>((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err)
      if (!files.image) return reject(new Error('Image is empty'))
      return resolve(files.image as File[]) //Lấy pt đầu tiên trong mảng là cái object th
    })
  })
}

export const handleUploadVideo = async (req: Request) => {
  //cbi lưới
  const form = formidable({
    uploadDir: UPLOAD_VIDEO_DIR,
    maxFiles: 1, //tối đa 4 file
    maxFileSize: 50 * 1024 * 1024, //tối đa 50Mb 1 file
    keepExtensions: true, //giữ lại đuôi của file
    filter: ({ name, originalFilename, mimetype }) => {
      //name là tên của field đang chứa file
      //originalFilename là tên gốc ban đầu của file
      //mimetype kiểu của file đc up lên 'video/mp4' 'video/mkv'  'image/png'   'image/jpeg'
      //cái đòn né null
      const valid = name == 'video' && Boolean(mimetype?.includes('video'))
      if (!valid) {
        form.emit('error' as any, new Error('File type is not valid') as any)
      }
      return valid
    }
  })
  //mình xài cái lưới lọc trên
  return new Promise<File[]>((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err)
      if (!files.video) return reject(new Error('Video is empty'))
      return resolve(files.video as File[]) //Lấy pt đầu tiên trong mảng là cái object th
    })
  })
}

//getNameFromFullnameFile: hàm nhậ vào full tên VD: sang.anh1.png => sang-anh1
// trả ra sang-anh1
export const getNameFromFullnameFile = (filename: string) => {
  const nameArr = filename.split('.')
  nameArr.pop() //xóa cuối để lấy tên ở đầu
  return nameArr.join('-')
}
