import { apiGet, apiPatch, apiDelete, apiFetchFormData, apiPost, ApiResponse } from "./api";
import { ServerLesson } from "./sections";

export async function getLessonById(id: string): Promise<ApiResponse<ServerLesson>> {
  return apiGet<ServerLesson>(`/lessons/${id}`);
}

export async function createLesson(formData: FormData): Promise<ApiResponse<ServerLesson>> {
  return apiFetchFormData<ServerLesson>("/lessons", "POST", formData);
}

export async function updateLesson(id: string, formData: FormData): Promise<ApiResponse<ServerLesson>> {
  return apiFetchFormData<ServerLesson>(`/lessons/${id}`, "PATCH", formData);
}

export async function deleteLesson(id: string): Promise<ApiResponse<ServerLesson>> {
  return apiDelete<ServerLesson>(`/lessons/${id}`);
}

export async function reorderLessons(lessons: { id: string; order: number }[]): Promise<ApiResponse<{ count: number }>> {
  return apiPatch<{ count: number }>("/lessons/reorder", { lessons });
}

// ─── Lesson Progress APIs ──────────────────────────────────────────────────
export interface ServerCourseProgress {
  totalLessons: number;
  completedCount: number;
  percentage: number;
  completedLessonIds: string[];
}

export async function toggleLessonProgress(lessonId: string): Promise<ApiResponse<{ isCompleted: boolean }>> {
  return apiPost<{ isCompleted: boolean }>(`/lesson-progress/toggle/${lessonId}`, {});
}

export async function updateWatchPosition(lessonId: string, position: number): Promise<ApiResponse<{ lastWatchedPosition: number }>> {
  return apiPost<{ lastWatchedPosition: number }>(`/lesson-progress/position/${lessonId}`, { position });
}

export async function getCourseProgress(courseId: string): Promise<ApiResponse<ServerCourseProgress>> {
  return apiGet<ServerCourseProgress>(`/lesson-progress/course/${courseId}`);
}
