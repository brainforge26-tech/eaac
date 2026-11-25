import { Lesson, LessonType, VideoSource } from '@prisma/client';
import { Request } from 'express';
import { Readable } from 'stream';
import prisma from '../../app/shared/prisma';
import ApiError from '../../app/error/ApiError';
import httpStatus from 'http-status';
import { cloudinaryUpload } from '../../app/config/cloudinary.config';
import { IAuthUser, IUpdateLessonReq, IReorderLessonsReq } from './lesson.interface';
import { LessonValidation } from './lesson.validation';

// ─── Extract YouTube Video ID ──────────────────────────────────────────────────
function extractYouTubeId(url: string): string | null {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

// ─── Helper guard for Course Manage Permission ─────────────────────────────────
async function checkSectionManagePermission(sectionId: string, user: IAuthUser) {
  const section = await prisma.section.findUnique({
    where: { id: sectionId },
    include: { course: true },
  });
  if (!section) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Section not found');
  }

  if (user.role === 'ADMIN') {
    return section;
  }
  if (user.role === 'TEACHER') {
    const teacher = await prisma.teacher.findFirst({ where: { userId: user.id } });
    if (!teacher) {
      throw new ApiError(httpStatus.FORBIDDEN, 'Teacher profile not found');
    }
    if (section.course.teacherId !== teacher.id) {
      throw new ApiError(
        httpStatus.FORBIDDEN,
        'You can only manage lessons for your own assigned courses',
      );
    }
    return section;
  }
  throw new ApiError(httpStatus.FORBIDDEN, 'Access denied');
}

interface UploadResult {
  secureUrl: string;
  publicId: string;
  duration?: number;
  thumbnail?: string;
}

// ─── Upload Buffer to Cloudinary ───────────────────────────────────────────────
function uploadBufferToCloudinary(
  buffer: Buffer,
  originalName: string,
  resourceType: 'raw' | 'video',
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const baseName = originalName.replace(/\.[^.]+$/, '');
    const sanitized = baseName.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
    const folder = resourceType === 'video' ? 'eaac/lessons/video' : 'eaac/lessons/pdf';

    const uploadOptions: any = {
      folder,
      resource_type: resourceType,
      public_id: sanitized,
      type: 'upload',
      access_mode: 'public',
    };

    if (resourceType === 'raw') {
      uploadOptions.format = 'pdf';
    }

    const uploadStream = cloudinaryUpload.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error || !result) {
          reject(
            new ApiError(
              httpStatus.INTERNAL_SERVER_ERROR,
              error?.message ?? 'Cloudinary upload failed',
            ),
          );
          return;
        }

        let thumbnail: string | undefined = undefined;
        if (resourceType === 'video') {
          // Cloudinary video thumbnail URL creation
          thumbnail = result.secure_url.replace(/\.[^.]+$/, '.jpg');
        }

        resolve({
          secureUrl: result.secure_url,
          publicId: result.public_id,
          duration: result.duration ? Math.round(result.duration) : undefined,
          thumbnail,
        });
      },
    );

    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
}

