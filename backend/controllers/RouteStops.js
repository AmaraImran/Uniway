const express = require("express");
const router = express.Router();
const db = require('../config/db');
const pool = require("../config/db");
const { sendInternalError } = require('../utils/httpErrors');

exports.AddRoutes = async (req, res) => {
    const { route_name, start_location, end_location, stops } = req.body;
    try {
        const [routeResult] = await db.query(
            "INSERT INTO routes (route_name, start_location, end_location) VALUES (?, ?, ?)",
            [route_name, start_location, end_location]
        );

        // Insert the route
        const routeId = routeResult.insertId;

        // Insert stops if they exist
        if (stops && stops.length > 0) {
            const stopQueries = stops.map(stop =>
                db.execute(
                    "INSERT INTO stops (route_id, stop_name, stop_order) VALUES (?, ?, ?)",
                    [routeId, stop.stop_name, stop.stop_order]
                )
            );
            await Promise.all(stopQueries);
        }
        res.status(201).json({ success: true, message: "Route and stops added successfully!" });
    }
       
        catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}
router.get("/", async (req, res) => {
    try {
        const [routes] = await db.execute(
            `SELECT id, route_name, start_location, end_location, end_latitude, end_longitude FROM routes`
        );
        res.json(routes);

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});
exports.getRoutedetails = async (req, res) => {
    const id = req.params.id;  

    try {
       
        const [routeresult] = await pool.execute(
            `SELECT id, route_name, start_location, end_location, end_latitude, end_longitude FROM routes WHERE id = ?`,
            [id]
        );

        
        if (routeresult.length === 0) {
            return res.json({ success: false, message: "No Route Found" });
        }

       
        const [stopresult] = await pool.execute(
            `SELECT id, stop_name, stop_order, latitude, longitude FROM stops WHERE route_id = ?`,
            [id]
        );

        
        res.status(200).json({ success: true, route: routeresult[0], stops: stopresult });

    } catch (error) {
        return sendInternalError(res, error, 'Add route');
    }
};
exports.assignRoutetobus = async (req, res) => {
    try {
        const { bus_id, route_name, start_location, end_location, stops, status } = req.body;

       
        const [busExists] = await pool.execute(
            `SELECT id, bus_number, status, assigned_route_id FROM buses WHERE id = ?`,
            [bus_id]
        );
        if (busExists.length === 0) 
            return res.status(404).json({ success: false, message: "Bus not found" });

       
        const [routeResult] = await pool.execute(
            "INSERT INTO routes (route_name, start_location, end_location) VALUES (?, ?, ?)",
            [route_name, start_location, end_location]
        );
        const routeId = routeResult.insertId; 
        
        if (stops && stops.length > 0) {
            const stopQueries = stops.map(stop =>
                pool.execute(
                    "INSERT INTO stops (route_id, stop_name, stop_order) VALUES (?, ?, ?)",
                    [routeId, stop.stop_name, stop.stop_order]
                )
            );
            await Promise.all(stopQueries);
        }

        
        await pool.execute(
            "UPDATE buses SET assigned_route_id = ?, status = ? WHERE id = ?",
            [routeId, status || "active", bus_id]
        );

        res.status(201).json({ success: true, message: "Route created & assigned to bus successfully!" });
    } catch (error) {
        return sendInternalError(res, error, 'Assign route');
    }
};
exports.addSchedule=async(req,res)=>{
    try {
        const{ bus_id,route_id ,driver_id,schedule_time}=req.body
        await pool.execute(`insert into schedules (bus_id,route_id,driver_id,schedule_time) values(?,?,?,?)`,[bus_id,route_id,driver_id,schedule_time])
        res.status(201).json({success:true,message:"Schedule assigned successfully!"})
    } catch (error) {
        return sendInternalError(res, error, 'Add schedule');
    }
}
exports.getAllSchedules = async (req, res) => {
    try {
        
        const [schedules] = await pool.execute(`
            SELECT 
                schedules.id, schedules.schedule_time, 
                routes.route_name, routes.start_location, routes.end_location, 
                 drivers.fullname AS driver_name, buses.bus_number
        FROM schedules
            JOIN routes ON schedules.route_id = routes.id
                        JOIN drivers ON schedules.driver_id = drivers.id
            JOIN buses ON schedules.bus_id = buses.id
            ORDER BY schedules.schedule_time ASC         `);

        res.status(200).json({ success: true, schedules });
     } catch (error) {
         return sendInternalError(res, error, 'Get schedules');
     }
 };
 exports.updateSchedule = async (req, res) => {
    try {
         const { driver_id, bus_id, schedule_time } = req.body;
         const scheduleId = req.params.id || req.body.schedule_id || req.body.id;
         if (!scheduleId) {
             return res.status(400).json({ success: false, message: "Schedule ID is required" });
         }

      
        const [result] = await pool.execute(
            "UPDATE schedules SET driver_id=?, bus_id=?, schedule_time=? WHERE id=?",
            [driver_id, bus_id, schedule_time, scheduleId]
        );

       
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Schedule not found" });
        }

        res.status(200).json({ success: true, message: "Schedule updated successfully!" });
    } catch (error) {
        return sendInternalError(res, error, 'Update schedule');
    }
};


