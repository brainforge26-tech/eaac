import { catchAsync } from '../../app/helper/catchAsync';
import { sendResponse } from '../../app/shared/sendResponse';
import { UploadService } from './upload.service';
import httpStatus from 'http-status';

const uploadImages = catchAsync(async (req, res) => {
  const result = await UploadService.uploadImages(req as any);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Images uploaded successfully',
    data: result,
  });
});

export const UploadController = {
  uploadImages,
};
