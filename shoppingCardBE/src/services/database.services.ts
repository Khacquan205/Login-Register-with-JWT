import { Collection, Db, MongoClient } from 'mongodb'
import dotenv from 'dotenv'
import User from '~/models/schemas/User.schema'
import RefreshToken from '~/models/schemas/RefreshToken.schema'
dotenv.config() //kết nối với file .env
const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@shoppingcardprojectclus.hofka.mongodb.net/?retryWrites=true&w=majority&appName=shoppingCardProjectCluster`

class DatabaseServices {
  // Create a MongoClient with a MongoClientOptions object to set the Stable API version
  private client: MongoClient
  private db: Db
  constructor() {
    this.client = new MongoClient(uri)
    this.db = this.client.db(process.env.DB_NAME)
  }

  //*Hàm kết nối với database
  async connect() {
    try {
      // Send a ping to confirm a successful connection
      await this.db.command({ ping: 1 })
      console.log('Pinged your deployment. You successfully connected to MongoDB!')
    } catch (error) {
      console.log(error)
      throw error
    }
  }

  //* Hàm lấy danh sách(table) của user trên db xuống
  get users(): Collection<User> {
    //(accessor property)
    return this.db.collection(process.env.DB_USERS_COLLECTION as string)
  }

  //* Hàm lấy collection(table) refresh token trên db xuống
  get refresh_tokens(): Collection<RefreshToken> {
    return this.db.collection(process.env.DB_REFRESH_TOKENS_COLLECTION as string) //đưa cái table(collection) refresh tokens
  }
}

// Tạo bản thể instance
const databaseServices = new DatabaseServices()
export default databaseServices
