import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
const uploadsDir = path.resolve(process.cwd(), uploadDir);
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// 图片限制 5MB，音视频限制 50MB
const maxImageSize = parseInt(process.env.MAX_FILE_SIZE || '5242880');
const maxMediaSize = 100 * 1024 * 1024;

// 允许的文件类型 - 按大类前缀匹配
const getMediaType = (mimetype: string): 'image' | 'video' | 'audio' | null => {
  if (mimetype.startsWith('image/')) return 'image';
  if (mimetype.startsWith('video/')) return 'video';
  if (mimetype.startsWith('audio/')) return 'audio';
  return null;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const category = getMediaType(file.mimetype) || 'file';
    cb(null, category + '-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req: any, file: any, cb: any) => {
  if (getMediaType(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件类型，仅支持图片、音频和视频'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: maxMediaSize
  }
});

// 媒体上传路由（支持图片、音频、视频）
router.post('/media', authenticateToken, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有上传文件' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const category = getMediaType(req.file.mimetype) || 'file';

    res.json({
      success: true,
      url: fileUrl,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
      type: category
    });
  } catch (error) {
    res.status(500).json({ error: '上传失败' });
  }
});

// 图片上传路由（保留兼容）
router.post('/image', authenticateToken, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有上传文件' });
    }

    if (!req.file.mimetype.startsWith('image/')) {
      return res.status(400).json({ error: '该接口仅支持图片上传' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    res.json({
      success: true,
      url: imageUrl,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
      type: 'image'
    });
  } catch (error) {
    res.status(500).json({ error: '上传失败' });
  }
});

// 错误处理
router.use((error: any, req: any, res: any, next: any) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      const sizeMB = Math.round(maxMediaSize / 1024 / 1024);
      return res.status(400).json({ error: `文件大小不能超过${sizeMB}MB` });
    }
    return res.status(400).json({ error: error.message });
  }

  if (error.message.includes('不支持的文件类型')) {
    return res.status(400).json({ error: error.message });
  }

  res.status(500).json({ error: '上传失败' });
});

export default router;
