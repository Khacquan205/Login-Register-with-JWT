import express from 'express'
import userRouter from './routes/users.routers'
import databaseServices from './services/database.services'
import { defaultErrorHandler } from './middlewares/error.middlewares'
import mediaRouter from './routes/medias.routers'
import { initFolder } from './utils/file'
import staticRouter from './routes/static.routers'

//* Dựng server
const app = express() //DÙng express tạo server(app)
const PORT = 3000
databaseServices.connect() //kết nối với mongoDB

//* Hàm tự động tạo file uploads nếu k có tạo sẵn
initFolder()

app.use(express.json()) //server dùng middlewares biến đổi các chuỗi json đc gửi lên

//*Hàm này là controller
userRouter.post('/login', (req, res) => {
  res.json({
    data: {
      fname: 'Điệp',
      yob: 1999
    }
  })
})

//* Cho server kết nối user route
app.use('/users', userRouter)
//http://localhost:3000/users/login
//          app       -> userRouter(nơi tập các đg dẫn đến user) -> login validator
app.use('/medias', mediaRouter)
// route để xem ảnh
app.use('/static', staticRouter) //serving

//* ErrorHandler
app.use(defaultErrorHandler)
// Tất cả các lỗi sẽ ở middleware, controller sẽ đc next và đổ về đây

//* Cho server mở port ở 3000
app.listen(PORT, () => {
  console.log('Server BE đang chạy trên PORT ' + PORT)
})
