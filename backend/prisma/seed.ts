import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      firstName: 'Super',
      lastName: 'Admin',
      role: Role.ADMIN,
    },
  });

  // Create Department Manager
  const manager = await prisma.user.upsert({
    where: { email: 'manager@example.com' },
    update: {},
    create: {
      email: 'manager@example.com',
      password: hashedPassword,
      firstName: 'John',
      lastName: 'Manager',
      role: Role.DEPARTMENT_MANAGER,
    },
  });

  // Create Team Leader
  const leader = await prisma.user.upsert({
    where: { email: 'leader@example.com' },
    update: {},
    create: {
      email: 'leader@example.com',
      password: hashedPassword,
      firstName: 'Jane',
      lastName: 'Leader',
      role: Role.TEAM_LEADER,
    },
  });

  // Create Senior Developer
  const senior = await prisma.user.upsert({
    where: { email: 'senior@example.com' },
    update: {},
    create: {
      email: 'senior@example.com',
      password: hashedPassword,
      firstName: 'Mike',
      lastName: 'Senior',
      role: Role.SENIOR_DEVELOPER,
    },
  });

  // Create Junior Developer
  const junior = await prisma.user.upsert({
    where: { email: 'junior@example.com' },
    update: {},
    create: {
      email: 'junior@example.com',
      password: hashedPassword,
      firstName: 'Sarah',
      lastName: 'Junior',
      role: Role.JUNIOR_DEVELOPER,
    },
  });

  // Create Department
  const department = await prisma.department.upsert({
    where: { name: 'Engineering' },
    update: {},
    create: {
      name: 'Engineering',
      description: 'Software Engineering Department',
      managerId: manager.id,
    },
  });

  // Update users with department
  await prisma.user.updateMany({
    where: { id: { in: [manager.id, leader.id, senior.id, junior.id] } },
    data: { departmentId: department.id },
  });

  // Create Team
  const team = await prisma.team.create({
    data: {
      name: 'Alpha Team',
      description: 'Frontend Development Team',
      departmentId: department.id,
      leaderId: leader.id,
    },
  });

  // Assign team members
  await prisma.user.updateMany({
    where: { id: { in: [leader.id, senior.id, junior.id] } },
    data: { teamId: team.id },
  });

  // Create Project
  const project = await prisma.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Complete redesign of the company website',
      status: 'ACTIVE',
      startDate: new Date(),
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      teamId: team.id,
      creatorId: leader.id,
    },
  });

  // Create Tasks
  const tasks = [
    {
      title: 'Design Homepage Mockup',
      description: 'Create wireframes and mockups for the new homepage',
      status: 'DONE' as const,
      priority: 'HIGH' as const,
      assigneeId: senior.id,
      creatorId: leader.id,
      projectId: project.id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Implement Navigation Component',
      description: 'Build the responsive navigation bar',
      status: 'IN_PROGRESS' as const,
      priority: 'MEDIUM' as const,
      assigneeId: senior.id,
      creatorId: leader.id,
      projectId: project.id,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Create Footer Component',
      description: 'Build the footer with links and social media icons',
      status: 'TODO' as const,
      priority: 'LOW' as const,
      assigneeId: junior.id,
      creatorId: leader.id,
      projectId: project.id,
      dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
    },
    {
      title: 'Fix Critical Login Bug',
      description: 'Users cannot login with special characters in password',
      status: 'REVIEW' as const,
      priority: 'URGENT' as const,
      assigneeId: senior.id,
      creatorId: leader.id,
      projectId: project.id,
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    },
  ];

  for (const task of tasks) {
    await prisma.task.create({ data: task });
  }

  console.log('Database seeded successfully!');
  console.log({ manager, leader, senior, junior, department, team, project });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
