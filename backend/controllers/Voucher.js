const pool = require('../config/db');
const puppeteer = require('puppeteer');
const path = require('path');
const { toWords } = require('number-to-words');
const fs = require('fs');
const { sendInternalError } = require('../utils/httpErrors');

exports.Applyvoucher = async (req, res) => {
    try {
        const { name, regNo, cnic, mobile, department, semester, fatherName, route } = req.body;

        if (!name || !regNo || !cnic || !mobile || !department || !semester || !fatherName || !route) {
            return res.status(400).json({ success: false, message: "All fields are required" });
        }
        if (regNo !== req.user.regNo) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }

        const [routeResult] = await pool.query("SELECT id FROM routes WHERE route_name = ?", [route]);
        if (routeResult.length === 0) {
            return res.status(400).json({ success: false, message: "Invalid route number" });
        }
        const routeId = routeResult[0].id;

        const [form] = await pool.query(`SELECT MAX(form_number) AS firstform FROM vouchers`);
        const formNumber = form.length > 0 && form[0].firstform !== null ? form[0].firstform + 1 : 1000;

        const [challan] = await pool.query(`SELECT MAX(challanNo) AS challan FROM vouchers`);
        const last = challan[0].challan || 999;
        const newchallan = last + 1;
        const fee = 3500;

        const [result] = await pool.query(
            `INSERT INTO vouchers
            (form_number, student_name, reg_no, cnic, mobile, department, semester, father_name, challanNo, route_number, route_id, bus_fee, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [formNumber, name, regNo, cnic, mobile, department, semester, fatherName, newchallan, route, routeId, fee]
        );

        return res.json({
            success: true,
            message: "Voucher request submitted successfully",
            formId: result.insertId,
            formNumber,
            challanNo: newchallan,
            regNo
        });
    } catch (error) {
        return sendInternalError(res, error, 'Apply voucher');
    }
};

exports.pendingVouchers = async (req, res) => {
    try {
        const [result] = await pool.query("SELECT * FROM vouchers");
        return res.json(result);
    } catch (error) {
        return sendInternalError(res, error, 'Get pending vouchers');
    }
};

exports.rejectRequest = async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await pool.query(`SELECT id FROM vouchers WHERE id=?`, [id]);
        if (result.length === 0) {
            return res.status(404).json({ success: false, message: 'Voucher not found' });
        }
        await pool.query(`UPDATE vouchers SET status='rejected' WHERE id=?`, [id]);
        return res.status(200).json({ success: true, message: "Updated!" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

exports.approveRequest = async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await pool.query("SELECT id FROM vouchers WHERE id =?", [id]);
        if (result.length === 0) {
            return res.status(404).json({ success: false, message: "Voucher not found" });
        }
        await pool.query(`UPDATE vouchers SET status='approved' WHERE id=?`, [id]);
        return res.json({ success: true, message: "Voucher approved" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error!" });
    }
};

exports.checkstatus = async (req, res) => {
    const { RegNo } = req.params;
    if (RegNo !== req.user.regNo) {
        return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    try {
        const [result] = await pool.query(`SELECT * FROM vouchers WHERE reg_no = ?`, [RegNo]);
        if (result.length === 0) {
            return res.status(404).json({ success: false, message: "Voucher not found" });
        }
        return res.json(result[0]);
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server Error!" });
    }
};

exports.CheckAppliedvoucherStatus = async (req, res) => {
    try {
        const { storedRegNo } = req.params;
        if (storedRegNo !== req.user.regNo) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }
        const [voucher] = await pool.query("SELECT * FROM vouchers WHERE reg_no = ?", [storedRegNo]);
        if (voucher.length > 0) {
            return res.json({ applied: true, details: voucher[0] });
        }
        return res.json({ applied: false });
    } catch (error) {
        return sendInternalError(res, error, 'Check voucher application');
    }
};

exports.UpdatesemesterinVoucher = async (req, res) => {
    try {
        const { storedRegNo } = req.params;
        if (storedRegNo !== req.user.regNo) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }
        const { semester } = req.body;
        const [result] = await pool.query(
            "UPDATE vouchers SET semester = ? WHERE reg_no = ?",
            [semester, storedRegNo]
        );
        if (result.affectedRows > 0) {
            return res.json({ success: true, message: "Semester updated successfully" });
        }
        return res.status(404).json({ success: false, message: "Voucher not found" });
    } catch (error) {
        return sendInternalError(res, error, 'Update voucher semester');
    }
};

async function generateVoucher(studentData) {
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();
    const htmlPath = path.resolve(__dirname, "voucher.html");

    if (!fs.existsSync(htmlPath)) {
        await browser.close();
        return null;
    }

    let html;
    try {
        html = fs.readFileSync(htmlPath, "utf8");
    } catch (error) {
        await browser.close();
        return null;
    }

    const amount = 50000;
    const formattedDate = new Date().toISOString().split('T')[0];
    const amountinWords = toWords(amount) + " only";
    const dueDate = new Date(formattedDate);
    dueDate.setDate(dueDate.getDate() + 10);
    const futureDate = dueDate.toISOString().split('T')[0];

    const repeatedHtml = html
        .replace(/{{credit_account}}/g, process.env.VOUCHER_CREDIT_ACCOUNT)
        .replace(/{{student_name}}/g, studentData.student_name)
        .replace(/{{student_id}}/g, studentData.reg_no)
        .replace(/{{program}}/g, studentData.department)
        .replace(/{{semester}}/g, studentData.semester)
        .replace(/{{amount}}/g, studentData.amount || "50000")
        .replace(/{{amountinwords}}/g, amountinWords)
        .replace(/{{issuedate}}/g, formattedDate)
        .replace(/{{challanNo}}/g, studentData.challanNo)
        .replace(/{{due_date}}/g, futureDate)
        .replace(/{{status}}/g, studentData.status || "Unpaid")
        .replace(/{{cnic}}/g, studentData.cnic)
        .replace(/{{fathername}}/g, studentData.father_name)
        .replace(/{{mobile}}/g, studentData.mobile);

    await page.setContent(repeatedHtml);

    const voucherDir = path.resolve(__dirname, '..', 'private-uploads', 'vouchers');
    if (!fs.existsSync(voucherDir)) {
        fs.mkdirSync(voucherDir, { recursive: true });
    }

    const pdfPath = path.join(voucherDir, `voucher_${studentData.ownerId}.pdf`);
    await page.pdf({ path: pdfPath, format: "A4" });
    await browser.close();
    return pdfPath;
}

exports.downloadVoucher = async (req, res) => {
    try {
        const isAdmin = req.user.role === 'admin';
        const regNo = isAdmin ? req.body.student?.reg_no : req.user.regNo;
        if (!regNo) {
            return res.status(403).json({ success: false, message: 'Student registration number is unavailable' });
        }
        if (!process.env.VOUCHER_CREDIT_ACCOUNT) {
            return res.status(503).json({ success: false, message: 'Voucher payment account is not configured' });
        }
        const [vouchers] = await pool.query(
            `SELECT student_name, reg_no, department, semester, challanNo, status, cnic, father_name, mobile,
                    bus_fee AS amount
             FROM vouchers WHERE reg_no = ?`,
            [regNo]
        );
        if (!vouchers.length) {
            return res.status(404).json({ success: false, message: 'Voucher not found' });
        }
        const [students] = await pool.query(
            "SELECT id FROM students WHERE SUBSTRING_INDEX(email, '@', 1) = ? LIMIT 1",
            [regNo]
        );
        if (!students.length) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }
        const student = { ...vouchers[0], ownerId: students[0].id };
        const voucherPath = await generateVoucher(student);
        if (!voucherPath) {
            return res.status(500).json({ error: "Failed to generate voucher." });
        }
        const downloadPath = isAdmin
            ? `/api/admin/downloadVoucherFile/${student.ownerId}`
            : '/api/student/downloadVoucherFile';
        return res.json({ downloadPath });
    } catch (error) {
        return sendInternalError(res, error, 'Generate student voucher');
    }
};

exports.downloadVoucherFile = async (req, res) => {
    const studentId = Number(req.user.id);
    if (!Number.isSafeInteger(studentId) || studentId <= 0) {
        return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const filePath = path.resolve(__dirname, '..', 'private-uploads', 'vouchers', `voucher_${studentId}.pdf`);
    try {
        const [students] = await pool.query(
            "SELECT id FROM students WHERE id = ? AND SUBSTRING_INDEX(email, '@', 1) = ? LIMIT 1",
            [studentId, req.user.regNo]
        );
        if (!students.length || !fs.existsSync(filePath)) {
            return res.status(404).json({ success: false, message: 'Voucher not found' });
        }
        return res.download(filePath, `voucher_${studentId}.pdf`, (error) => {
            if (error && !res.headersSent) {
                sendInternalError(res, error, 'Download student voucher');
            }
        });
    } catch (error) {
        return sendInternalError(res, error, 'Download student voucher');
    }
};

exports.downloadVoucherFileForAdmin = async (req, res) => {
    const studentId = Number(req.params.studentId);
    if (!Number.isSafeInteger(studentId) || studentId <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid student ID' });
    }

    const filePath = path.resolve(__dirname, '..', 'private-uploads', 'vouchers', `voucher_${studentId}.pdf`);
    try {
        const [students] = await pool.query('SELECT id FROM students WHERE id = ? LIMIT 1', [studentId]);
        if (!students.length || !fs.existsSync(filePath)) {
            return res.status(404).json({ success: false, message: 'Voucher not found' });
        }
        return res.download(filePath, `voucher_${studentId}.pdf`, (error) => {
            if (error && !res.headersSent) {
                sendInternalError(res, error, 'Admin voucher download');
            }
        });
    } catch (error) {
        return sendInternalError(res, error, 'Admin voucher download');
    }
};
