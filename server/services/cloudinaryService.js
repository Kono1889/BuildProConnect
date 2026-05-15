import cloudinary from '../config/cloudinary.js';

export const uploadToCloudinary = async (fileBuffer, folder = 'buildproconnect') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 1200, height: 800, crop: 'limit' },
          { quality: 'auto', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) reject(error);
        else resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    uploadStream.end(fileBuffer);
  });
};

export const uploadMultipleToCloudinary = async (files, folder = 'buildproconnect/properties') => {
  const uploadPromises = files.map((file) => uploadToCloudinary(file.buffer, folder));
  return Promise.all(uploadPromises);
};

export const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('Cloudinary deletion error:', error.message);
    throw error;
  }
};

export const deleteMultipleFromCloudinary = async (publicIds) => {
  const deletePromises = publicIds.map((id) => deleteFromCloudinary(id));
  return Promise.all(deletePromises);
};
