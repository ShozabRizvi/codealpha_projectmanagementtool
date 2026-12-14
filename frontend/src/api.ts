export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const isShowcaseMode = import.meta.env.VITE_SHOWCASE_MODE === 'true';

type DemoTask = {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  projectId: string;
  assigneeId: string | null;
  imageUrl: string | null;
  createdAt: string;
  timePlanned: number;
  timeSpent: number;
};

type DemoState = {
  workspace: { id: string; name: string; createdAt: string };
  members: Array<{ id: string; name: string; email: string; role: string }>;
  projects: Array<{ id: string; title: string; description: string; status: string; workspaceId: string; createdAt: string }>;
  tasks: DemoTask[];
  auditLogs: Array<{ id: string; action: string; timestamp: string; user: { name: string } }>;
  comments: Record<string, Array<{ id: string; text: string; createdAt: string; author: { name: string; email: string } }>>;
  invitations: string[];
};

const DEMO_STORAGE_KEY = 'tessela_showcase_data_v1';

const createStarterState = (): DemoState => {
  const now = new Date().toISOString();
  const members = [
    { id: 'member-you', name: 'Demo Visitor', email: 'visitor@tessela.demo', role: 'MANAGER' },
    { id: 'member-olivia', name: 'Olivia Chen', email: 'olivia@example.demo', role: 'MEMBER' },
    { id: 'member-noah', name: 'Noah Williams', email: 'noah@example.demo', role: 'MEMBER' },
  ];
  const projects = [
    { id: 'project-website', title: 'Website refresh', description: 'A coordinated refresh of the marketing site and product experience.', status: 'ACTIVE', workspaceId: 'workspace-studio', createdAt: now },
    { id: 'project-mobile', title: 'Mobile experience', description: 'Improve the responsive workflow and mobile task experience.', status: 'ACTIVE', workspaceId: 'workspace-studio', createdAt: now },
  ];
  const tasks: DemoTask[] = [
    { id: 'task-01', title: 'Map the onboarding journey', description: '<p>Document the key steps from first visit to first successful project.</p>', status: 'TODO', priority: 'HIGH', projectId: 'project-website', assigneeId: 'member-you', imageUrl: null, createdAt: now, timePlanned: 4, timeSpent: 1 },
    { id: 'task-02', title: 'Prepare the component inventory', description: '<p>List reusable navigation, card, form and feedback components.</p>', status: 'TODO', priority: 'MEDIUM', projectId: 'project-website', assigneeId: 'member-olivia', imageUrl: null, createdAt: now, timePlanned: 3, timeSpent: 0 },
    { id: 'task-03', title: 'Build the responsive navigation', description: '<p>Implement the desktop sidebar and compact mobile navigation.</p>', status: 'IN_PROGRESS', priority: 'HIGH', projectId: 'project-website', assigneeId: 'member-noah', imageUrl: null, createdAt: now, timePlanned: 6, timeSpent: 3 },
    { id: 'task-04', title: 'Refine project overview cards', description: '<p>Align spacing, hierarchy and progress indicators across the dashboard.</p>', status: 'IN_PROGRESS', priority: 'MEDIUM', projectId: 'project-website', assigneeId: 'member-you', imageUrl: null, createdAt: now, timePlanned: 5, timeSpent: 2 },
    { id: 'task-05', title: 'Review empty and loading states', description: '<p>Check first-use states, loading feedback and error recovery.</p>', status: 'REVIEW', priority: 'MEDIUM', projectId: 'project-mobile', assigneeId: 'member-olivia', imageUrl: null, createdAt: now, timePlanned: 2, timeSpent: 2 },
    { id: 'task-06', title: 'Set up design tokens', description: '<p>Centralize color, typography, spacing and surface tokens.</p>', status: 'COMPLETED', priority: 'HIGH', projectId: 'project-website', assigneeId: 'member-you', imageUrl: null, createdAt: now, timePlanned: 3, timeSpent: 3 },
    { id: 'task-07', title: 'Create task priority labels', description: '<p>Make priority easier to scan across list and board views.</p>', status: 'COMPLETED', priority: 'LOW', projectId: 'project-mobile', assigneeId: 'member-noah', imageUrl: null, createdAt: now, timePlanned: 2, timeSpent: 1 },
    { id: 'task-08', title: 'Document keyboard shortcuts', description: '<p>Document the command palette shortcut and key actions.</p>', status: 'COMPLETED', priority: 'LOW', projectId: 'project-website', assigneeId: 'member-olivia', imageUrl: null, createdAt: now, timePlanned: 1, timeSpent: 1 },
  ];
  const auditLogs = [
    { id: 'log-01', action: 'completed Set up design tokens', timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(), user: { name: 'Demo Visitor' } },
    { id: 'log-02', action: 'moved Build the responsive navigation to In Progress', timestamp: new Date(Date.now() - 1000 * 60 * 54).toISOString(), user: { name: 'Noah Williams' } },
    { id: 'log-03', action: 'created Review empty and loading states', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), user: { name: 'Olivia Chen' } },
  ];
  return {
    workspace: { id: 'workspace-studio', name: 'Studio workspace', createdAt: now },
    members,
    projects,
    tasks,
    auditLogs,
    comments: {},
    invitations: [],
  };
};

const readDemoState = (): DemoState => {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as DemoState;
  } catch {
    // Reset invalid local demo state and continue with the starter workspace.
  }
  const initial = createStarterState();
  try { localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial)); } catch { /* storage may be disabled */ }
  return initial;
};

const saveDemoState = (state: DemoState) => {
  try { localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state)); } catch { /* storage may be disabled */ }
};

