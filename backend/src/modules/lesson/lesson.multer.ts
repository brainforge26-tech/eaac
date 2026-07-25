import multer from 'multer';

const lessonFileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
): void => {
  const allowedMimes = [
    'application/pdf',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'video/x-matroska',
    'video/avi',
  ];

  if (allowedMimes.includes(file.mimetype) || file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and supported video files are allowed'));
  }
};

export const lessonFileUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter: lessonFileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB max for video/pdf uploads
    files: 1,
  },
});