exports.manageRoutes = async (req, res) => {
    const {
        route_name,
        start_location,
        end_location,
        end_latitude,
        end_longitude,
        stops,
        bus_id,
        driver_id
    } = req.body;

    if (
        !route_name || !start_location || !end_location ||
        !end_latitude || !end_longitude||
        !stops || !Array.isArray(stops) || stops.length === 0 ||
        !bus_id || !driver_id
    ) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [existingRoute] = await connection.query(
            `SELECT id, route_name FROM routes WHERE route_name = ?`, [route_name]
        );
        if (existingRoute.length > 0) {
            await connection.rollback();
            return res.status(409).json({ message: "Route already exists!" });
        }

        const [bus] = await connection.query(
            `SELECT id, bus_number, assigned_route_id FROM buses WHERE id = ? AND assigned_route_id IS NULL`, [bus_id]
        );
        if (bus.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: "Bus not found or already assigned!" });
        }

        const [driver] = await connection.query(
            `SELECT id, fullname, assigned_route_id FROM drivers WHERE id = ? AND assigned_route_id IS NULL`, [driver_id]
        );
        if (driver.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: "Driver not found or already assigned!" });
        }

        const [routeResult] = await connection.query(
            `INSERT INTO routes (route_name, start_location, end_location, end_latitude, end_longitude)
             VALUES (?, ?, ?, ?, ?)`,
            [route_name, start_location, end_location, end_latitude, end_longitude]
        );
        const route_id = routeResult.insertId;

        for (let i = 0; i < stops.length; i++) {
            const stop = stops[i];
            await connection.query(
                `INSERT INTO stops (route_id, stop_name, stop_order, latitude, longitude)
                 VALUES (?, ?, ?, ?, ?)`,
                [route_id, stop.name, stop.order, stop.latitude, stop.longitude]
            );
        }

        const [busUpdate] = await connection.query(
            `UPDATE buses SET assigned_route_id = ? WHERE id = ?`,
            [route_id, bus_id]
        );
        if (busUpdate.affectedRows === 0) {
            await connection.rollback();
            return res.status(400).json({ message: "Bus could not be assigned to the new route!" });
        }

        const [driverUpdate] = await connection.query(
            `UPDATE drivers SET assigned_route_id = ? WHERE id = ?`,
            [route_id, driver_id]
        );
        if (driverUpdate.affectedRows === 0) {
            await connection.rollback();
            return res.status(400).json({ message: "Driver could not be assigned to the new route!" });
        }
        await connection.query(
            `INSERT INTO assignments (driver_id, route_id, status) VALUES (?, ?, 'active')`,
            [driver_id, route_id]
        );

        await connection.commit();

        res.status(200).json({
            message: "Route created successfully!",
            route_id,
        });

    } catch (error) {
        await connection.rollback();
        return sendInternalError(res, error, 'Manage routes');
    } finally {
        connection.release();
    }
};

