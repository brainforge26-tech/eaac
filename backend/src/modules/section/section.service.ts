import { Section } from '@prisma/client';
import prisma from '../../app/shared/prisma';
import ApiError from '../../app/error/ApiError';
import httpStatus from 'http-status';
import { IAuthUser, ICreateSectionReq, IUpdateSectionReq, IReorderSectionsReq } from './section.interface';
import { cloudinaryUpload } from '../../app/config/cloudinary.config';

// ─── Helper guard for Teacher / Admin permission ──────────────────────────────────
async function checkCourseManagePermission(courseId: string, user: IAuthUser) {
  if (user.role === 'ADMIN') {
    return;
  }
  if (user.role === 'TEACHER') {
    const teacher = await prisma.teacher.findFirst({ where: { userId: user.id } });
    if (!teacher) {
      throw new ApiError(httpStatus.FORBIDDEN, 'Teacher profile not found');
    }
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Course not found');
    }
    if (course.teacherId !== teacher.id) {
      throw new ApiError(httpStatus.FORBIDDEN, 'You can only manage sections for your own assigned courses');
    }
    return;
  }
  throw new ApiError(httpStatus.FORBIDDEN, 'Access denied');
}

// ─── createSection ────────────────────────────────────────────────────────────────
const createSection = async (data: ICreateSectionReq, user: IAuthUser): Promise<Section> => {
  await checkCourseManagePermission(data.courseId, user);

  // If order is not provided, calculate max order + 1
  let nextOrder = data.order;
  if (nextOrder === undefined || nextOrder === null) {
    const lastSection = await prisma.section.findFirst({
      where: { courseId: data.courseId },
      orderBy: { order: 'desc' },
    });
    nextOrder = (lastSection?.order ?? -1) + 1;
  }

  return prisma.section.create({
    data: {
      courseId: data.courseId,
      title: data.title,
      order: nextOrder,
    },
    include: {
      lessons: {
        orderBy: { order: 'asc' },
      },
    },
  });
};

// ─── getSectionsByCourse ──────────────────────────────────────────────────────────
const getSectionsByCourse = async (courseId: string, user?: IAuthUser) => {
  // Check if course exists
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Course not found');
  }

  let isEnrolledOrStaff = false;
  if (user) {
    if (user.role === 'ADMIN') {
      isEnrolledOrStaff = true;
    } else if (user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findFirst({ where: { userId: user.id } });
      if (teacher && course.teacherId === teacher.id) {
        isEnrolledOrStaff = true;
      }
    } else if (user.role === 'STUDENT') {
      const enrollment = await prisma.enrollment.findFirst({
        where: { userId: user.id, courseId, enrollmentStatus: 'approved' },
      });
      if (enrollment) {
        isEnrolledOrStaff = true;
      }
    }
  }

  const sections = await prisma.section.findMany({
    where: { courseId },
    orderBy: { order: 'asc' },
    include: {
      lessons: {
        orderBy: { order: 'asc' },
        include: user && user.role === 'STUDENT' ? {
          progressRecords: {
            where: { studentId: user.id },
          },
        } : undefined,
      },
    },
  });

  // If student or guest is not enrolled, hide fileUrl/youtubeUrl for non-preview lessons
  if (!isEnrolledOrStaff) {
    return sections.map((section) => ({
      ...section,
      lessons: section.lessons.map((lesson) => {
        if (lesson.isPreview) {
          return lesson;
        }
        return {
          ...lesson,
          fileUrl: null,
          publicId: null,
          youtubeUrl: null,
        };
      }),
    }));
  }

  return sections;
};

// ─── updateSection ────────────────────────────────────────────────────────────────
const updateSection = async (
  sectionId: string,
  data: IUpdateSectionReq,
  user: IAuthUser,
): Promise<Section> => {
  const section = await prisma.section.findUnique({ where: { id: sectionId } });
  if (!section) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Section not found');
  }
  await checkCourseManagePermission(section.courseId, user);

  return prisma.section.update({
    where: { id: sectionId },
    data: {
      ...(data.title ? { title: data.title } : {}),
      ...(data.order !== undefined ? { order: data.order } : {}),
    },
    include: {
      lessons: {
        orderBy: { order: 'asc' },
      },
    },
  });
};

// ─── deleteSection ────────────────────────────────────────────────────────────────
const deleteSection = async (sectionId: string, user: IAuthUser): Promise<Section> => {
  const section = await prisma.section.findUnique({
    where: { id: sectionId },
    include: { lessons: true },
  });
  if (!section) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Section not found');
  }
  await checkCourseManagePermission(section.courseId, user);

  // Clean up Cloudinary assets associated with lessons in this section
  for (const lesson of section.lessons) {
    if (lesson.publicId) {
      try {
        const resourceType = lesson.lessonType === 'VIDEO' && lesson.videoSource === 'UPLOAD' ? 'video' : 'raw';
        await cloudinaryUpload.uploader.destroy(lesson.publicId, { resource_type: resourceType });
      } catch (err) {
        console.error(`Failed to destroy Cloudinary asset ${lesson.publicId}:`, err);
      }
    }
  }

  return prisma.section.delete({ where: { id: sectionId } });
};

// ─── reorderSections ──────────────────────────────────────────────────────────────
const reorderSections = async (
  data: IReorderSectionsReq,
  user: IAuthUser,
): Promise<{ count: number }> => {
  if (!data.sections || data.sections.length === 0) {
    return { count: 0 };
  }

  // Permission check using first section
  const firstSection = await prisma.section.findUnique({
    where: { id: data.sections[0].id },
  });
  if (!firstSection) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Section not found');
  }
  await checkCourseManagePermission(firstSection.courseId, user);

  // Update in transaction
  await prisma.$transaction(
    data.sections.map((item) =>
      prisma.section.update({
        where: { id: item.id },
        data: { order: item.order },
      }),
    ),
  );

  return { count: data.sections.length };
};

export const SectionService = {
  createSection,
  getSectionsByCourse,
  updateSection,
  deleteSection,
  reorderSections,
};
