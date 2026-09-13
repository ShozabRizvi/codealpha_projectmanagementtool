import prisma from '../db.js';

export const getTasks = async (req, res) => {
  const { projectId } = req.params;
  const tasks = await prisma.task.findMany({ 
    where: { projectId },
    select: {
      id: true,
      title: true,
      status: true,
      priority: true,
      assigneeId: true,
      imageUrl: true,
      createdAt: true,
      projectId: true,
      description: true
    }
  });
  res.json(tasks);
};

export const createTask = async (req, res) => {
  const { projectId } = req.params;
  const { title, description, status, priority, assigneeId } = req.body;
  
  // IDOR Protection: Validate user is in the Workspace of this Project
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { workspace: { include: { members: true } } }
  });
  
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  
  const isMember = project.workspace.members.some(member => member.id === req.user.id);
  if (!isMember) {
    return res.status(403).json({ error: 'Forbidden: You are not a member of this workspace' });
  }

  const newTask = await prisma.task.create({
    data: {
      title,
      description,
      status: status || 'TODO',
      priority: priority || 'MEDIUM',
      assigneeId,
      projectId
    }
  });
  
  // Explicitly return the created object
  res.status(201).json(newTask);
};

export const updateTaskStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const task = await prisma.task.findUnique({ where: { id }, include: { project: true } });
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const updatedTask = await prisma.task.update({
    where: { id },
    data: { status }
  });
  
  await prisma.auditLog.create({
    data: {
      action: `Moved task "${task.title}" to ${status}`,
      workspaceId: task.project.workspaceId,
      userId: req.user.id
    }
  });

  res.json(updatedTask);
};

export const deleteTask = async (req, res) => {
  const { id } = req.params;
  await prisma.task.delete({ where: { id } });
  res.json({ success: true });
};

export const uploadTaskImage = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image uploaded' });
  }

  const { id } = req.params;
  const imageUrl = `/uploads/${req.file.filename}`;
  
  const updatedTask = await prisma.task.update({
    where: { id },
    data: { imageUrl }
  });

  res.json(updatedTask);
};
