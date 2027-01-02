import Plan from '../../models/master/Plan.js';
import Subscription from '../../models/master/Subscription.js';
import AppError from '../../utils/AppError.js';
import { DEFAULT_PLANS, DEFAULT_PLAN_CODE } from '../../config/plans.js';
import { invalid, cleanText, cleanInt } from '../../utils/validators.js';
import { getSettings } from './settingsService.js';

const PLAN_CODE_PATTERN = /^[a-z0-9-]{2,30}$/;

export const toPlanDto = (plan) => ({
  code: plan.code,
  name: plan.name,
  description: plan.description,
  priceMonthly: plan.priceMonthly,
  currency: plan.currency,
  maxUsers: plan.maxUsers,
  highlights: plan.highlights,
  isActive: plan.isActive,
  sortOrder: plan.sortOrder,
});

function cleanHighlights(value) {
  if (!Array.isArray(value) || value.length > 10) throw invalid('highlights', 'Send a list of at most 10 items');
  return value.map((item, index) => cleanText(item, `highlights.${index}`, { min: 1, max: 80 }));
}

// Every editable field and how it is cleaned
const FIELDS = {
  name: (value) => cleanText(value, 'name', { min: 2, max: 40 }),
  description: (value) => cleanText(value, 'description', { max: 300 }),
  priceMonthly: (value) => cleanInt(value, 'priceMonthly', { min: 0, max: 100000000 }),
  maxUsers: (value) => cleanInt(value, 'maxUsers', { min: 1, max: 100000 }),
  highlights: cleanHighlights,
  sortOrder: (value) => cleanInt(value, 'sortOrder', { min: 0, max: 1000 }),
};

export async function listPlans({ onlyActive = false } = {}) {
  const plans = await Plan.find(onlyActive ? { isActive: true } : {}).sort({ sortOrder: 1, priceMonthly: 1 }).lean();
  return plans.map(toPlanDto);
}

// Super Admin view: each plan with the number of companies on it
export async function listPlansWithUsage() {
  const [plans, counts] = await Promise.all([
    listPlans(),
    Subscription.aggregate([{ $group: { _id: '$planCode', count: { $sum: 1 } } }]),
  ]);
  const byCode = new Map(counts.map((item) => [item._id, item.count]));
  return plans.map((plan) => ({ ...plan, tenantCount: byCode.get(plan.code) ?? 0 }));
}

export async function getPlanByCode(code) {
  const plan = typeof code === 'string' ? await Plan.findOne({ code: code.toLowerCase() }).lean() : null;
  return plan ? toPlanDto(plan) : null;
}

// Saves the starting plans. Plans that already exist are never overwritten.
export async function seedDefaultPlans() {
  const { currency } = await getSettings();
  for (const { code, ...rest } of DEFAULT_PLANS) {
    await Plan.updateOne({ code }, { $setOnInsert: { ...rest, currency } }, { upsert: true });
  }
}

export async function createPlan(body = {}) {
  const code = typeof body.code === 'string' ? body.code.trim().toLowerCase() : '';
  if (!PLAN_CODE_PATTERN.test(code)) throw invalid('code', 'Use 2 to 30 lowercase letters, numbers or hyphens');

  const data = {
    code,
    name: FIELDS.name(body.name),
    priceMonthly: FIELDS.priceMonthly(body.priceMonthly),
    maxUsers: FIELDS.maxUsers(body.maxUsers),
  };
  if (body.description !== undefined) data.description = FIELDS.description(body.description);
  if (body.highlights !== undefined) data.highlights = FIELDS.highlights(body.highlights);
  if (body.sortOrder !== undefined) data.sortOrder = FIELDS.sortOrder(body.sortOrder);

  const { currency } = await getSettings();
  try {
    const plan = await Plan.create({ ...data, currency });
    return toPlanDto(plan);
  } catch (err) {
    if (err.code === 11000) throw new AppError(409, 'PLAN_EXISTS', 'A plan with this code already exists');
    throw err;
  }
}

export async function updatePlan(code, body = {}) {
  const planCode = String(code).toLowerCase();
  const changes = {};

  for (const [field, clean] of Object.entries(FIELDS)) {
    if (body[field] !== undefined) changes[field] = clean(body[field]);
  }
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== 'boolean') throw invalid('isActive', 'Must be true or false');
    if (body.isActive === false && planCode === DEFAULT_PLAN_CODE) {
      throw new AppError(409, 'DEFAULT_PLAN', 'The default plan cannot be deactivated');
    }
    changes.isActive = body.isActive;
  }
  if (!Object.keys(changes).length) throw invalid('name', 'Send at least one field to change');

  const plan = await Plan.findOneAndUpdate({ code: planCode }, { $set: changes }, { new: true, runValidators: true }).lean();
  if (!plan) throw new AppError(404, 'PLAN_NOT_FOUND', 'Plan not found');
  return toPlanDto(plan);
}