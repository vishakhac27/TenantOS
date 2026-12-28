import { v2 as cloudinary } from 'cloudinary';

let configured = false;

function configure() {
  if (configured) return;
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error('Cloudinary settings are missing in .env');
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
  configured = true;
}

export function uploadImage(buffer, folder) {
  configure();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', allowed_formats: ['png', 'jpg', 'jpeg', 'webp'] },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });
}

export function deleteImage(publicId) {
  configure();
  return cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}

// A link that is already resized and compressed: at most 400 px wide, in the best format for the browser
export function imageUrl(publicId) {
  configure();
  return cloudinary.url(publicId, {
    secure: true,
    transformation: [{ width: 400, crop: 'limit', fetch_format: 'auto', quality: 'auto' }],
  });
}