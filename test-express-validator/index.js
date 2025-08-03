const express = require("express");
const { query, validationResult, matchedData } = require("express-validator");
const app = express();
const PORT = 3000;

// Đổi từ json sang object
app.use(express.json());

// Route
// express validate (Validation Chain cách gọi cũ)
app.get(
  "/hello",
  query("person").notEmpty().withMessage("Person Query is required").escape(), //Validation Chain: một chuỗi ktra
  //escape: khi ng dùng sửa hay thêm dấu hàm này sẽ ko đọc các dấu đó
  (req, res) => {
    const errors = validationResult(req); //Lấy lỗi từ req đã note trước đó
    if (errors.isEmpty()) {
      // Lấy tất cả req.query lưu vào database là flow sai -> fix
      const data = matchedData(req); //Lấy những dữ liệu đã đc lọc qua
      console.log(data);

      res.send("hello bn" + req.query.person);
    } else {
      res.status(400).json({
        message: "invalid value",
        errors,
      });
    }
  }
);

app.listen(PORT, () => {
  console.log("Server Test ESP Validator chạy trên port " + PORT);
});
