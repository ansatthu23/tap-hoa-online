const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 1. API Đặt hàng (Checkout)
router.post('/checkout', (req, res) => {
    const { username, cart, grandTotal } = req.body;
    db.query('SELECT id FROM users WHERE username = ?', [username], (err, userResult) => {
        if (err || userResult.length === 0) return res.status(500).json({ message: 'Lỗi User!' });
        const userId = userResult[0].id;

        const orderSql = 'INSERT INTO orders (user_id, total, status) VALUES (?, ?, ?)';
        db.query(orderSql, [userId, grandTotal, 'Đang xử lý'], (err, orderResult) => {
            if (err) return res.status(500).json({ message: 'Lỗi Database orders' });
            
            const orderId = orderResult.insertId;
            const detailValues = cart.map(item => [orderId, item.id, item.quantity, item.price]);
            const detailSql = 'INSERT INTO order_details (order_id, product_id, quantity, price) VALUES ?';
            
            db.query(detailSql, [detailValues], (err) => {
                if (err) return res.status(500).json({ message: 'Lỗi Database details' });
                res.json({ message: '🎉 Đặt hàng thành công!' });
            });
        });
    });
});

// 2. API Cập nhật trạng thái (Dùng cho Admin)
router.post('/update-status', (req, res) => {
    const { id, status } = req.body;
    const sql = 'UPDATE orders SET status = ? WHERE id = ?';
    db.query(sql, [status, id], (err) => {
        if (err) return res.status(500).json({ message: 'Lỗi cập nhật trạng thái' });
        res.json({ message: 'Cập nhật thành công!' });
    });
});

// 3. API Admin Stats
router.get('/admin/stats', (req, res) => {
    const sql = `
        SELECT o.id, u.username, o.total, o.order_date, o.status,
        GROUP_CONCAT(p.name, ' (', od.quantity, ')') as products
        FROM orders o
        JOIN users u ON o.user_id = u.id
        JOIN order_details od ON o.id = od.order_id
        JOIN products p ON od.product_id = p.id
        GROUP BY o.id
        ORDER BY o.order_date DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 4. API Lấy lịch sử đơn hàng của User
router.get('/my-orders/:username', (req, res) => {
    const username = req.params.username;
    // Cập nhật SQL để lấy đủ thông tin: Mã ĐH, tên SP, số lượng, giá, trạng thái
    const sql = `
        SELECT o.id as order_id, p.name, od.quantity, od.price, o.status
        FROM orders o 
        JOIN order_details od ON o.id = od.order_id
        JOIN products p ON od.product_id = p.id
        JOIN users u ON o.user_id = u.id 
        WHERE u.username = ?
        ORDER BY o.order_date DESC
    `;
    db.query(sql, [username], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 5. API Hủy/Xóa đơn hàng
router.delete('/cancel/:id', (req, res) => {
    const orderId = req.params.id;
    // Xóa chi tiết trước để tránh lỗi khóa ngoại
    db.query('DELETE FROM order_details WHERE order_id = ?', [orderId], (err) => {
        if (err) return res.status(500).json({ message: 'Lỗi xóa chi tiết' });
        db.query('DELETE FROM orders WHERE id = ?', [orderId], (err) => {
            if (err) return res.status(500).json({ message: 'Lỗi xóa đơn hàng' });
            res.json({ message: 'Đã xóa đơn hàng!' });
        });
    });
});

module.exports = router;