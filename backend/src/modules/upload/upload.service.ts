const uploadImages = async (req: any) => {
  const files = req.files as Array<{ path?: string; filename?: string; size?: number; mimetype?: string }> | undefined;

  if (!files || files.length === 0) {
    throw new Error('At least one image is required');
  }

  const uploadedItems = files.map((file) => {
    return {
      imageUrl: file.path || '',
      publicId: file.filename || '',
    };
  });

  return uploadedItems;
};

export const UploadService = {
  uploadImages,
};
