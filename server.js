const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise'); // Sử dụng mysql2 phiên bản promise

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Kết nối Database (Thay thông tin phù hợp với máy bạn)
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'shopdb'
});

// Middleware để chia sẻ kết nối db tới các route (tùy chọn)
app.use((req, res, next) => {
    req.db = db;
    next();
});

// Routes
app.use('/api/products', require('./routes/products'));
app.use('/api/users', require('./routes/users'));
app.use('/api/orders', require('./routes/orders'));

// API THỐNG KÊ DOANH THU (Dùng cho trang Admin)
app.get('/api/admin/revenue', async (req, res) => {
    try {
        // Giả sử bảng orders có cột total_price
        const [rows] = await db.execute('SELECT SUM(total_price) as total FROM orders');
        const totalRevenue = rows[0].total || 0;
        res.json({ totalRevenue });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Lỗi truy vấn doanh thu' });
    }
});

// Khởi động server
app.listen(3000, () => {
    console.log('Server đang chạy tại http://localhost:3000');
});