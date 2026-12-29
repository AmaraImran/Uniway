const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const pool = require('../config/db'); 
const { sendInternalError } = require('../utils/httpErrors');
exports.Login = async (req, res) => {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
        return res.status(400).json({ success: false, message: "All fields are required" });
    }

    let tableName;
    if (role === 'student') tableName = 'students';
    else if (role === 'admin') tableName = 'admins';
    else if (role === 'driver') tableName = 'drivers';
    else {
        return res.status(400).json({ success: false, message: "Invalid role" });
    }

    try {
        
        let data;
        if (tableName === 'students') {
            [data] = await pool.query('SELECT id, fullname AS fullName, email, password, Department FROM students WHERE email = ?', [email]);
        } else if (tableName === 'admins') {
            [data] = await pool.query('SELECT id, fullName, email, password FROM admins WHERE email = ?', [email]);
        } else {
            [data] = await pool.query('SELECT id, fullname, email, password, assigned_route_id FROM drivers WHERE email = ?', [email]);
        }

        if (data.length === 0) return res.status(404).json({ success: false, message: "User Not Found" });

        const user = data[0];
        const matchedPassword = await bcrypt.compare(password, user.password);

        if (!matchedPassword) return res.status(401).json({ success: false, message: "Invalid Credentials" });
        const regNo = role === 'student'
            ? (user.reg_no || (user.email ? user.email.split('@')[0] : undefined))
            : undefined;
       
        const token = jwt.sign(
            { id: user.id, email: user.email, role, Name: user.fullName || user.fullname, regNo },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        return res.json({ success: true, message: "Logged in successfully", token: token, role: role });
    } catch (error) {
        return sendInternalError(res, error, 'Login');
    }
};
exports.Logout=async(req,res)=>{
    res.clearcookie('token')
}