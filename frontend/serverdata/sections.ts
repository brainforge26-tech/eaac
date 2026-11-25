import { apiGet, apiPost, apiPatch, apiDelete, ApiResponse } from "./api";

export interface ServerLesson {
  id: string;
  sectionId: string;
  title: string;
  description?: string | null;
  lessonType: "PDF" | "VIDEO";
  videoSource?: "UPLOAD" | "YOUTUBE" | null;
  fileUrl?: string | null;
  publicId?: string | null;
  youtubeUrl?: string | null;
  thumbnail?: string | null;
  duration?: number | null;
  order: number;
  isPreview: boolean;
  isDownloadable?: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  progressRecords?: {
    id: string;
    studentId: string;
    lessonId: string;
    isCompleted: boolean;
    lastWatchedPosition: number;
    completedAt?: string | null;
  }[];
}

export interface ServerSection {
  id: string;
  courseId: string;
  title: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  lessons: ServerLesson[];
}

export async function getSectionsByCourse(courseId: string): Promise<ApiResponse<ServerSection[]>> {
  return apiGet<ServerSection[]>(`/sections/course/${courseId}`);
}

export async function createSection(data: { courseId: string; title: string; order?: number }): Promise<ApiResponse<ServerSection>> {
  return apiPost<ServerSection>("/sections", data);
}

export async function updateSection(id: string, data: { title?: string; order?: number }): Promise<ApiResponse<ServerSection>> {
  return apiPatch<ServerSection>(`/sections/${id}`, data);
}

export async function deleteSection(id: string): Promise<ApiResponse<ServerSection>> {
  return apiDelete<ServerSection>(`/sections/${id}`);
}

export async function reorderSections(sections: { id: string; order: number }[]): Promise<ApiResponse<{ count: number }>> {
  return apiPatch<{ count: number }>("/sections/reorder", { sections });
}
