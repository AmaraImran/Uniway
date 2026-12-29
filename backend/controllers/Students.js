const pool = require("../config/db");
const fs = require('fs');
const path = require('path');

const bcrypt=require('bcrypt')
const PDFDocument = require('pdfkit');
const { sendInternalError } = require('../utils/httpErrors');

exports.changePassword = async (req, res) => {
    try {
        const { userId } = req.params; 
        const { oldPassword, newPassword } = req.body;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({ success: false, message: "Please provide both old and new passwords." });
        }

        
        const [userRows] = await pool.query("SELECT password FROM students WHERE id = ?", [userId]);

        if (userRows.length === 0) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        const storedPassword = userRows[0].password;

       
        const isMatch = await bcrypt.compare(oldPassword, storedPassword);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Old password is incorrect." });
        }

      
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        
        await pool.query("UPDATE students SET password = ? WHERE id = ?", [hashedPassword, userId]);

        res.status(200).json({ success: true, message: "Password updated successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Internal Server Error!" });
    }
};



exports.uploadImage = async (req, res) => {
    const studentId = req.params.id;

    try {
       
        if (!req.file) {
            return res.status(400).json({ success: false, message: "No file uploaded" });
        }

        
        const imagePath = `${process.env.BASE_URL || ''}/uploads/profiles/${req.file.filename}`;
      
        await pool.query("UPDATE students SET profile_url=? WHERE id=?", [imagePath, studentId]);

        res.status(200).json({ 
           
            imageUrl: imagePath 
        });
    } catch (error) {
        return sendInternalError(res, error, 'Upload profile image');
    }
};


exports.getStudents = async (req, res) => {
    try {
        const [data] = await pool.query('SELECT id, fullname AS fullName, email, Department, profile_url FROM students');

        if (!data.length) {
            return res.status(404).json({
                success: false,
                message: "No records found!",
            });
        }

        res.status(200).json(
           
            data
        );
    } catch (error) {
        return sendInternalError(res, error, 'Get students');
    }
};
exports.getStudentsById=async (req,res)=>{
    try {
        const  studentid=req.params.id;
        if(!studentid){
            return res.status(400).json({
                success:false,
                message:'invalid student id'
            })
        }
const [data]=await pool.query(`SELECT id, fullname AS fullName, email, Department, profile_url FROM students WHERE id=?`,[studentid])
if(!data.length) {return res.status(404).json({success:false,message:'No record Found'})}
 res.status(200).json(
data[0]
    
)
    } catch (error) {
        return sendInternalError(res, error, 'Get student');
    }
}
exports.createStudent= async(req,res)=>{
 try {
    const {fullName,email,password,Department}=req.body
    if (!fullName || !email || !password || !Department) {
        return res.status(400).json({success:false,message:'All fields are required'})
    }
    const hash = await bcrypt.hash(password, 10);
const [data]=await pool.query(`INSERT INTO students(fullname,email,password,Department) VALUES(?,?,?,?)`,[fullName,email,hash,Department])
if (!data) return res.status(500).json({success:false,message:'Error in Inserting'})
res.status(200).json({
success:true,
message:'New Data inserted'
})
 } catch (error) {
    return sendInternalError(res, error, 'Create student');
 }
}

exports.DeleteStudent=async (req,res)=>{
    try {
        const studentid=req.params.id
        if(!studentid) return res.status(404).json({success:false,message:'Invalid Student Id'})
        const [data]=await pool.query(`DELETE FROM students WHERE id=?`,[studentid])
        if(data.affectedRows===0) return res.status(404).json({success:false,message:'No Record Found'})
        res.status(200).json({success:true,message:'Record Deleted'})
    } catch (error) {
        return sendInternalError(res, error, 'Delete student');
    }
}


exports.uploadVoucherImage = async (req, res) => {
  const voucherId = req.params.id;
  const imagePath = req.file?.path;

  if (!imagePath) {
    return res.status(400).json({ error: "No image provided" });
  }

  try {
    const [result] = await pool.query(
      `UPDATE vouchers
       SET voucher_image_url = ?, payment_status = 'paid', payment_verification = 'pending'
       WHERE id = ? AND reg_no = ?`,
      [imagePath, voucherId, req.user.regNo]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: 'Voucher not found' });
    }
    res.json({ success: true, message: "Voucher image uploaded and marked pending." });
  } catch (err) {
    return sendInternalError(res, err, 'Upload voucher image');
  }
};

exports.getVoucherImage = async (req, res) => {
  const filename = path.basename(req.params.filename);
  if (filename !== req.params.filename) {
    return res.status(404).end();
  }

  const imagePath = path.resolve(__dirname, '..', 'private-uploads', 'vouchers', filename);
  const legacyImagePath = path.resolve(__dirname, '..', 'private-uploads', 'legacy-uploads', filename);
  try {
    const [vouchers] = await pool.query(
      'SELECT voucher_image_url FROM vouchers WHERE voucher_image_url IS NOT NULL'
    );
    const isRecordedVoucherImage = vouchers.some((voucher) => {
      const storedPath = String(voucher.voucher_image_url).replace(/\\/g, '/');
      return path.posix.basename(storedPath) === filename;
    });
    const fileToSend = fs.existsSync(imagePath) ? imagePath : legacyImagePath;
    if (!isRecordedVoucherImage || !fs.existsSync(fileToSend)) {
      return res.status(404).json({ success: false, message: 'Voucher image not found' });
    }
    return res.sendFile(fileToSend);
  } catch (error) {
    return sendInternalError(res, error, 'Get voucher image');
  }
};

exports.generateVoucherReport = async (req, res) => {
  try {
    const [results] = await pool.query(`
      SELECT 
        route_number,
        COUNT(*) AS total_students,
        SUM(CASE WHEN voucher_image_url IS NOT NULL THEN 1 ELSE 0 END) AS paid_students
      FROM vouchers
      GROUP BY route_number
    `);

    const doc = new PDFDocument({ margin: 50 });
    const reportDirectory = path.resolve(__dirname, '..', 'private-uploads', 'reports');
    fs.mkdirSync(reportDirectory, { recursive: true });
    const filePath = path.join(reportDirectory, 'voucherReport.pdf');
    const writeStream = fs.createWriteStream(filePath);
    doc.pipe(writeStream);

    // Title
    doc.fontSize(20).text('Voucher Payment Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated At: ${new Date().toLocaleString()}`);
    doc.moveDown();

    // Table Headers
    doc.font('Courier-Bold').fontSize(12);
    doc.text('Route No.'.padEnd(15) + 'Total Students'.padEnd(20) + 'Paid Students');
    doc.moveDown();

    // Table Data
    doc.font('Courier').fontSize(12);
    results.forEach(row => {
      const line = row.route_number.toString().padEnd(15) +
                   row.total_students.toString().padEnd(20) +
                   row.paid_students.toString();
      doc.text(line);
    });

    doc.end();

    writeStream.on('finish', () => {
      res.download(filePath, 'voucherReport.pdf');
    });

  } catch (error) {
    return sendInternalError(res, error, 'Generate voucher report');
  }
};