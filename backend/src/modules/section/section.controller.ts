import { Request, Response } from 'express';
import { catchAsync } from '../../app/helper/catchAsync';
import { sendResponse } from '../../app/shared/sendResponse';
import { SectionService } from './section.service';
import httpStatus from 'http-status';
import { IAuthUser } from './section.interface';

const createSection = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IAuthUser;
  const result = await SectionService.createSection(req.body, user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Section created successfully',
    data: result,
  });
});

const getSectionsByCourse = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IAuthUser | undefined;
  const courseId = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;
  const result = await SectionService.getSectionsByCourse(courseId, user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Sections fetched successfully',
    data: result,
  });
});

const updateSection = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IAuthUser;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const result = await SectionService.updateSection(id, req.body, user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Section updated successfully',
    data: result,
  });
});

const deleteSection = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IAuthUser;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const result = await SectionService.deleteSection(id, user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Section deleted successfully',
    data: result,
  });
});

const reorderSections = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IAuthUser;
  const result = await SectionService.reorderSections(req.body, user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Sections reordered successfully',
    data: result,
  });
});

export const SectionController = {
  createSection,
  getSectionsByCourse,
  updateSection,
  deleteSection,
  reorderSections,
};
