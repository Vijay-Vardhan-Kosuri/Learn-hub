import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { env } from '../config/env';
import { BadRequestError } from '../utils/errors';

const subdirs = ['thumbnails', 'videos', 'resources'];
for (const dir of subdirs) {
  const fullPath = path.join(env.uploadDir, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
}

function createDiskStorage(folder: 'thumbnails' | 'videos' | 'resources') {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, path.join(env.uploadDir, folder));
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
      cb(null, safeName);
    },
  });
}

export const uploadThumbnail = multer({
  storage: createDiskStorage('thumbnails'),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new BadRequestError('Only JPEG, PNG, WEBP, or SVG thumbnails are allowed.'));
    }
    cb(null, true);
  },
});

export const uploadVideo = multer({
  storage: createDiskStorage('videos'),
  limits: { fileSize: env.maxFileSizeMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['video/mp4', 'video/webm', 'video/ogg'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new BadRequestError('Only MP4, WebM, or OGG video files are allowed.'));
    }
    cb(null, true);
  },
});

export const uploadResource = multer({
  storage: createDiskStorage('resources'),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'application/pdf',
      'text/plain',
      'text/markdown',
      'application/zip',
      'application/json',
    ];
    if (!allowed.includes(file.mimetype)) {
      return cb(new BadRequestError('Unsupported resource file format.'));
    }
    cb(null, true);
  },
});
