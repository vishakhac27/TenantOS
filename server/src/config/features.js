// Add a flag here and it exists for every company, with this default
export const FEATURES = {
  projects: { label: 'Projects', default: true },
  chat: { label: 'Live chat', default: false },
  fileSharing: { label: 'File sharing', default: false },
  };

// Merges what a company saved with the defaults, and ignores unknown keys
export function resolveFeatures(stored) {
  const source = stored ?? {};
  const result = {};
  for (const [key, feature] of Object.entries(FEATURES)) {
    result[key] = typeof source[key] === 'boolean' ? source[key] : feature.default;
  }
  return result;
}