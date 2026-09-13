import prisma from '../db.js';
import nodemailer from 'nodemailer';

export const getWorkspaces = async (req, res) => {
  const workspaces = await prisma.workspace.findMany({
    where: {
      members: { some: { id: req.user.id } },
    },
    include: { members: { select: { id: true, name: true, email: true } } },
  });
  res.json(workspaces);
};

export const createWorkspace = async (req, res) => {
  const { name } = req.body;
  const workspace = await prisma.workspace.create({
    data: {
      name,
      members: {
        connect: { id: req.user.id },
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      action: `Created workspace ${name}`,
      workspaceId: workspace.id,
      userId: req.user.id,
    },
  });

  res.status(201).json(workspace);
};

export const getWorkspaceById = async (req, res) => {
  const { id } = req.params;
  const workspace = await prisma.workspace.findUnique({
    where: { id },
    include: { 
      members: { select: { id: true, name: true, email: true } }, 
      projects: true,
      auditLogs: { include: { user: true }, orderBy: { timestamp: 'desc' }, take: 10 }
    },
  });

  if (!workspace) {
    return res.status(404).json({ error: 'Workspace not found' });
  }

  res.json(workspace);
};

export const deleteWorkspace = async (req, res) => {
  const { id } = req.params;
  await prisma.workspace.delete({ where: { id } });
  res.json({ message: 'Workspace deleted' });
};

export const inviteToWorkspace = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  let testAccount = await nodemailer.createTestAccount();
  const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: testAccount.user, // generated ethereal user
      pass: testAccount.pass, // generated ethereal password
    },
  });

  const info = await transporter.sendMail({
    from: '"Tessela" <no-reply@tessela.app>',
    to: email,
    subject: 'Invitation to join Tessela Workspace',
    html: `
      <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #0f172a;">You have been invited to collaborate on Tessela!</h2>
        <p style="color: #475569; line-height: 1.6;">
          Someone has invited you to join their workspace on Tessela, the premier Kanban project management tool.
        </p>
        <div style="margin: 30px 0;">
          <a href="http://localhost:5173/register" style="background-color: #0f172a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">
            Click here to join the workspace
          </a>
        </div>
        <p style="color: #94a3b8; font-size: 12px;">
          If you did not expect this invitation, you can safely ignore this email.
        </p>
      </div>
    `
  });

  console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  res.status(200).json({ success: true, previewUrl: nodemailer.getTestMessageUrl(info) });
};