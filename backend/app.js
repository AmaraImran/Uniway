require('dotenv').config();
if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
  console.error('JWT_SECRET is required. Set it in the backend environment before starting the server.');
  process.exit(1);
}

const express=require('express')
const cors = require('cors');
const app=express()
const isProduction = process.env.NODE_ENV === 'production';
const corsOrigin = process.env.CORS_ORIGIN || (isProduction ? '' : 'http://localhost:8081');
if (isProduction && (!corsOrigin.trim() || corsOrigin.trim() === '*')) {
  console.error('CORS_ORIGIN must be set to a specific origin in production.');
  process.exit(1);
}
app.use(cors({
  origin: corsOrigin,
  credentials: true
}));

const path=require('path')
const fs=require('fs')
const pool = require('./config/db')
app.use('/uploads/profiles', express.static(path.join(__dirname, 'uploads/profiles')));
app.get('/uploads/:filename', async (req, res) => {
    const filename = path.basename(req.params.filename);
    if (filename !== req.params.filename) {
        return res.status(404).end();
    }

    try {
        const [profiles] = await pool.query(
            "SELECT id FROM students WHERE SUBSTRING_INDEX(profile_url, '/', -1) = ? LIMIT 1",
            [filename]
        );
        if (!profiles.length) {
            return res.status(404).end();
        }
        const imagePath = path.join(__dirname, 'private-uploads', 'legacy-uploads', filename);
        if (!fs.existsSync(imagePath)) {
            return res.status(404).end();
        }
        return res.sendFile(imagePath);
    } catch (error) {
        console.error('Profile image lookup failed:', error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.use(express.json())
app.use(express.urlencoded({ extended: true }));
const morgan=require('morgan')
app.use(morgan('dev'))
app.use('/api/student',require('./routes/StudentRoutes'))
app.use('/api/admin',require('./routes/AdminRoutes'))
app.use('/api/driver',require('./routes/driverroutes'))

app.get('/',(req,res)=>{
    res.json({success:true})
})
app.get('/health',(req,res)=>{
    res.status(200).json({status:'ok'})
})
app.use((error, req, res, next) => {
    console.error('Unhandled request error:', error);
    if (res.headersSent) {
        return next(error);
    }
    return res.status(500).json({ success: false, message: 'Internal server error' });
});
const port=Number(process.env.PORT || 3000)
pool.query('SELECT 1').then(()=>{
    app.listen(port)
}).catch((error)=>{
    console.error('Database connection failed:', error.message)
})
