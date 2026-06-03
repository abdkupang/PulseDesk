import { PrismaClient, Role, ProjectStatus, TaskStatus, TaskPriority, InvoiceStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding PulseDesk database...');

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.timeLog.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.file.deleteMany();
  await prisma.task.deleteMany();
  await prisma.sprint.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.client.deleteMany();
  await prisma.organizationMember.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.session.deleteMany();
  await prisma.oAuthAccount.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const hashedPassword = await bcrypt.hash('Password123!', 12);

  const owner = await prisma.user.create({
    data: {
      email: 'owner@pulsedesk.app',
      password: hashedPassword,
      name: 'Alex Johnson',
      emailVerified: true,
      bio: 'Founder & CEO',
      timezone: 'America/New_York',
    },
  });

  const dev1 = await prisma.user.create({
    data: {
      email: 'sarah@pulsedesk.app',
      password: hashedPassword,
      name: 'Sarah Chen',
      emailVerified: true,
      bio: 'Lead Frontend Developer',
      timezone: 'Asia/Singapore',
    },
  });

  const dev2 = await prisma.user.create({
    data: {
      email: 'marcus@pulsedesk.app',
      password: hashedPassword,
      name: 'Marcus Williams',
      emailVerified: true,
      bio: 'Backend Engineer',
      timezone: 'Europe/London',
    },
  });

  const designer = await prisma.user.create({
    data: {
      email: 'luna@pulsedesk.app',
      password: hashedPassword,
      name: 'Luna Park',
      emailVerified: true,
      bio: 'UI/UX Designer',
      timezone: 'Asia/Seoul',
    },
  });

  console.log('✅ Users created');

  // Create organization
  const org = await prisma.organization.create({
    data: {
      name: 'PixelWave Studio',
      slug: 'pixelwave-studio',
      description: 'Full-stack software agency building modern web applications',
      ownerId: owner.id,
      plan: 'pro',
      website: 'https://pixelwave.io',
    },
  });

  // Add members
  await prisma.organizationMember.createMany({
    data: [
      { userId: owner.id, organizationId: org.id, role: Role.OWNER },
      { userId: dev1.id, organizationId: org.id, role: Role.ADMIN },
      { userId: dev2.id, organizationId: org.id, role: Role.MEMBER },
      { userId: designer.id, organizationId: org.id, role: Role.MEMBER },
    ],
  });

  console.log('✅ Organization and members created');

  // Create clients
  const client1 = await prisma.client.create({
    data: {
      name: 'Jordan Lee',
      email: 'jordan@techstartup.io',
      company: 'TechStartup Inc.',
      phone: '+1 (555) 123-4567',
      organizationId: org.id,
      portalAccess: true,
      portalToken: 'portal-token-techstartup-2024',
    },
  });

  const client2 = await prisma.client.create({
    data: {
      name: 'Emma Rodriguez',
      email: 'emma@ecommerceco.com',
      company: 'E-Commerce Co.',
      phone: '+1 (555) 987-6543',
      organizationId: org.id,
      portalAccess: true,
      portalToken: 'portal-token-ecommerce-2024',
    },
  });

  console.log('✅ Clients created');

  // Create projects
  const project1 = await prisma.project.create({
    data: {
      name: 'TechStartup Platform',
      slug: 'techstartup-platform',
      description: 'Full-stack SaaS platform with AI features',
      organizationId: org.id,
      clientId: client1.id,
      status: ProjectStatus.ACTIVE,
      color: '#6c63ff',
      budget: 25000,
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-06-30'),
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'E-Commerce Redesign',
      slug: 'ecommerce-redesign',
      description: 'Complete redesign of e-commerce platform with Next.js',
      organizationId: org.id,
      clientId: client2.id,
      status: ProjectStatus.ACTIVE,
      color: '#38bdf8',
      budget: 18000,
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-05-31'),
    },
  });

  // Add project members
  await prisma.projectMember.createMany({
    data: [
      { userId: owner.id, projectId: project1.id, role: Role.OWNER },
      { userId: dev1.id, projectId: project1.id, role: Role.MEMBER },
      { userId: dev2.id, projectId: project1.id, role: Role.MEMBER },
      { userId: designer.id, projectId: project1.id, role: Role.MEMBER },
      { userId: owner.id, projectId: project2.id, role: Role.OWNER },
      { userId: dev1.id, projectId: project2.id, role: Role.MEMBER },
      { userId: designer.id, projectId: project2.id, role: Role.MEMBER },
    ],
  });

  console.log('✅ Projects created');

  // Create sprints
  const sprint1 = await prisma.sprint.create({
    data: {
      name: 'Sprint 1 — Foundation',
      projectId: project1.id,
      goal: 'Set up project infrastructure and authentication',
      status: 'COMPLETED',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-01-29'),
      velocity: 28,
    },
  });

  const sprint2 = await prisma.sprint.create({
    data: {
      name: 'Sprint 2 — Core Features',
      projectId: project1.id,
      goal: 'Implement core dashboard and project management features',
      status: 'ACTIVE',
      startDate: new Date('2024-01-30'),
      endDate: new Date('2024-02-13'),
    },
  });

  console.log('✅ Sprints created');

  // Create tasks
  const tasksData = [
    {
      title: 'Set up NestJS backend with Docker',
      description: 'Configure NestJS app, Docker setup, and Nginx reverse proxy',
      projectId: project1.id,
      sprintId: sprint1.id,
      creatorId: owner.id,
      assigneeId: dev2.id,
      status: TaskStatus.DONE,
      priority: TaskPriority.CRITICAL,
      position: 1,
      estimatedHours: 8,
    },
    {
      title: 'Implement JWT authentication with refresh tokens',
      description: 'JWT login, register, refresh token rotation, and logout',
      projectId: project1.id,
      sprintId: sprint1.id,
      creatorId: owner.id,
      assigneeId: dev2.id,
      status: TaskStatus.DONE,
      priority: TaskPriority.CRITICAL,
      position: 2,
      estimatedHours: 10,
    },
    {
      title: 'Design landing page in Figma',
      description: 'Create high-fidelity landing page designs following brand guidelines',
      projectId: project1.id,
      sprintId: sprint1.id,
      creatorId: owner.id,
      assigneeId: designer.id,
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      position: 3,
      estimatedHours: 16,
    },
    {
      title: 'Build Next.js app with App Router',
      description: 'Set up Next.js 15 with App Router, TypeScript, Tailwind, and ShadCN',
      projectId: project1.id,
      sprintId: sprint2.id,
      creatorId: owner.id,
      assigneeId: dev1.id,
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.CRITICAL,
      position: 1,
      estimatedHours: 12,
    },
    {
      title: 'Implement Kanban board with WebSocket',
      description: 'Real-time kanban with drag-and-drop using React DnD and Socket.IO',
      projectId: project1.id,
      sprintId: sprint2.id,
      creatorId: owner.id,
      assigneeId: dev1.id,
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      position: 2,
      estimatedHours: 20,
    },
    {
      title: 'Build invoice PDF generation',
      description: 'Generate PDF invoices using Puppeteer with custom templates',
      projectId: project1.id,
      sprintId: sprint2.id,
      creatorId: owner.id,
      assigneeId: dev2.id,
      status: TaskStatus.IN_REVIEW,
      priority: TaskPriority.MEDIUM,
      position: 1,
      estimatedHours: 8,
    },
    {
      title: 'Integrate AI assistant (Claude API)',
      description: 'Integrate Anthropic Claude for task breakdown, sprint planning, and bug explanation',
      projectId: project1.id,
      sprintId: sprint2.id,
      creatorId: owner.id,
      assigneeId: dev2.id,
      status: TaskStatus.TODO,
      priority: TaskPriority.HIGH,
      position: 1,
      estimatedHours: 16,
    },
    {
      title: 'Mobile responsive optimization',
      description: 'Ensure all pages are fully responsive on mobile devices',
      projectId: project1.id,
      sprintId: sprint2.id,
      creatorId: owner.id,
      assigneeId: designer.id,
      status: TaskStatus.BACKLOG,
      priority: TaskPriority.MEDIUM,
      position: 1,
      estimatedHours: 8,
    },
  ];

  const createdTasks = await Promise.all(
    tasksData.map(task => prisma.task.create({ data: task }))
  );

  console.log('✅ Tasks created');

  // Add comments
  await prisma.comment.createMany({
    data: [
      {
        content: 'I\'ve completed the Docker setup with multi-stage builds. Nginx is configured with SSL termination.',
        userId: dev2.id,
        taskId: createdTasks[0].id,
      },
      {
        content: 'Great work! Let\'s also add rate limiting to the proxy config before we mark this done.',
        userId: owner.id,
        taskId: createdTasks[0].id,
      },
      {
        content: 'Refresh token rotation is implemented. Added Redis blacklist for revoked tokens.',
        userId: dev2.id,
        taskId: createdTasks[1].id,
      },
      {
        content: 'The kanban board is looking great! I\'ve added optimistic updates for smooth UX.',
        userId: dev1.id,
        taskId: createdTasks[4].id,
      },
    ],
  });

  console.log('✅ Comments created');

  // Create invoices
  const invoice1 = await prisma.invoice.create({
    data: {
      number: 'INV-2024-001',
      title: 'TechStartup Platform — Sprint 1',
      organizationId: org.id,
      clientId: client1.id,
      senderId: owner.id,
      status: InvoiceStatus.PAID,
      subtotal: 8500,
      taxRate: 10,
      taxAmount: 850,
      total: 9350,
      currency: 'USD',
      dueDate: new Date('2024-02-15'),
      paidAt: new Date('2024-02-10'),
      notes: 'Payment for Sprint 1 delivery — infrastructure and authentication',
    },
  });

  await prisma.invoiceItem.createMany({
    data: [
      {
        invoiceId: invoice1.id,
        description: 'Backend infrastructure setup (NestJS, Docker, Nginx)',
        quantity: 1,
        unitPrice: 3500,
        total: 3500,
        sortOrder: 1,
      },
      {
        invoiceId: invoice1.id,
        description: 'Authentication system (JWT, OAuth, 2FA)',
        quantity: 1,
        unitPrice: 3000,
        total: 3000,
        sortOrder: 2,
      },
      {
        invoiceId: invoice1.id,
        description: 'Landing page design + development',
        quantity: 1,
        unitPrice: 2000,
        total: 2000,
        sortOrder: 3,
      },
    ],
  });

  const invoice2 = await prisma.invoice.create({
    data: {
      number: 'INV-2024-002',
      title: 'TechStartup Platform — Sprint 2',
      organizationId: org.id,
      clientId: client1.id,
      senderId: owner.id,
      status: InvoiceStatus.SENT,
      subtotal: 12000,
      taxRate: 10,
      taxAmount: 1200,
      total: 13200,
      currency: 'USD',
      dueDate: new Date('2024-03-15'),
      notes: 'Payment for Sprint 2 — core features development',
    },
  });

  await prisma.invoiceItem.createMany({
    data: [
      {
        invoiceId: invoice2.id,
        description: 'Kanban board with real-time sync',
        quantity: 1,
        unitPrice: 5000,
        total: 5000,
        sortOrder: 1,
      },
      {
        invoiceId: invoice2.id,
        description: 'AI assistant integration (Claude API)',
        quantity: 1,
        unitPrice: 4000,
        total: 4000,
        sortOrder: 2,
      },
      {
        invoiceId: invoice2.id,
        description: 'Invoice system + PDF generation',
        quantity: 1,
        unitPrice: 3000,
        total: 3000,
        sortOrder: 3,
      },
    ],
  });

  console.log('✅ Invoices created');

  // Create time logs
  await prisma.timeLog.createMany({
    data: [
      {
        userId: dev2.id,
        projectId: project1.id,
        taskId: createdTasks[0].id,
        description: 'Docker and Nginx setup',
        startedAt: new Date('2024-01-15T09:00:00'),
        endedAt: new Date('2024-01-15T17:00:00'),
        duration: 28800,
        isBillable: true,
      },
      {
        userId: dev1.id,
        projectId: project1.id,
        taskId: createdTasks[3].id,
        description: 'Next.js App Router setup with TypeScript',
        startedAt: new Date('2024-01-30T09:00:00'),
        endedAt: new Date('2024-01-30T15:00:00'),
        duration: 21600,
        isBillable: true,
      },
      {
        userId: designer.id,
        projectId: project1.id,
        taskId: createdTasks[2].id,
        description: 'Landing page Figma design',
        startedAt: new Date('2024-01-22T10:00:00'),
        endedAt: new Date('2024-01-22T18:00:00'),
        duration: 28800,
        isBillable: true,
      },
    ],
  });

  // Create notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: owner.id,
        type: 'INVOICE_PAID',
        title: 'Invoice paid!',
        body: 'TechStartup Inc. paid INV-2024-001 for $9,350',
        data: { invoiceId: invoice1.id, amount: 9350 },
      },
      {
        userId: dev1.id,
        type: 'TASK_ASSIGNED',
        title: 'New task assigned',
        body: 'You were assigned "Build Next.js app with App Router"',
        data: { taskId: createdTasks[3].id },
      },
      {
        userId: dev2.id,
        type: 'TASK_UPDATED',
        title: 'Task updated',
        body: 'Marcus reviewed "Build invoice PDF generation"',
        data: { taskId: createdTasks[5].id },
      },
    ],
  });

  console.log('✅ Notifications and time logs created');
  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Login credentials:');
  console.log('   Owner:    owner@pulsedesk.app / Password123!');
  console.log('   Dev:      sarah@pulsedesk.app / Password123!');
  console.log('   Dev:      marcus@pulsedesk.app / Password123!');
  console.log('   Designer: luna@pulsedesk.app / Password123!');
}

main()
  .catch(e => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
