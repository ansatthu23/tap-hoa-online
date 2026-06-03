const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');

router.post('/register', async (req, res) => {

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: 'Vui lòng nhập đầy đủ thông tin'
        });
    }

    try {

        const hashPassword = await bcrypt.hash(password, 10);

        db.query(
            'INSERT INTO users(username, password) VALUES (?, ?)',
            [username, hashPassword],
            (err, result) => {

                if (err) {
                    return res.status(500).json({
                        message: 'Tên đăng nhập đã tồn tại'
                    });
                }

                res.json({
                    message: 'Đăng ký thành công'
                });
            }
        );

    } catch (error) {
        res.status(500).json({
            message: 'Lỗi server'
        });
    }

});
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin' });
    }

    db.query('SELECT * FROM users WHERE username = ?', [username], async (err, result) => {
        if (err) return res.status(500).json({ message: 'Lỗi server' });
        
        if (result.length === 0) {
            return res.status(400).json({ message: 'Tài khoản không tồn tại!' });
        }

        const user = result[0];

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Mật khẩu không chính xác!' });
        }

        res.json({
            message: 'Đăng nhập thành công!',
            username: user.username,
            role: user.role
        });
    });
});

module.exports = router;