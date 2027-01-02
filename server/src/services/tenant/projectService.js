import mongoose from 'mongoose';
import AppError from '../../utils/AppError.js';

const STATUSES = ['active', 'archived'];

const invalid = (field, message) => new AppError(400, 'VALIDATION_ERROR', 'Please check the form', [{ field, message }]);
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function cleanName(name) {
  const value = typeof name === 'string' ? name.trim() : '';
  if (value.length < 2 || value.length > 80) throw invalid('name', 'Name must be 2 to 80 characters');
  return value;
}

function cleanDescription(description) {
  if (description === undefined || description === null) return '';
  if (typeof description !== 'string') throw invalid('description', 'Description must be text');
  const value = description.trim();
  if (value.length > 500) throw invalid('description', 'Description must be 500 characters or fewer');
  return value;
}

// One query for the names of everyone who created the projects in view
async function creatorNames(db, projects) {
  const ids = [...new Set(projects.map((project) => String(project.createdBy)))];
  const users = await db.model('User').find({ _id: { $in: ids } }).select('name').lean();
  return new Map(users.map((user) => [String(user._id), user.name]));
}

const toDto = (project, names) => ({
  id: project._id,
  name: project.name,
  description: project.description,
  status: project.status,
  createdBy: { id: project.createdBy, name: names.get(String(project.createdBy)) ?? '' },
  createdAt: project.createdAt,
  updatedAt: project.updatedAt,
});

async function findProject(db, id) {
  const project = mongoose.isValidObjectId(id) ? await db.model('Project').findById(id) : null;
  if (!project) throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found');
  return project;
}

const single = async (db, project) => toDto(project, await creatorNames(db, [project]));

export async function listProjects(db, query) {
  const filter = {};

  if (query.status !== undefined) {
    if (!STATUSES.includes(query.status)) throw invalid('status', 'Status must be active or archived');
    filter.status = query.status;
  }
  if (typeof query.search === 'string' && query.search.trim()) {
    filter.name = new RegExp(escapeRegex(query.search.trim()), 'i'); // fine for a company's project count
  }

  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
  const page = Math.max(parseInt(query.page, 10) || 1, 1);

  const Project = db.model('Project');
  const [projects, total] = await Promise.all([
    Project.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Project.countDocuments(filter),
  ]);

  const names = await creatorNames(db, projects);
  return { projects: projects.map((project) => toDto(project, names)), page, limit, total };
}

export async function getProject(db, id) {
  return single(db, await findProject(db, id));
}

export async function createProject(db, actor, { name, description }) {
  const project = await db.model('Project').create({
    name: cleanName(name),
    description: cleanDescription(description),
    createdBy: actor._id,
  });
  return single(db, project);
}

export async function updateProject(db, id, { name, description, status }) {
  if (name === undefined && description === undefined && status === undefined) {
    throw invalid('name', 'Send a name, a description or a status to change');
  }
  if (status !== undefined && !STATUSES.includes(status)) throw invalid('status', 'Status must be active or archived');

  const project = await findProject(db, id);
  if (name !== undefined) project.name = cleanName(name);
  if (description !== undefined) project.description = cleanDescription(description);
  if (status !== undefined) project.status = status;

  await project.save();
  return single(db, project);
}

export async function deleteProject(db, id) {
  const project = await findProject(db, id);
  await project.deleteOne();
}