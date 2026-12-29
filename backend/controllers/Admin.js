const pool=require('../config/db')
const bcrypt =require('bcrypt')
const crypto = require('crypto');
const { sendInternalError } = require('../utils/httpErrors');
exports.getPlaces = async (req, res) => {
    try {
        const [places] = await pool.query(
            `SELECT id, name, latitude, longitude
             FROM places
             ORDER BY name ASC`
        );
        return res.status(200).json({ success: true, data: places });
    } catch (error) {
        return sendInternalError(res, error, 'Get places');
    }
};

exports.addPlace = async (req, res) => {
    const { name, latitude, longitude } = req.body;
    const parsedLatitude = Number(latitude);
    const parsedLongitude = Number(longitude);

    if (!name || !String(name).trim() || String(name).trim().length > 100 ||
        !Number.isFinite(parsedLatitude) || !Number.isFinite(parsedLongitude)) {
        return res.status(400).json({
            success: false,
            message: 'Name, latitude and longitude are required'
        });
    }
    if (parsedLatitude < -90 || parsedLatitude > 90 || parsedLongitude < -180 || parsedLongitude > 180) {
        return res.status(400).json({ success: false, message: 'Invalid coordinates' });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO places (name, latitude, longitude)
             VALUES (?, ?, ?)`,
            [String(name).trim(), parsedLatitude, parsedLongitude]
        );
        return res.status(201).json({
            success: true,
            data: {
                id: result.insertId,
                name: String(name).trim(),
                latitude: parsedLatitude,
                longitude: parsedLongitude
            }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'Place already exists' });
        }
        return sendInternalError(res, error, 'Add place');
    }
};

exports.getUnassignedDrivers = async (req, res) => {
    try {
        const routeId = Number(req.query.routeId);
        const [drivers] = Number.isSafeInteger(routeId) && routeId > 0
            ? await pool.query(
                `SELECT id, fullname, phone, email, city
                 FROM drivers
                 WHERE assigned_route_id IS NULL OR assigned_route_id = ?
                 ORDER BY fullname ASC`,
                [routeId]
            )
            : await pool.query(
                `SELECT id, fullname, phone, email, city
                 FROM drivers
                 WHERE assigned_route_id IS NULL
                 ORDER BY fullname ASC`
            );
        return res.status(200).json({ success: true, data: drivers });
    } catch (error) {
        return sendInternalError(res, error, 'Get unassigned drivers');
    }
};

exports.createadmin = async (req, res) => {
    const { fullname, email, password } = req.body;
    try {
        if (!fullname || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }
        const hash = await bcrypt.hash(password, 10);
        const [Admindata] = await pool.query(
            `INSERT INTO admins(fullName,email,password) VALUES (?,?,?)`,
            [fullname, email, hash]
        );
        if (!Admindata) return res.status(500).json({ success: false, message: 'Error in Inserting' });
        return res.status(200).json({ success: true, message: 'Data Inserted!' });
    } catch (error) {
        return sendInternalError(res, error, 'Create admin');
    }
};

exports.bootstrapAdmin = async (req, res) => {
    const expectedToken = process.env.ADMIN_BOOTSTRAP_TOKEN;
    const providedToken = req.get('x-admin-bootstrap-token') || '';
    const expectedBuffer = Buffer.from(expectedToken || '');
    const providedBuffer = Buffer.from(providedToken);

    if (!expectedToken) {
        return res.status(503).json({ success: false, message: 'Admin bootstrap is not configured' });
    }
    if (expectedBuffer.length !== providedBuffer.length || !crypto.timingSafeEqual(expectedBuffer, providedBuffer)) {
        return res.status(401).json({ success: false, message: 'Invalid bootstrap token' });
    }

    let connection;
    let lockAcquired = false;
    try {
        connection = await pool.getConnection();
        const [lockRows] = await connection.query('SELECT GET_LOCK(?, 5) AS acquired', ['uniway_admin_bootstrap']);
        lockAcquired = Number(lockRows[0].acquired) === 1;
        if (!lockAcquired) {
            return res.status(503).json({ success: false, message: 'Admin bootstrap is busy; try again' });
        }

        const [admins] = await connection.query('SELECT id FROM admins LIMIT 1');
        if (admins.length) {
            return res.status(409).json({ success: false, message: 'Admin bootstrap is already complete' });
        }

        return await exports.createadmin(req, res);
    } catch (error) {
        return sendInternalError(res, error, 'Bootstrap admin');
    } finally {
        if (connection) {
            if (lockAcquired) {
                try {
                    await connection.query('SELECT RELEASE_LOCK(?)', ['uniway_admin_bootstrap']);
                } catch (error) {
                    console.error('Admin bootstrap lock release failed:', error);
                }
            }
            connection.release();
        }
    }
};



exports.RegisterDriver = async (req, res) => {
    const { driverName, phone, email,city } = req.body;
    

    let connection;
    try {
        
        connection = await pool.getConnection();
        await connection.beginTransaction();
        if (!driverName || !phone || !email || !city) {
            await connection.rollback();
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }
        const autoGeneratedPassword = crypto.randomBytes(18).toString('base64url');
        
       
        const hashedPassword = await bcrypt.hash(autoGeneratedPassword, 10);

       
       await connection.query(
            `INSERT INTO drivers (fullname, phone, email, password,city) VALUES (?, ?, ?, ?,?)`,
            [driverName, phone, email, hashedPassword,city]
        );
       

        await connection.commit();
        return res.status(200).json({ success: true, message: 'Registered Success fully' });

    } catch (error) {
        if (connection) await connection.rollback();
        return sendInternalError(res, error, 'Register driver');

    } finally {
        if (connection) connection.release(); 
    }
};

exports.Updatedriver = async (req, res) => {
    const { fullname, email, phone, city, password, busNumber } = req.body;
    const { id } = req.params;
    let connection;
    
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

       
        const [existingDriver] = await connection.query(
            "SELECT id, fullname, phone, email, password, city FROM drivers WHERE id = ?", [id]
        );

        if (existingDriver.length === 0) {
            await connection.rollback();
            return res.status(404).json({ success: false, message: "Driver not found" });
        }

        
        let hashedPassword = existingDriver[0].password;
        if (password) {
            hashedPassword = await bcrypt.hash(password, 10);
        }

        await connection.query(
            `UPDATE drivers SET fullname = ?, phone = ?, email = ?, password = ?, city = ? WHERE id = ?`,
            [fullname, phone, email, hashedPassword, city, id]
        );
        if (busNumber) {
            await connection.query(
                `UPDATE buses SET bus_number = ? WHERE assigned_route_id = (SELECT assigned_route_id FROM drivers WHERE id = ?)`,
                [busNumber, id]
            );
        }

        await connection.commit();
        return res.json({ success: true, message: "Driver updated successfully" });

    } catch (error) {
        if (connection) await connection.rollback();
        return sendInternalError(res, error, 'Update driver');

    } finally {
        if (connection) connection.release();
    }
};

