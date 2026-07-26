import { catchAsync } from '../../app/helper/catchAsync';
import { sendResponse } from '../../app/shared/sendResponse';
import { HomeSettingsService } from './homeSettings.service';
import httpStatus from 'http-status';

const getHomeSettings = catchAsync(async (req, res) => {
  const result = await HomeSettingsService.getHomeSettingsFromDb();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Home settings retrieved successfully',
    data: result,
  });
});

const updateHomeSettings = catchAsync(async (req, res) => {
  const result = await HomeSettingsService.updateHomeSettingsInDb(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Home settings updated successfully',
    data: result,
  });
});

export const HomeSettingsController = {
  getHomeSettings,
  updateHomeSettings,
};
