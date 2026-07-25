import prisma from '../../app/shared/prisma';
import ApiError from '../../app/error/ApiError';
import httpStatus from 'http-status';

type AuthUser = { id: string; role: string };

const toggleLessonProgress = async (lessonId: string, user: AuthUser) => {
  if (user.role !== 'STUDENT' && user.role !== 'ADMIN') {
    throw new ApiError(httpStatus.FORBIDDEN, 'Only students can track lesson progress');
  }

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { section: true },
  });
  if (!lesson) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Lesson not found');
  }

  // Ensure student is enrolled in course
  if (user.role === 'STUDENT') {
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        userId: user.id,
        courseId: lesson.section.courseId,
        enrollmentStatus: 'approved',
      },
    });
    if (!enrollment) {
      throw new ApiError(httpStatus.FORBIDDEN, 'You must be enrolled in this course to mark progress');
    }
  }

  const existingProgress = await prisma.lessonProgress.findUnique({
    where: {
      studentId_lessonId: {
        studentId: user.id,
        lessonId,
      },
    },
  });

  if (existingProgress) {
    const updated = await prisma.lessonProgress.update({
      where: { id: existingProgress.id },
      data: {
        isCompleted: !existingProgress.isCompleted,
        completedAt: !existingProgress.isCompleted ? new Date() : null,
      },
    });
    return updated;
  }

  const created = await prisma.lessonProgress.create({
    data: {
      studentId: user.id,
      lessonId,
      isCompleted: true,
      completedAt: new Date(),
    },
  });
  return created;
};

const updateWatchPosition = async (lessonId: string, position: number, user: AuthUser) => {
  const existingProgress = await prisma.lessonProgress.findUnique({
    where: {
      studentId_lessonId: {
        studentId: user.id,
        lessonId,
      },
    },
  });

  if (existingProgress) {
    return prisma.lessonProgress.update({
      where: { id: existingProgress.id },
      data: { lastWatchedPosition: position },
    });
  }

  return prisma.lessonProgress.create({
    data: {
      studentId: user.id,
      lessonId,
      lastWatchedPosition: position,
      isCompleted: false,
    },
  });
};

const getCourseProgress = async (courseId: string, user: AuthUser) => {
  const sections = await prisma.section.findMany({
    where: { courseId },
    include: {
      lessons: { select: { id: true } },
    },
  });

  const totalLessons = sections.reduce((acc, s) => acc + s.lessons.length, 0);
  const lessonIds = sections.flatMap((s) => s.lessons.map((l) => l.id));

  const completedRecords = await prisma.lessonProgress.findMany({
    where: {
      studentId: user.id,
      lessonId: { in: lessonIds },
      isCompleted: true,
    },
  });

  const completedCount = completedRecords.length;
  const percentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return {
    totalLessons,
    completedCount,
    percentage,
    completedLessonIds: completedRecords.map((r) => r.lessonId),
  };
};

export const LessonProgressService = {
  toggleLessonProgress,
  updateWatchPosition,
  getCourseProgress,
};
