export interface IHomeSettings {
  id?: string;
  aboutTitle: string;
  aboutSubtitle?: string | null;
  aboutDescription: string;
  mission?: string | null;
  vision?: string | null;
  youtubeUrl: string;
  videoThumbnail?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUpdateHomeSettingsPayload {
  aboutTitle?: string;
  aboutSubtitle?: string;
  aboutDescription?: string;
  mission?: string;
  vision?: string;
  youtubeUrl?: string;
  videoThumbnail?: string;
}
