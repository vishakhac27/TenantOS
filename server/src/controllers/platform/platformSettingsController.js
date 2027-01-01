import asyncHandler from '../../utils/asyncHandler.js';
import { getSettingsDto, updateSettings } from '../../services/platform/settingsService.js';

export const get = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { settings: await getSettingsDto() } });
});

export const update = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { settings: await updateSettings(req.body ?? {}) } });
});