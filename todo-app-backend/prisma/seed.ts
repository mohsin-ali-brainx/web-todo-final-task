import { CollaboratorRole, PrismaClient, Priority } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { DEFAULT_CATEGORIES } from '../src/common/constants/category.constants';

const prisma = new PrismaClient();

const BCRYPT_ROUNDS = 12;
const SEED_PASSWORD = 'Password123!';

const SAMPLE_TODOS = [
  {
    title: 'Review project roadmap',
    description: 'Go through Q2 milestones and priorities.',
    priority: Priority.HIGH,
    completed: false,
    daysUntilDue: 2,
    categoryIndex: 0,
  },
  {
    title: 'Schedule team standup',
    description: 'Confirm agenda and attendees.',
    priority: Priority.MEDIUM,
    completed: true,
    daysUntilDue: null,
    categoryIndex: 0,
  },
  {
    title: 'Buy groceries',
    description: 'Milk, eggs, bread, and coffee.',
    priority: Priority.LOW,
    completed: false,
    daysUntilDue: 1,
    categoryIndex: 2,
  },
  {
    title: 'Morning workout',
    description: '30 minutes cardio and stretching.',
    priority: Priority.MEDIUM,
    completed: false,
    daysUntilDue: null,
    categoryIndex: 1,
  },
  {
    title: 'Read NestJS docs',
    description: 'WebSockets and scheduled tasks chapters.',
    priority: Priority.LOW,
    completed: false,
    daysUntilDue: 7,
    categoryIndex: 0,
  },
] as const;

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, BCRYPT_ROUNDS);

  await prisma.notification.deleteMany();
  await prisma.todoCollaborator.deleteMany();
  await prisma.todo.deleteMany();
  await prisma.category.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  const alice = await prisma.user.create({
    data: {
      name: 'Alice Test',
      email: 'alice@test.com',
      passwordHash,
      isVerified: true,
    },
  });

  const bob = await prisma.user.create({
    data: {
      name: 'Bob Test',
      email: 'bob@test.com',
      passwordHash,
      isVerified: true,
    },
  });

  const createUserData = async (userId: string) => {
    const categories = await Promise.all(
      DEFAULT_CATEGORIES.map((category) =>
        prisma.category.create({
          data: { ...category, userId },
        }),
      ),
    );

    const todos = await Promise.all(
      SAMPLE_TODOS.map((todo) =>
        prisma.todo.create({
          data: {
            title: todo.title,
            description: todo.description,
            priority: todo.priority,
            completed: todo.completed,
            dueDate:
              todo.daysUntilDue === null
                ? undefined
                : new Date(Date.now() + todo.daysUntilDue * 24 * 60 * 60 * 1000),
            userId,
            categoryId: categories[todo.categoryIndex]?.id,
          },
        }),
      ),
    );

    return { categories, todos };
  };

  const aliceData = await createUserData(alice.id);
  await createUserData(bob.id);

  const sharedTodo = aliceData.todos[0];

  await prisma.todoCollaborator.create({
    data: {
      todoId: sharedTodo.id,
      userId: bob.id,
      role: CollaboratorRole.EDITOR,
      acceptedAt: new Date(),
    },
  });

  console.log('Seed completed.');
  console.log('Users: alice@test.com, bob@test.com');
  console.log(`Password: ${SEED_PASSWORD}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
