export interface IContactMessage {
  id?: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  isRead?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IContactMessageFilters {
  searchTerm?: string;
  isRead?: boolean;
}
