import prisma from '../db.js';

export const globalSearch = async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json({ tasks: [], projects: [] });
  
  const tasks = await prisma.task.findMany({ 
    where: { title: { contains: q } }, 
    take: 5 
  });
  
  const projects = await prisma.project.findMany({ 
    where: { title: { contains: q } }, 
    take: 5 
  });
  
  res.json({ tasks, projects });
};
