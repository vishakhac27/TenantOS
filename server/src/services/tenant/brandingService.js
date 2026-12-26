import Tenant from '../../models/master/Tenant.js';
import AppError from '../../utils/AppError.js';

const HEX_COLOR = /^#[0-9a-f]{6}$/i;
const COLOR_FIELDS = ['primaryColor', 'secondaryColor'];

const invalid = (field, message) => new AppError(400, 'VALIDATION_ERROR', 'Please check the form', [{ field, message }]);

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

  return { name: updated.name, subdomain: updated.subdomain, branding: updated.branding };
}