import prisma from '../db.js';

export const getComments = async (req, res) => {
  const { taskId } = req.params;
  const comments = await prisma.comment.findMany({ 
    where: { taskId }, 
    include: { author: { select: { name: true, email: true } } }, 
    orderBy: { createdAt: 'asc' } 
  });
  res.json(comments);
};

export const createComment = async (req, res) => {
  const { taskId, text } = req.body;
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
  
  const comment = await prisma.comment.create({ 
    data: { text, taskId, authorId: req.user.id, imageUrl }, 
    include: { author: { select: { name: true, email: true } } } 
  });
  res.status(201).json(comment);
};
