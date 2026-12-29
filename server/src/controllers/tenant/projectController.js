import * as projectService from '../../services/tenant/projectService.js';

export async function list(req, res) {
  res.json({ success: true, data: await projectService.listProjects(req.db, req.query) });
}

export async function getOne(req, res) {
  res.json({ success: true, data: { project: await projectService.getProject(req.db, req.params.id) } });
}

export async function create(req, res) {
  const project = await projectService.createProject(req.db, req.user, req.body ?? {});
  res.status(201).json({ success: true, data: { project } });
}

export async function update(req, res) {
  const project = await projectService.updateProject(req.db, req.params.id, req.body ?? {});
  res.json({ success: true, data: { project } });
}

export async function remove(req, res) {
  await projectService.deleteProject(req.db, req.params.id);
  res.json({ success: true, data: { message: 'Project deleted' } });
}