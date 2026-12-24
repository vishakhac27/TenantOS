
import {
  getBrandingService,
  updateBrandingService,
} from '../../services/platform/brandingService.js';

// Get tenant branding
export async function getBranding(req, res) {
  try {
    const branding = await getBrandingService(req.tenant._id);

    return res.status(200).json({
      success: true,
      data: { branding },
    });
  } catch (error) {
    console.error('Get branding error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch branding',
    });
  }
}

// Update tenant branding
export async function updateBranding(req, res) {
  try {
    const { logoUrl, primaryColor, secondaryColor } = req.body;

    if (
      logoUrl !== undefined &&
      typeof logoUrl !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Logo URL must be a string',
      });
    }

    const colorPattern = /^#[0-9A-Fa-f]{6}$/;

    if (
      primaryColor !== undefined &&
      !colorPattern.test(primaryColor)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid primary color. Use hexadecimal format like #2563eb',
      });
    }

    if (
      secondaryColor !== undefined &&
      !colorPattern.test(secondaryColor)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid secondary color. Use hexadecimal format like #1e293b',
      });
    }

    if (
      logoUrl === undefined &&
      primaryColor === undefined &&
      secondaryColor === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one branding field to update',
      });
    }

    const branding = await updateBrandingService(
      req.tenant._id,
      { logoUrl, primaryColor, secondaryColor }
    );

    return res.status(200).json({
      success: true,
      message: 'Branding updated successfully',
      data: { branding },
    });
  } catch (error) {
    console.error('Update branding error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update branding',
    });
  }
}
