const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  
  // Clear existing to avoid conflicts on re-seed
  await prisma.progress.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.course.deleteMany();
  await prisma.user.deleteMany();

  // Create Admin/Instructor User
  const admin = await prisma.user.create({
    data: {
      name: 'Jane Instructor',
      email: 'admin@skillora.com',
      password: adminPassword,
      role: 'ADMIN',
      bio: 'Senior Cloud Architect and Web Developer with 10 years of experience.',
      avatarUrl: 'https://ui-avatars.com/api/?name=Jane+Instructor&background=random'
    },
  });

  // Create Student User
  const student = await prisma.user.create({
    data: {
      name: 'John Student',
      email: 'student@skillora.com',
      password: adminPassword,
      role: 'USER',
      avatarUrl: 'https://ui-avatars.com/api/?name=John+Student&background=random'
    },
  });

  // Create Courses
  const course1 = await prisma.course.create({
    data: {
      title: 'Docker & Kubernetes Masterclass',
      description: 'Master containerization and orchestration from scratch to advanced production deployments.',
      category: 'DevOps',
      thumbnailUrl: 'https://images.unsplash.com/photo-1605745341112-85968b19335b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      instructorId: admin.id,
      lessons: {
        create: [
          { title: 'Introduction to Containers', videoUrl: 'https://www.youtube.com/embed/gAkwW2tuIqE', orderIndex: 1, content: 'Containers are lightweight and portable...' },
          { title: 'Docker Architecture', videoUrl: 'https://www.youtube.com/embed/rqsy4wK75s4', orderIndex: 2, content: 'The Docker daemon, client, and registries...' },
          { title: 'Writing Dockerfiles', videoUrl: 'https://www.youtube.com/embed/pTFZFxd4hOI', orderIndex: 3, content: 'Best practices for writing multi-stage builds...' },
        ]
      }
    },
  });

  const course2 = await prisma.course.create({
    data: {
      title: 'Advanced React Architecture',
      description: 'Build enterprise-grade React applications with proper state management and routing.',
      category: 'Web Development',
      thumbnailUrl: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      instructorId: admin.id,
      lessons: {
        create: [
          { title: 'React Core Principles', videoUrl: 'https://www.youtube.com/embed/w7ejDZ8SWv8', orderIndex: 1, content: 'Understanding the virtual DOM...' },
          { title: 'Custom Hooks Deep Dive', videoUrl: 'https://www.youtube.com/embed/J-g9ZJha8FE', orderIndex: 2, content: 'Reusing logic across components...' },
        ]
      }
    },
  });

  // Enroll student in Course 1
  await prisma.enrollment.create({
    data: { userId: student.id, courseId: course1.id }
  });

  console.log('Database seeded successfully with advanced features!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
