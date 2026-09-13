import prisma from '../db.js';

export const getProjects = async (req, res) => {
  const { workspaceId } = req.params;
  const projects = await prisma.project.findMany({ where: { workspaceId } });
  res.json(projects);
};

export const createProject = async (req, res) => {
  const { workspaceId } = req.params;
  const { title, description } = req.body;

  const project = await prisma.project.create({
    data: {
      title,
      description,
      workspaceId,
    },
  });

  await prisma.auditLog.create({
    data: {
      action: `Created project: ${title}`,
      workspaceId,
      userId: req.user.id,
    },
  });

  res.status(201).json(project);
};

export const getProjectById = async (req, res) => {
  const { id } = req.params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: { tasks: true },
  });

  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(project);
};

export const deleteProject = async (req, res) => {
  const { id } = req.params;
  const project = await prisma.project.findUnique({ where: { id } });
  
  if (project) {
    await prisma.project.delete({ where: { id } });
    await prisma.auditLog.create({
      data: {
        action: `Deleted project: ${project.title}`,
        workspaceId: project.workspaceId,
        userId: req.user.id,
      },
    });
  }

  res.json({ message: 'Project deleted' });
};
