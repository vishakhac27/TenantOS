
import Tenant from '../../models/master/Tenant.js';

// Get tenant branding
export async function getBrandingService(tenantId) {
  const tenant = await Tenant.findById(tenantId)
    .select('name branding')
    .lean();

  if (!tenant) {
    throw new Error('TENANT_NOT_FOUND');
  }

  return {
    companyName: tenant.name,
    logoUrl: tenant.branding?.logoUrl || '',
    primaryColor: tenant.branding?.primaryColor || '#2563eb',
    secondaryColor: tenant.branding?.secondaryColor || '#1e293b',
  };
}

// Update tenant branding
export async function updateBrandingService(tenantId, data) {
  const updates = {};

  if (data.logoUrl !== undefined) {
    updates['branding.logoUrl'] = data.logoUrl;
  }

  if (data.primaryColor !== undefined) {
    updates['branding.primaryColor'] = data.primaryColor;
  }

  if (data.secondaryColor !== undefined) {
    updates['branding.secondaryColor'] = data.secondaryColor;
  }

  const tenant = await Tenant.findByIdAndUpdate(
    tenantId,
    { $set: updates },
    {
      new: true,
      runValidators: true,
    }
  ).select('name branding');

  if (!tenant) {
    throw new Error('TENANT_NOT_FOUND');
  }

  return {
    companyName: tenant.name,
    logoUrl: tenant.branding?.logoUrl || '',
    primaryColor: tenant.branding?.primaryColor || '#2563eb',
    secondaryColor: tenant.branding?.secondaryColor || '#1e293b',
  };
}
