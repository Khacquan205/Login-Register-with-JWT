import express, { Router } from 'express'
import { UPLOAD_IMAGE_DIR } from '~/constants/dir'
import { serveImageController, serveVideoSController } from '~/controllers/static.controllers'

const staticRouter = Router()

// C1: sài hàm có sẵn
// staticRouter.use('/image', express.static(UPLOAD_IMAGE_DIR))
// C2: tự tạo hàm
staticRouter.get('/image/:filename', serveImageController)
//:filename là param
staticRouter.get('/video/:filename', serveVideoSController)

export default staticRouter
