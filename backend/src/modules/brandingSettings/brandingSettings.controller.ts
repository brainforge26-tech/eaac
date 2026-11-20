import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { catchAsync } from '../../app/helper/catchAsync';
import { sendResponse } from '../../app/shared/sendResponse';
import { BrandingSettingsService } from './brandingSettings.service';

const getBrandingSettings = catchAsync(async (req: Request, res: Response) => {
  const result = await BrandingSettingsService.getBrandingSettingsFromDb();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Branding settings retrieved successfully',
    data: result,
  });
});

const updateBrandingSettings = catchAsync(async (req: Request, res: Response) => {
  const result = await BrandingSettingsService.updateBrandingSettingsInDb(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Branding settings updated successfully',
    data: result,
  });
});

const resetBrandingSettings = catchAsync(async (req: Request, res: Response) => {
  const result = await BrandingSettingsService.resetBrandingSettingsInDb();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Branding settings reset to defaults successfully',
    data: result,
  });
});

export const BrandingSettingsController = {
  getBrandingSettings,
  updateBrandingSettings,
  resetBrandingSettings,
};