// ─── createLesson ──────────────────────────────────────────────────────────────
const createLesson = async (req: Request): Promise<Lesson> => {
  const user = req.user as IAuthUser;
  const {
    sectionId,
    title,
    description,
    lessonType,
    videoSource,
    youtubeUrl,
    fileUrl: externalFileUrl,
    duration,
    order,
    isPreview,
    isDownloadable,
  } = req.body;

  const parsedIsPreview = isPreview === true || isPreview === 'true';
  const parsedIsDownloadable = isDownloadable === undefined ? true : (isDownloadable === true || isDownloadable === 'true');
  const parsedDuration = duration ? Number(duration) : undefined;
  const parsedOrder = order !== undefined && order !== null && order !== '' ? Number(order) : undefined;

  await checkSectionManagePermission(sectionId, user);

  let fileUrl: string | undefined;
  let publicId: string | undefined;
  let computedDuration: number | undefined = parsedDuration;
  let thumbnail: string | undefined;
  let finalVideoSource: VideoSource | undefined = videoSource;

  const multerFile = req.file as { buffer?: Buffer; originalname?: string; mimetype?: string } | undefined;

  // Handle Lesson Type logic
  if (lessonType === 'PDF') {
    if (multerFile?.buffer) {
      const uploaded = await uploadBufferToCloudinary(
        multerFile.buffer,
        multerFile.originalname ?? 'lesson.pdf',
        'raw',
      );
      fileUrl = uploaded.secureUrl;
      publicId = uploaded.publicId;
    } else if (externalFileUrl) {
      fileUrl = externalFileUrl;
    } else {
      throw new ApiError(httpStatus.BAD_REQUEST, 'PDF file or external PDF URL is required for PDF lesson');
    }
    finalVideoSource = undefined;
  } else if (lessonType === 'VIDEO') {
    if (!videoSource) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'videoSource (UPLOAD or YOUTUBE) is required for VIDEO lesson');
    }

    if (videoSource === 'UPLOAD') {
      if (!multerFile?.buffer) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Video file is required for UPLOAD video lesson');
      }
      const uploaded = await uploadBufferToCloudinary(
        multerFile.buffer,
        multerFile.originalname ?? 'lesson.mp4',
        'video',
      );
      fileUrl = uploaded.secureUrl;
      publicId = uploaded.publicId;
      computedDuration = uploaded.duration ?? parsedDuration ?? 0;
      thumbnail = uploaded.thumbnail;
    } else if (videoSource === 'YOUTUBE') {
      if (!youtubeUrl || !LessonValidation.isValidYouTubeUrl(youtubeUrl)) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Valid YouTube URL is required');
      }
      const videoId = extractYouTubeId(youtubeUrl);
      if (videoId) {
        thumbnail = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
      }
    }
  }

  // Calculate order if not provided
  let nextOrder = parsedOrder;
  if (nextOrder === undefined) {
    const lastLesson = await prisma.lesson.findFirst({
      where: { sectionId },
      orderBy: { order: 'desc' },
    });
    nextOrder = (lastLesson?.order ?? -1) + 1;
  }

  return prisma.lesson.create({
    data: {
      sectionId,
      title,
      description: description ?? null,
      lessonType: lessonType as LessonType,
      videoSource: finalVideoSource as VideoSource | null,
      fileUrl: fileUrl ?? null,
      publicId: publicId ?? null,
      youtubeUrl: youtubeUrl ?? null,
      thumbnail: thumbnail ?? null,
      duration: computedDuration ?? 0,
      order: nextOrder,
      isPreview: parsedIsPreview,
      isDownloadable: parsedIsDownloadable,
      createdBy: user.id,
    },
  });
};

// ─── getLessonById ─────────────────────────────────────────────────────────────
const getLessonById = async (id: string, user?: IAuthUser): Promise<Lesson> => {
  const lesson = await prisma.lesson.findUnique({
    where: { id },
    include: {
      section: {
        include: {
          course: true,
        },
      },
    },
  });
  if (!lesson) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Lesson not found');
  }

  let isEnrolledOrStaff = false;
  if (user) {
    if (user.role === 'ADMIN') {
      isEnrolledOrStaff = true;
    } else if (user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findFirst({ where: { userId: user.id } });
      if (teacher && lesson.section.course.teacherId === teacher.id) {
        isEnrolledOrStaff = true;
      }
    } else if (user.role === 'STUDENT') {
      const enrollment = await prisma.enrollment.findFirst({
        where: {
          userId: user.id,
          courseId: lesson.section.courseId,
          enrollmentStatus: 'approved',
        },
      });
      if (enrollment) {
        isEnrolledOrStaff = true;
      }
    }
  }

  if (!isEnrolledOrStaff && !lesson.isPreview) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Access denied. Please enroll in this course to view this lesson');
  }

  return lesson;
};

