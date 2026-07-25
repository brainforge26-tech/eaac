export type IAuthUser = {
  id: string;
  role: string;
};

export type ICreateSectionReq = {
  courseId: string;
  title: string;
  order?: number;
};

export type IUpdateSectionReq = {
  title?: string;
  order?: number;
};

export type IReorderSectionsReq = {
  sections: { id: string; order: number }[];
};
