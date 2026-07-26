import prisma from '../../app/shared/prisma';
import { IUpdateHomeSettingsPayload } from './homeSettings.interface';

const getHomeSettingsFromDb = async () => {
  let settings = await prisma.homeSettings.findFirst();

  if (!settings) {
    settings = await prisma.homeSettings.create({
      data: {
        aboutTitle: 'আমাদের সম্পর্কে — ডিওএইচএস কোচিং সেন্টার',
        aboutSubtitle: 'আমাদের উদ্দেশ্য, লক্ষ্য ও শিক্ষার গুণগত মান',
        aboutDescription:
          'ডিওএইচএস কোচিং সেন্টার বাংলাদেশের অন্যতম অগ্রগামী ও নির্ভরযোগ্য শিক্ষা প্রতিষ্ঠান। বিগত এক দশক ধরে আমরা অত্যন্ত নিষ্ঠা ও সুনামের সাথে ষষ্ঠ থেকে দ্বাদশ শ্রেণী এবং ভর্তি পরীক্ষার্থীদের মানসম্মত শিক্ষা সেবা প্রদান করে আসছি। আমাদের রয়েছে অভিজ্ঞ ও নিবেদিতপ্রাণ শিক্ষক মণ্ডলী, চমৎকার ক্লাসরুম পরিবেশ এবং আধুনিক শিক্ষা উপকরণ।',
        mission:
          'প্রতিটি শিক্ষার্থীকে সুনির্দিষ্ট দিকনির্দেশনা এবং মানসম্পন্ন শিক্ষার মাধ্যমে সাফল্যের শীর্ষে পৌঁছে দেওয়া।',
        vision:
          'আধুনিক ও ডিজিটাল প্রযুক্তির সমন্বয়ে প্রতিটি শিক্ষার্থীর মেধা বিকাশ ও উজ্জ্বল ভবিষ্যৎ নিশ্চিত করা।',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        videoThumbnail: null,
      },
    });
  }

  return settings;
};

const updateHomeSettingsInDb = async (payload: IUpdateHomeSettingsPayload) => {
  let settings = await prisma.homeSettings.findFirst();

  const updateData: Record<string, any> = {};
  if (payload.aboutTitle !== undefined) updateData.aboutTitle = payload.aboutTitle;
  if (payload.aboutSubtitle !== undefined) updateData.aboutSubtitle = payload.aboutSubtitle;
  if (payload.aboutDescription !== undefined) updateData.aboutDescription = payload.aboutDescription;
  if (payload.mission !== undefined) updateData.mission = payload.mission;
  if (payload.vision !== undefined) updateData.vision = payload.vision;
  if (payload.youtubeUrl !== undefined) updateData.youtubeUrl = payload.youtubeUrl;
  if (payload.videoThumbnail !== undefined) updateData.videoThumbnail = payload.videoThumbnail;

  if (!settings) {
    return await prisma.homeSettings.create({
      data: {
        aboutTitle: payload.aboutTitle || 'আমাদের সম্পর্কে — ডিওএইচএস কোচিং সেন্টার',
        aboutSubtitle: payload.aboutSubtitle || 'আমাদের উদ্দেশ্য, লক্ষ্য ও শিক্ষার গুণগত মান',
        aboutDescription:
          payload.aboutDescription ||
          'ডিওএইচএস কোচিং সেন্টার বাংলাদেশের অন্যতম অগ্রগামী ও নির্ভরযোগ্য শিক্ষা প্রতিষ্ঠান।',
        mission: payload.mission || '',
        vision: payload.vision || '',
        youtubeUrl: payload.youtubeUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        videoThumbnail: payload.videoThumbnail || null,
      },
    });
  }

  return await prisma.homeSettings.update({
    where: { id: settings.id },
    data: updateData,
  });
};

export const HomeSettingsService = {
  getHomeSettingsFromDb,
  updateHomeSettingsInDb,
};
