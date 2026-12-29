const pool=require('../config/db')
const bcrypt=require('bcrypt')
const { sendInternalError } = require('../utils/httpErrors');


exports.getDrivers=async (req,res)=>{
    try {
        const [drivers]=await pool.query("SELECT id, fullname, phone, email, city, assigned_route_id FROM drivers")
        if(drivers.length === 0) return res.status(404).json({success:false,message:"No user Found"})
           
res.status(200).json(drivers)  
    } 
    catch (error) {
     return sendInternalError(res, error, 'Get drivers');
    }
}
exports.changePasswordDriver = async (req, res) => {
    try {
        const { userId } = req.params; 
        const { oldPassword, newPassword } = req.body;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({ success: false, message: "Please provide both old and new passwords." });
        }

        const [userRows] = await pool.query("SELECT password FROM drivers WHERE id = ?", [userId]);

        if (userRows.length === 0) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        const storedPassword = userRows[0].password;

        
        const isMatch = await bcrypt.compare(oldPassword, storedPassword);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Old password is incorrect." });
        }

       
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        
        await pool.query("UPDATE drivers SET password = ? WHERE id = ?", [hashedPassword, userId]);

        res.status(200).json({ success: true, message: "Password updated successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error!" });
    }
};
exports.getDriverByid=async(req,res)=>{
    const { id }=req.params
    try {
        const [driver]=await pool.query(`SELECT id, fullname, phone, email, city, assigned_route_id FROM drivers WHERE id=?`,[id])
        if(driver.length === 0) return res.status(404).json({success:false,message:"No user Found"})
        res.status(200).json(driver[0]) 
    } catch (error) {
        return sendInternalError(res, error, 'Get driver');
    }
}
exports.DeleteDriver=async (req,res)=>{
    try {
        const driverid=req.params.id
        if(!driverid) return res.status(400).json({success:false,message:"Invalid id "})
          const[data]=await pool.query(`delete from drivers where id=?`,[driverid])
        if(data.affectedRows===0) return res.status(404).json({success:false,message:"No record Found"})
        res.status(200).json({success:true,message:'Deleted successfully!'})  

    } catch (error) {
        return sendInternalError(res, error, 'Delete driver');
    }
}
exports.AssignedRoute=async(req,res)=>{
    try {
    const [result]= await pool.query(`  SELECT b.bus_number, b.id, d.fullname AS driver_name
    FROM buses b
    LEFT JOIN drivers d ON b.assigned_route_id = d.assigned_route_id`)
    res.json(result)
    } catch (error) {
     return sendInternalError(res, error, 'Get assigned route');
    }
}


exports.driverlocbyid = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT v.route_id,
              r.id AS resolved_route_id,
              b.id AS bus_id,
              d.id AS driver_id
       FROM vouchers v
       LEFT JOIN routes r ON r.id = v.route_id
       LEFT JOIN buses b ON b.assigned_route_id = v.route_id
       LEFT JOIN drivers d ON d.assigned_route_id = v.route_id
       WHERE v.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(200).json({ success: true, assigned: false, message: "No route assigned" });
    }

    const link = rows[0];
    if (!link.route_id || !link.resolved_route_id) {
      return res.status(200).json({ success: true, assigned: false, message: "No route assigned" });
    }
    if (!link.bus_id) {
      return res.status(200).json({ success: true, assigned: false, message: "No bus assigned" });
    }
    if (!link.driver_id) {
      return res.status(200).json({ success: true, assigned: false, message: "No driver assigned" });
    }
    return res.status(200).json({
      success: true,
      assigned: true,
      driverId: link.driver_id,
      driver_id: link.driver_id,
      route_id: link.route_id,
      bus_id: link.bus_id
    });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
};


exports.SeeAssignedBusDuty=async(req,res)=>{
    const id=req.params.driverId || req.params.id
    if (req.user && Number(req.user.id) !== Number(id)) {
        return res.status(403).json({ success: false, message: "Forbidden" });
    }
    try {
       const [driverResult] = await pool.query(
           `SELECT id, fullname, assigned_route_id
            FROM drivers
            WHERE id = ?`,
           [id]
       );
       if (driverResult.length === 0) {
           return res.status(404).json({ success: false, message: "Driver not found" });
       }
       if (driverResult[0].assigned_route_id === null) {
           return res.status(200).json({
               success: true,
               assigned: false,
               message: "No route assigned yet"
           });
       }

       const routeId = driverResult[0].assigned_route_id;
       const [routeResult] = await pool.query(
           `SELECT id, route_name, start_location, end_location, end_latitude, end_longitude
            FROM routes
            WHERE id = ?`,
           [routeId]
       );
       if (routeResult.length === 0) {
           return res.status(200).json({
               success: true,
               assigned: false,
               message: "No route assigned yet"
           });
       }

       const [busResult] = await pool.query(
           `SELECT id, bus_number, status
            FROM buses
            WHERE assigned_route_id = ?`,
           [routeId]
       );
       const [stopResult] = await pool.query(
           `SELECT id, stop_name, stop_order, latitude, longitude
            FROM stops
            WHERE route_id = ?
            ORDER BY stop_order ASC`,
           [routeId]
       );
       const stops = stopResult.map(stop => ({
           name: stop.stop_name,
           latitude: stop.latitude,
           longitude: stop.longitude,
           order: stop.stop_order
       }));

       return res.status(200).json({
           success: true,
           assigned: true,
           route: routeResult[0],
           stops,
           bus: busResult[0] || null,
           driver: {
               id: driverResult[0].id,
               fullname: driverResult[0].fullname
           }
       });
    } catch (error) {
        return sendInternalError(res, error, 'Get driver route');
    }
}
  

