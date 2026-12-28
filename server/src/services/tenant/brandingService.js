import Tenant from '../../models/master/Tenant.js';
import AppError from '../../utils/AppError.js';
import { uploadImage, deleteImage, imageUrl } from '../storageService.js';
import { detectImageType } from '../../utils/imageType.js';

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const COLOR_FIELDS = ['primaryColor', 'secondaryColor'];

const invalid = (field, message) => new AppError(400, 'VALIDATION_ERROR', 'Please check the form', [{ field, message }]);

// Only what the outside world may see (never the Cloudinary id)
export function publicBranding(branding = {}) {
  return {
    logoUrl: branding.logoUrl ?? '',
    primaryColor: branding.primaryColor,
    secondaryColor: branding.secondaryColor,
  };
}

const toResult = (tenant) => ({ name: tenant.name, subdomain: tenant.subdomain, branding: publicBranding(tenant.branding) });

export async function updateBranding(tenant, body) {
  const changes = {};

  for (const field of COLOR_FIELDS) {
    if (body[field] === undefined) continue;
    if (typeof body[field] !== 'string' || !HEX_COLOR.test(body[field].trim())) {
      throw invalid(field, 'Use a color like #2563eb');
    }
    changes[`branding.${field}`] = body[field].trim().toLowerCase();
  }
  if (!Object.keys(changes).length) throw invalid('primaryColor', 'Send primaryColor or secondaryColor');

  const updated = await Tenant.findByIdAndUpdate(tenant._id, { $set: changes }, { new: true })
    .select('name subdomain branding')
    .lean();
  return toResult(updated);
}

export async function updateLogo(tenant, file) {
  if (!file) throw invalid('logo', 'Send an image in the field "logo"');
  if (!detectImageType(file.buffer)) throw invalid('logo', 'The file is not a PNG, JPEG or WebP image');

  const previous = await Tenant.findById(tenant._id).select('branding.logoPublicId').lean();

  // Each company has its own folder in Cloudinary
  const uploaded = await uploadImage(file.buffer, `tenantos/${tenant._id}/logos`);

  let updated;
  try {
    updated = await Tenant.findByIdAndUpdate(
      tenant._id,
      { $set: { 'branding.logoUrl': imageUrl(uploaded.public_id), 'branding.logoPublicId': uploaded.public_id } },
      { new: true }
    ).select('name subdomain branding').lean();
  } catch (err) {
    await deleteImage(uploaded.public_id).catch(() => {}); // do not leave an unused file behind
    throw err;
  }

  if (previous?.branding?.logoPublicId) await deleteImage(previous.branding.logoPublicId).catch(() => {});
  return toResult(updated);
}

export async function removeLogo(tenant) {
  const previous = await Tenant.findById(tenant._id).select('branding.logoPublicId').lean();

  const updated = await Tenant.findByIdAndUpdate(
    tenant._id,
    { $set: { 'branding.logoUrl': '', 'branding.logoPublicId': '' } },
    { new: true }
  ).select('name subdomain branding').lean();

  if (previous?.branding?.logoPublicId) await deleteImage(previous.branding.logoPublicId).catch(() => {});
  return toResult(updated);
}