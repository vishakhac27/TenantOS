export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function getPaging(query) {
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  return { page, limit, skip: (page - 1) * limit };
}

// One query for the names of everyone who created the records in view
export async function creatorNames(db, docs) {
  const ids = [...new Set(docs.map((doc) => String(doc.createdBy)))];
  const users = await db.model('User').find({ _id: { $in: ids } }).select('name').lean();
  return new Map(users.map((user) => [String(user._id), user.name]));
}