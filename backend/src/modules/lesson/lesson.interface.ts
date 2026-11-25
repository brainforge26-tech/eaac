import { LessonType, VideoSource } from '@prisma/client';

export type IAuthUser = {
  id: string;
  role: string;
};

export type ICreateLessonReq = {
  sectionId: string;
  title: string;
  description?: string;
  lessonType: LessonType;
  videoSource?: VideoSource;
  youtubeUrl?: string;
  fileUrl?: string;
  duration?: number;
  order?: number;
  isPreview?: boolean;
  isDownloadable?: boolean;
};

export type IUpdateLessonReq = {
  title?: string;
  description?: string;
  youtubeUrl?: string;
  fileUrl?: string;
  duration?: number;
  order?: number;
  isPreview?: boolean;
  isDownloadable?: boolean;
};

export type IReorderLessonsReq = {
  lessons: { id: string; order: number }[];
};