// ─── updateLesson ─────────────────────────────────────────────────────────────
const updateLesson = async (req: Request): Promise<Lesson> => {
  const user = req.user as IAuthUser;
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const body = req.body as IUpdateLessonReq;

  const existingLesson = await prisma.lesson.findUnique({
    where: { id },
    include: { section: true },
  });
  if (!existingLesson) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Lesson not found');
  }

  await checkSectionManagePermission(existingLesson.sectionId, user);

  const multerFile = req.file as { buffer?: Buffer; originalname?: string } | undefined;
  const updateData: any = {};

  if (body.title !== undefined) updateData.title = body.title;
  if (body.description !== undefined) updateData.description = body.description;
  if (body.duration !== undefined) updateData.duration = Number(body.duration);
  if (body.order !== undefined) updateData.order = Number(body.order);
  if (body.isPreview !== undefined) updateData.isPreview = body.isPreview === true || (body as any).isPreview === 'true';
  if (body.isDownloadable !== undefined) updateData.isDownloadable = body.isDownloadable === true || (body as any).isDownloadable === 'true';
  if (body.fileUrl !== undefined && existingLesson.lessonType === 'PDF' && !multerFile?.buffer) {
    updateData.fileUrl = body.fileUrl;
  }

  // If a new file is uploaded, replace existing Cloudinary resource
  if (multerFile?.buffer) {
    if (existingLesson.publicId) {
      const oldResourceType =
        existingLesson.lessonType === 'VIDEO' && existingLesson.videoSource === 'UPLOAD'
          ? 'video'
          : 'raw';
      try {
        await cloudinaryUpload.uploader.destroy(existingLesson.publicId, {
          resource_type: oldResourceType,
        });
      } catch (err) {
        console.error(`Failed to destroy Cloudinary asset ${existingLesson.publicId}:`, err);
      }
    }

    const resourceType = existingLesson.lessonType === 'VIDEO' ? 'video' : 'raw';
    const uploaded = await uploadBufferToCloudinary(
      multerFile.buffer,
      multerFile.originalname ?? 'updated_lesson',
      resourceType,
    );
    updateData.fileUrl = uploaded.secureUrl;
    updateData.publicId = uploaded.publicId;
    if (uploaded.duration) updateData.duration = uploaded.duration;
    if (uploaded.thumbnail) updateData.thumbnail = uploaded.thumbnail;
  }

  // If YouTube URL is updated
  if (body.youtubeUrl !== undefined && existingLesson.lessonType === 'VIDEO') {
    if (body.youtubeUrl && !LessonValidation.isValidYouTubeUrl(body.youtubeUrl)) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid YouTube URL format');
    }
    updateData.youtubeUrl = body.youtubeUrl;
    const videoId = body.youtubeUrl ? extractYouTubeId(body.youtubeUrl) : null;
    if (videoId) {
      updateData.thumbnail = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }
  }

  return prisma.lesson.update({
    where: { id },
    data: updateData,
  });
};

// ─── deleteLesson ─────────────────────────────────────────────────────────────
const deleteLesson = async (id: string, user: IAuthUser): Promise<Lesson> => {
  const lesson = await prisma.lesson.findUnique({
    where: { id },
    include: { section: true },
  });
  if (!lesson) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Lesson not found');
  }

  await checkSectionManagePermission(lesson.sectionId, user);

  // Delete Cloudinary asset if present
  if (lesson.publicId) {
    const resourceType =
      lesson.lessonType === 'VIDEO' && lesson.videoSource === 'UPLOAD' ? 'video' : 'raw';
    try {
      await cloudinaryUpload.uploader.destroy(lesson.publicId, {
        resource_type: resourceType,
      });
    } catch (err) {
      console.error(`Failed to destroy Cloudinary asset ${lesson.publicId}:`, err);
    }
  }

  return prisma.lesson.delete({ where: { id } });
};

// ─── reorderLessons ───────────────────────────────────────────────────────────
const reorderLessons = async (
  data: IReorderLessonsReq,
  user: IAuthUser,
): Promise<{ count: number }> => {
  if (!data.lessons || data.lessons.length === 0) {
    return { count: 0 };
  }

  const firstLesson = await prisma.lesson.findUnique({
    where: { id: data.lessons[0].id },
  });
  if (!firstLesson) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Lesson not found');
  }

  await checkSectionManagePermission(firstLesson.sectionId, user);

  await prisma.$transaction(
    data.lessons.map((item) =>
      prisma.lesson.update({
        where: { id: item.id },
        data: { order: item.order },
      }),
    ),
  );

  return { count: data.lessons.length };
};

export const LessonService = {
  createLesson,
  getLessonById,
  updateLesson,
  deleteLesson,
  reorderLessons,
};