const parseBody = (body: BodyInit | null | undefined): any => {
  if (!body) return {};
  if (body instanceof FormData) {
    return {
      taskId: body.get('taskId'),
      text: body.get('text'),
      email: body.get('email'),
      image: body.get('image'),
    };
  }
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  return {};
};

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const mockApiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const state = readDemoState();
  const method = (options.method || 'GET').toUpperCase();
  const path = endpoint.split('?')[0];
  const body = parseBody(options.body);
  const now = new Date().toISOString();

  if (path === '/workspaces' && method === 'GET') return clone([state.workspace]);
  if (path === '/workspaces' && method === 'POST') {
    state.workspace = { id: `workspace-${Date.now()}`, name: body.name || 'My workspace', createdAt: now };
    saveDemoState(state);
    return clone(state.workspace);
  }

  const workspaceMatch = path.match(/^\/workspaces\/([^/]+)$/);
  if (workspaceMatch && method === 'GET') {
    return clone({ ...state.workspace, projects: state.projects, members: state.members, auditLogs: state.auditLogs });
  }

  if (path === '/users' && method === 'GET') return clone(state.members);

  const projectMatch = path.match(/^\/projects\/workspace\/([^/]+)$/);
  if (projectMatch && method === 'GET') return clone(state.projects);
  if (projectMatch && method === 'POST') {
    const project = {
      id: `project-${Date.now()}`,
      title: body.name || body.title || 'New project',
      description: body.description || 'A new project in this workspace.',
      status: 'ACTIVE',
      workspaceId: projectMatch[1],
      createdAt: now,
    };
    state.projects.unshift(project);
    saveDemoState(state);
    return clone(project);
  }

  const taskListMatch = path.match(/^\/tasks\/project\/([^/]+)$/);
  if (taskListMatch && method === 'GET') return clone(state.tasks.filter((task) => task.projectId === taskListMatch[1]));
  if (taskListMatch && method === 'POST') {
    const task: DemoTask = {
      id: `task-${Date.now()}`,
      title: body.title || 'New task',
      description: body.description || '',
      status: body.status || 'TODO',
      priority: body.priority || 'MEDIUM',
      projectId: taskListMatch[1],
      assigneeId: body.assigneeId || null,
      imageUrl: null,
      createdAt: now,
      timePlanned: 0,
      timeSpent: 0,
    };
    state.tasks.unshift(task);
    state.auditLogs.unshift({ id: `log-${Date.now()}`, action: `created ${task.title}`, timestamp: now, user: { name: 'Demo Visitor' } });
    saveDemoState(state);
    return clone(task);
  }

  const taskUploadMatch = path.match(/^\/tasks\/([^/]+)\/upload$/);
  if (taskUploadMatch && method === 'POST') {
    throw new Error('File uploads are disabled in the static showcase. Use the local full-stack version to test uploads.');
  }

  const taskMatch = path.match(/^\/tasks\/([^/]+)$/);
  if (taskMatch) {
    const index = state.tasks.findIndex((task) => task.id === taskMatch[1]);
    if (index >= 0 && method === 'GET') return clone(state.tasks[index]);
    if (index >= 0 && method === 'PUT') {
      const previousStatus = state.tasks[index].status;
      state.tasks[index] = { ...state.tasks[index], ...body };
      if (body.status && body.status !== previousStatus) {
        state.auditLogs.unshift({ id: `log-${Date.now()}`, action: `moved ${state.tasks[index].title} to ${body.status.replace('_', ' ')}`, timestamp: now, user: { name: 'Demo Visitor' } });
      }
      saveDemoState(state);
      return clone(state.tasks[index]);
    }
    if (index >= 0 && method === 'DELETE') {
      const [removed] = state.tasks.splice(index, 1);
      delete state.comments[taskMatch[1]];
      saveDemoState(state);
      return clone(removed);
    }
  }

  const commentsMatch = path.match(/^\/comments\/([^/]+)$/);
  if (commentsMatch && method === 'GET') return clone(state.comments[commentsMatch[1]] || []);
  if (path === '/comments' && method === 'POST') {
    const taskId = String(body.taskId || '');
    const comment = {
      id: `comment-${Date.now()}`,
      text: String(body.text || ''),
      createdAt: now,
      author: { name: 'Demo Visitor', email: 'visitor@tessela.demo' },
    };
    state.comments[taskId] = [...(state.comments[taskId] || []), comment];
    saveDemoState(state);
    return clone(comment);
  }

  if (path === '/workspaces/invite' && method === 'POST') {
    state.invitations.push(String(body.email || ''));
    saveDemoState(state);
    return { demo: true, message: 'Invitation noted in this browser only. No email was sent.' };
  }

  if (path.startsWith('/search')) {
    const query = new URLSearchParams(endpoint.split('?')[1] || '').get('q')?.toLowerCase() || '';
    return clone({
      tasks: state.tasks.filter((task) => task.title.toLowerCase().includes(query)),
      projects: state.projects.filter((project) => project.title.toLowerCase().includes(query)),
    });
  }

  return {};
};

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  if (isShowcaseMode) return mockApiFetch(endpoint, options);

  const token = localStorage.getItem('token');
  const headers: any = {
    ...options.headers,
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    const isAuthRoute = endpoint.includes('/auth/login') || endpoint.includes('/auth/register');
    if (!isAuthRoute) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }
  }

  if (!response.ok) {
    let errorMessage = 'API Error';
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorData.error || errorMessage;
    } catch {
      // Keep a concise fallback for non-JSON errors.
    }
    throw new Error(errorMessage);
  }

  return response.json();
};
