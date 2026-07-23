import express from 'express';
import { UploadController } from './upload.controller';
import auth from '../../app/middleWares/auth';
import { Role } from "@prisma/client";
import { multerUpload } from '../../app/config/multer-config';

const router = express.Router();

router.post(
  '/',
  auth(Role.ADMIN, Role.STUDENT, Role.TEACHER),
  multerUpload.array('images', 10),
  UploadController.uploadImages
);

export const UploadRoutes = router;