exports.SeeAssignedBusDetails = async (req, res) => {
    const id = req.params.driverId || req.params.id;
    if (req.user && Number(req.user.id) !== Number(id)) {
        return res.status(403).json({ success: false, message: "Forbidden" });
    }
    try {
      const [result] = await pool.query(
        `SELECT 
          b.bus_number,
          r.start_location,
          r.end_location,
          r.end_latitude,
          r.end_longitude,
          JSON_ARRAYAGG(
            JSON_OBJECT(
              'name', s.stop_name,
              'lat', s.latitude,
              'lng', s.longitude
            )
          ) AS stops
        FROM drivers d
        JOIN buses b ON d.assigned_route_id = b.assigned_route_id
        JOIN routes r ON d.assigned_route_id = r.id
        LEFT JOIN stops s ON r.id = s.route_id
        WHERE d.id = ?
        GROUP BY b.bus_number, r.start_location, r.end_location, r.end_latitude, r.end_longitude`,
        [id]
      );
  
      if (result.length === 0) {
        return res.status(200).json({
          success: true,
          assigned: false,
          message: 'No route assigned yet'
        });
      }
  
      res.status(200).json(result);
    } catch (error) {
      return sendInternalError(res, error, 'Get assigned bus details');
    }
  };

exports.getAllStops = async (req, res) => {
    try {
      const [stopsWithRoutes] = await pool.query(`
        SELECT 
          stops.stop_name, 
          stops.route_id,
          routes.end_location,
          routes.route_name AS route_name
        FROM stops
        JOIN routes ON stops.route_id = routes.id
      `);
  
      if (stopsWithRoutes.length === 0) {
        return res.status(404).json({ success: false, message: "No stops found" });
      }
  
      res.status(200).json({ success: true, data: stopsWithRoutes });
    } catch (error) {
      return sendInternalError(res, error, 'Get all stops');
    }
  };
exports.AssignedStudentRoute = async (req, res) => {
  const { student_id } = req.params;

  if (!student_id) {
    return res.status(400).json({ success: false, message: 'student_id is required' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT
         v.id AS voucher_id,
         v.route_id,
         r.id AS resolved_route_id,
         r.route_name,
         r.start_location,
         r.end_location,
         r.end_latitude,
         r.end_longitude,
         b.id AS bus_id,
         b.bus_number,
         d.id AS driver_id,
         d.fullname AS driver_name
       FROM vouchers v
       LEFT JOIN routes r ON r.id = v.route_id
       LEFT JOIN buses b ON b.assigned_route_id = v.route_id
       LEFT JOIN drivers d ON d.assigned_route_id = v.route_id
       WHERE v.id = ?`,
      [student_id]
    );

    if (rows.length === 0) {
      return res.status(200).json({
        success: true,
        assigned: false,
        message: "No route assigned to this student"
      });
    }

    const link = rows[0];
    if (!link.route_id || !link.resolved_route_id) {
      return res.status(200).json({
        success: true,
        assigned: false,
        message: "No route assigned to this student"
      });
    }
    if (!link.bus_id) {
      return res.status(200).json({
        success: true,
        assigned: false,
        message: "No bus assigned to this route"
      });
    }
    if (!link.driver_id) {
      return res.status(200).json({
        success: true,
        assigned: false,
        message: "No driver assigned to this route"
      });
    }

    const routeId = link.resolved_route_id;
    const [stopsResult] = await pool.query(
      `SELECT stop_name, latitude, longitude, stop_order 
       FROM stops 
       WHERE route_id = ? 
       ORDER BY stop_order ASC`,
      [routeId]
    );

    const stops = stopsResult.map(stop => ({
      name: stop.stop_name,
      latitude: stop.latitude,
      longitude: stop.longitude,
      order: stop.stop_order
    }));
    return res.status(200).json({
      success: true,
      assigned: true,
      route_id: link.resolved_route_id,
      name: link.route_name,
      start_location: link.start_location,
      end_location: link.end_location,
      end_latitude: link.end_latitude,
      end_longitude: link.end_longitude,
      driver: link.driver_name,
      driverId: link.driver_id,
      driver_id: link.driver_id,
      bus: link.bus_number,
      bus_id: link.bus_id,
      stops
    });

  } catch (error) {
    return sendInternalError(res, error, 'Get student route');
  }
};
