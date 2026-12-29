const pool = require("../config/db");
const { sendInternalError } = require('../utils/httpErrors');

exports.Addbus=async(req, res) => {
    const { bus_number } = req.body;
    const connection = await pool.getConnection(); 
    try {
        await connection.beginTransaction(); 

        
        const [busexist] = await connection.query(
            `SELECT * FROM buses WHERE bus_number = ?`, 
            [bus_number]
        );
        if (busexist.length > 0) {
            await connection.rollback(); 
            return res.status(400).json({ success: false, message: 'Bus Number Already exists' });
        }

       
       const [bus]=await connection.query(`INSERT INTO buses (bus_number) VALUES(?)`, [bus_number]);

        await connection.commit(); 
        return res.status(201).json({ success: true, message: "Bus added successfully!" ,id:bus.insertId}); 

    } catch (error) {
        await connection.rollback(); 
        return sendInternalError(res, error, 'Create bus');
    } finally {
        connection.release(); 
    }
};
exports.getAllbuses = async (req, res) => {
    try {
        const [bus] = await pool.query(`SELECT * FROM buses`);
        if (bus.length === 0) {
            return res.status(404).json({ success: false, message: "No data found" });
        }
        return res.status(200).json( bus );
    } catch (error) {
        return sendInternalError(res, error, 'Get buses');
    }
};
exports.DeleteBus = async (req, res) => {
    const { id } = req.params; 

    try {
        const [result] = await pool.query(`DELETE FROM buses WHERE id = ?`, [id]);

        if (result.affectedRows === 0) { 
            return res.status(404).json({ success: false, message: "No bus found with this ID" });
        }

        return res.status(200).json({ success: true, message: "Bus deleted successfully!" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};
exports.availablebuses=async (req, res) => {

        try {
          const routeId = Number(req.query.routeId);
          const [buses] = Number.isSafeInteger(routeId) && routeId > 0
            ? await pool.query(
                `SELECT id, bus_number, status, assigned_route_id
                 FROM buses
                 WHERE assigned_route_id IS NULL OR assigned_route_id = ?`,
                [routeId]
              )
            : await pool.query(
                `SELECT id, bus_number, status, assigned_route_id
                 FROM buses
                 WHERE assigned_route_id IS NULL`
              );
          res.json({data:buses});
        } catch (error) {
          res.status(500).json({ error: "Database error" });
        }
};
      
  
exports.availabledrivers=async (req,res)=>{
    try {
        const[drivers]=await pool.query(
            `SELECT id, fullname, phone, email, city, assigned_route_id
             FROM drivers
             WHERE assigned_route_id IS NULL`
        )
        res.json({drivers})
    } catch (error) {
        res.status(500).json({error:"database error"})
    }
  }
