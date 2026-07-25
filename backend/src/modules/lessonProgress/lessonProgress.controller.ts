import { Request, Response } from 'express';
import { catchAsync } from '../../app/helper/catchAsync';
import { sendResponse } from '../../app/shared/sendResponse';
import { LessonProgressService } from './lessonProgress.service';
import httpStatus from 'http-status';

const toggleLessonProgress = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as { id: string; role: string };
  const lessonId = Array.isArray(req.params.lessonId) ? req.params.lessonId[0] : req.params.lessonId;
  const result = await LessonProgressService.toggleLessonProgress(lessonId, user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Lesson progress updated successfully',
    data: result,
  });
});

const updateWatchPosition = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as { id: string; role: string };
  const lessonId = Array.isArray(req.params.lessonId) ? req.params.lessonId[0] : req.params.lessonId;
  const { position } = req.body;
  const result = await LessonProgressService.updateWatchPosition(lessonId, Number(position), user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Watch position updated successfully',
    data: result,
  });
});

const getCourseProgress = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as { id: string; role: string };
  const courseId = Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId;
  const result = await LessonProgressService.getCourseProgress(courseId, user);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Course progress fetched successfully',
    data: result,
  });
});

export const LessonProgressController = {
  toggleLessonProgress,
  updateWatchPosition,
  getCourseProgress,
};
