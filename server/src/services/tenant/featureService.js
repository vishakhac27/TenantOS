import Tenant from '../../models/master/Tenant.js';
import { FEATURES, resolveFeatures } from '../../config/features.js';
import AppError from '../../utils/AppError.js';

const invalid = (field, message) => new AppError(400, 'VALIDATION_ERROR', 'Please check the form', [{ field, message }]);

const catalog = () => Object.entries(FEATURES).map(([key, { label }]) => ({ key, label }));

export function getFeatures(tenant) {
  return { features: resolveFeatures(tenant.features), catalog: catalog() };
}

export async function updateFeatures(tenant, body) {
  const entries = Object.entries(body);
  if (!entries.length) throw invalid('features', 'Send at least one feature');

  const changes = {};
  for (const [key, value] of entries) {
    if (!Object.hasOwn(FEATURES, key)) throw invalid(key, 'Unknown feature');
    if (typeof value !== 'boolean') throw invalid(key, 'Value must be true or false');
    changes[`features.${key}`] = value;
  }

  const updated = await Tenant.findByIdAndUpdate(tenant._id, { $set: changes }, { new: true })
    .select('features')
    .lean();

  return { features: resolveFeatures(updated.features), catalog: catalog() };
}