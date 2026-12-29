const express=require('express')
const { getStudents,getStudentsById,createStudent,LoginStudent, uploadImage, changePassword,uploadVoucherImage } = require('../controllers/Students')
const { studentValidation, validationresult } = require('../middlewares/auth')
const { Login } = require('../controllers/Login')
const { Applyvoucher, checkstatus, downloadVoucher, downloadVoucherFile } = require('../controllers/Voucher')
const Router=express.Router()
const path=require('path')
const multer=require('multer')
const { Auth } = require('../middlewares/authentiaction')
const { requireRole } = require('../middlewares/authentiaction')
const { getAllStops, AssignedStudentRoute } = require('../controllers/Drivers')
const profileUploadDirectory = path.join(__dirname, '..', 'uploads', 'profiles');
const voucherUploadDirectory = path.join(__dirname, '..', 'private-uploads', 'vouchers');
const profileStorage = multer.diskStorage({
    destination: profileUploadDirectory,
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

const voucherStorage = multer.diskStorage({
    destination: voucherUploadDirectory,
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});
const profileUpload = multer({ storage: profileStorage });
const voucherUpload = multer({ storage: voucherStorage });

Router.post('/createStudent',studentValidation,validationresult,createStudent)
Router.post('/loginStudent',Login)
Router.use(Auth, requireRole('student'))
Router.get('/getStudents',getStudents)
Router.get('/get/:id',getStudentsById)
Router.put("/uploadImage/:id", profileUpload.single("image"), uploadImage)
Router.put('/changepassword/:userId', changePassword)
Router.post('/voucherRequest', Applyvoucher)
Router.get('/checkStatus/:RegNo',checkstatus)
Router.get('/checkAppliedVoucherStatus/:storedRegNo',require('../controllers/Voucher').CheckAppliedvoucherStatus)
Router.get('/getallStops',getAllStops)
Router.get('/assignedStudentRoute/:student_id',AssignedStudentRoute)
Router.put("/uploadVoucherImage/:id", voucherUpload.single("image"), uploadVoucherImage)
Router.put('/UpdatesemesterForVoucher/:storedRegNo',require('../controllers/Voucher').UpdatesemesterinVoucher)
Router.post('/downloadVoucher',downloadVoucher)
Router.get('/downloadVoucherFile',downloadVoucherFile)
module.exports=Router