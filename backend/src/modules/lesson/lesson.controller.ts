import { Request, Response } from 'express';
import { catchAsync } from '../../app/helper/catchAsync';
import { sendResponse } from '../../app/shared/sendResponse';
import { LessonService } from './lesson.service';
import httpStatus from 'http-status';
import { IAuthUser } from './lesson.interface';

const createLesson = catchAsync(async (req: Request, res: Response) => {
  const result = await LessonService.createLesson(req);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Lesson created successfully',
    data: result,
  });
});

const getLessonById = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IAuthUser | undefined;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const result = await LessonService.getLessonById(id, user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Lesson fetched successfully',
    data: result,
  });
});

const updateLesson = catchAsync(async (req: Request, res: Response) => {
  const result = await LessonService.updateLesson(req);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Lesson updated successfully',
    data: result,
  });
});

const deleteLesson = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IAuthUser;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const result = await LessonService.deleteLesson(id, user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Lesson deleted successfully',
    data: result,
  });
});

const reorderLessons = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IAuthUser;
  const result = await LessonService.reorderLessons(req.body, user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Lessons reordered successfully',
    data: result,
  });
});

export const LessonController = {
  createLesson,
  getLessonById,
  updateLesson,
  deleteLesson,
  reorderLessons,
};
