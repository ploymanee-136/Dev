const router = require('express').Router();
const multer = require('multer');
const path = require('path')
const fs = require("fs")
const uploadctrl = require('../controllers/uploadController')
const auth = require("../middleware/authMiddleware")

// set up storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, "../uploads")
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir)
        }
        cb(null, uploadDir)
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

// 1. เพิ่มขีดจำกัด 10MB ที่นี่
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// 2. ปรับ Route ให้ดักจับ Multer Error ได้
router.post("/file", auth("evaluatee"), (req, res, next) => {
    upload.single("file")(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ message: "ไฟล์มีขนาดใหญ่เกินกำหนด (สูงสุด 10MB)" });
            }
            return res.status(400).json({ message: err.message });
        } else if (err) {
            return res.status(500).json({ message: "เกิดข้อผิดพลาดในการอัปโหลด" });
        }
        next();
    });
}, uploadctrl.uploadcontroller);

router.delete("/file/:id", auth("evaluatee"), uploadctrl.deleteController)

module.exports = router;