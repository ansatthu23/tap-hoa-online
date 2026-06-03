const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', (req, res) => {
    db.query('SELECT * FROM products', (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

router.post('/add', (req, res) => {
    const { name, price, image } = req.body;
    db.query('INSERT INTO products (name, price, image) VALUES (?, ?, ?)', [name, price, image], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: 'Thêm thành công!' });
    });
});

router.delete('/delete/:id', (req, res) => {
    db.query('DELETE FROM products WHERE id = ?', [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.json({ message: 'Đã xóa sản phẩm!' });
    });
});

router.get('/search', (req, res) => {
    const query = req.query.q; // Lấy từ khóa sau dấu ?q=...
    const sql = "SELECT * FROM products WHERE name LIKE ?";
    const searchTerm = `%${query}%`; // Tìm kiếm gần đúng

    db.query(sql, [searchTerm], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

module.exports = router;