exports.updateRoute = async (req, res) => {
    const { id } = req.params;
    const { route_name, start_location, end_location, end_latitude, end_longitude, stops, bus_id, driver_id } = req.body;

    const hasMissingCoordinates = end_latitude == null && end_longitude == null;
    const hasValidCoordinates = end_latitude != null && end_longitude != null &&
        Number.isFinite(Number(end_latitude)) && Number.isFinite(Number(end_longitude));
    if (!route_name || !start_location || !end_location ||
        (!hasMissingCoordinates && !hasValidCoordinates) ||
        !Array.isArray(stops) || stops.length === 0 || !bus_id || !driver_id) {
        return res.status(400).json({ message: "All fields are required!" });
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const [existingRoute] = await connection.query(
            `SELECT id, route_name, start_location, end_location, end_latitude, end_longitude
             FROM routes WHERE id = ?`,
            [id]
        );
        if (existingRoute.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: "Route not found!" });
        }

        const [duplicateRoute] = await connection.query(
            `SELECT id FROM routes WHERE route_name = ? AND id <> ?`,
            [route_name, id]
        );
        if (duplicateRoute.length > 0) {
            await connection.rollback();
            return res.status(409).json({ message: "Route already exists!" });
        }

        const [bus] = await connection.query(
            `SELECT id FROM buses
             WHERE id = ? AND (assigned_route_id IS NULL OR assigned_route_id = ?)
             FOR UPDATE`,
            [bus_id, id]
        );
        if (bus.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: "Bus not found or already assigned to another route!" });
        }

        const [driver] = await connection.query(
            `SELECT id FROM drivers
             WHERE id = ? AND (assigned_route_id IS NULL OR assigned_route_id = ?)
             FOR UPDATE`,
            [driver_id, id]
        );
        if (driver.length === 0) {
            await connection.rollback();
            return res.status(400).json({ message: "Driver not found or already assigned to another route!" });
        }

        await connection.query(
            `UPDATE buses SET assigned_route_id = NULL WHERE assigned_route_id = ?`,
            [id]
        );
        await connection.query(
            `UPDATE drivers SET assigned_route_id = NULL WHERE assigned_route_id = ?`,
            [id]
        );

        const [routeUpdate] = await connection.query(
            `UPDATE routes
             SET route_name = ?, start_location = ?, end_location = ?, end_latitude = ?, end_longitude = ?
             WHERE id = ?`,
            [route_name, start_location, end_location, end_latitude, end_longitude, id]
        );
        if (routeUpdate.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ message: "Route not found!" });
        }

        await connection.query(`DELETE FROM stops WHERE route_id = ?`, [id]);
        for (const stop of stops) {
            await connection.query(
                `INSERT INTO stops (route_id, stop_name, stop_order, latitude, longitude)
                 VALUES (?, ?, ?, ?, ?)`,
                [id, stop.name, stop.order, stop.latitude, stop.longitude]
            );
        }

        const [busUpdate] = await connection.query(
            `UPDATE buses SET assigned_route_id = ? WHERE id = ?`,
            [id, bus_id]
        );
        if (busUpdate.affectedRows === 0) {
            await connection.rollback();
            return res.status(400).json({ message: "Bus could not be assigned to the route!" });
        }

        const [driverUpdate] = await connection.query(
            `UPDATE drivers SET assigned_route_id = ? WHERE id = ?`,
            [id, driver_id]
        );
        if (driverUpdate.affectedRows === 0) {
            await connection.rollback();
            return res.status(400).json({ message: "Driver could not be assigned to the route!" });
        }

        await connection.query(
            `UPDATE assignments SET status = 'completed' WHERE route_id = ? AND status = 'active'`,
            [id]
        );
        await connection.query(
            `INSERT INTO assignments (driver_id, route_id, status) VALUES (?, ?, 'active')`,
            [driver_id, id]
        );

        await connection.commit();
        return res.status(200).json({ success: true, message: "Route updated successfully!", route_id: Number(id) });
    } catch (error) {
        await connection.rollback();
        return sendInternalError(res, error, 'Update route');
    } finally {
        connection.release();
    }
};

exports.showRouteManagementdata=async(req,res)=>{
    try {
        const [routes] = await pool.query(`
            SELECT r.id, r.route_name AS name,
                   r.start_location, r.end_location, r.end_latitude, r.end_longitude,
                   b.id AS bus_id, b.bus_number AS bus,
                   COALESCE(d.id, assigned_driver.id) AS driver_id,
                   COALESCE(d.fullname, assigned_driver.fullname) AS driver
            FROM routes r
            LEFT JOIN buses b ON r.id = b.assigned_route_id
            LEFT JOIN drivers d ON r.id = d.assigned_route_id
            LEFT JOIN drivers assigned_driver ON assigned_driver.id = (
                SELECT a.driver_id
                FROM assignments a
                WHERE a.route_id = r.id AND a.status = 'active'
                ORDER BY a.id DESC
                LIMIT 1
            )
        `);

        for (let i = 0; i < routes.length; i++) {
            const [stops] = await pool.query(
                `SELECT stop_name AS name, stop_order AS \`order\`, latitude, longitude
                 FROM stops WHERE route_id = ? ORDER BY stop_order`,
                [routes[i].id]
            );
            routes[i].stops = stops;
        }

        res.json(routes);
    } catch (error) {
        return sendInternalError(res, error, 'Get routes');
    }
}
exports.deleteRoutes=async(req,res)=>{
    const { id } = req.params;
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const [route] = await connection.query(
            `SELECT id, route_name, start_location, end_location, end_latitude, end_longitude FROM routes WHERE id = ?`,
            [id]
        );
        if (route.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: "Route not found!" });
        }

        await connection.query(
            `UPDATE buses SET assigned_route_id = NULL WHERE assigned_route_id = ?`,
            [id]
        );
        await connection.query(
            `UPDATE drivers SET assigned_route_id = NULL WHERE assigned_route_id = ?`,
            [id]
        );
        await connection.query(`DELETE FROM schedules WHERE route_id = ?`, [id]);
        await connection.query(`DELETE FROM assignments WHERE route_id = ?`, [id]);
        await connection.query(`DELETE FROM stops WHERE route_id = ?`, [id]);
        await connection.query(`UPDATE vouchers SET route_id = NULL WHERE route_id = ?`, [id]);
        await connection.query(`DELETE FROM routes WHERE id = ?`, [id]);
        await connection.commit();

        return res.json({ message: "Route deleted successfully!" });
    } catch (error) {
        await connection.rollback();
        return sendInternalError(res, error, 'Delete route');
    } finally {
        connection.release();
    }
}




