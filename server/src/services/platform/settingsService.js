import PlatformSetting from '../../models/master/PlatformSetting.js';
import { EMAIL_PATTERN, invalid, cleanText, cleanInt } from '../../utils/validators.js';

const KEY = 'platform';

const toDto = (settings) => ({
  platformName: settings.platformName,
  supportEmail: settings.supportEmail,
  currency: settings.currency,
  invoiceDueDays: settings.invoiceDueDays,
});

// The single settings record is created the first time it is needed
export function getSettings() {
  return PlatformSetting.findOneAndUpdate(
    { key: KEY },
    { $setOnInsert: { invoiceSeq: 0 } },
    { new: true, upsert: true }
  ).lean();
}

export async function getSettingsDto() {
  return toDto(await getSettings());
}

export async function updateSettings(body = {}) {
  const set = {};

  if (body.platformName !== undefined) {
    set.platformName = cleanText(body.platformName, 'platformName', { min: 2, max: 60 });
  }
  if (body.supportEmail !== undefined) {
    const email = cleanText(body.supportEmail, 'supportEmail', { max: 120 }).toLowerCase();
    if (email && !EMAIL_PATTERN.test(email)) throw invalid('supportEmail', 'Enter a valid email');
    set.supportEmail = email;
  }
  if (body.currency !== undefined) {
    const currency = cleanText(body.currency, 'currency', { min: 3, max: 3 }).toUpperCase();
    if (!/^[A-Z]{3}$/.test(currency)) throw invalid('currency', 'Use a 3-letter code such as USD');
    set.currency = currency;
  }
  if (body.invoiceDueDays !== undefined) {
    set.invoiceDueDays = cleanInt(body.invoiceDueDays, 'invoiceDueDays', { min: 1, max: 90 });
  }
  if (!Object.keys(set).length) throw invalid('platformName', 'Send at least one setting to change');

  const updated = await PlatformSetting.findOneAndUpdate({ key: KEY }, { $set: set }, { new: true, upsert: true }).lean();
  return toDto(updated);
}

// One atomic step, so two invoices never get the same number
export async function nextInvoiceNumber() {
  const settings = await PlatformSetting.findOneAndUpdate(
    { key: KEY },
    { $inc: { invoiceSeq: 1 } },
    { new: true, upsert: true }
  ).lean();
  return `INV-${new Date().getFullYear()}-${String(settings.invoiceSeq).padStart(5, '0')}`;
}