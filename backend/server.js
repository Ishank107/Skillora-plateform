require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_123';

const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'dummy',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy'
});

app.use(cors());
app.use(express.json());

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') next();
  else res.status(403).json({ error: 'Admin access required' });
};

// Health Check
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'ok', db: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'error', db: 'disconnected' });
  }
});

// Auth Routes
app.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email already in use' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword }
    });
    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: 'User not found' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role, name: user.name, avatarUrl: user.avatarUrl }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, role: user.role, name: user.name, email: user.email, avatarUrl: user.avatarUrl } });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Course Catalog & Search
app.get('/courses', async (req, res) => {
  try {
    const { search, priceFilter } = req.query;
    
    let where = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    if (priceFilter === 'free') {
      where.isPaid = false;
    } else if (priceFilter === 'paid') {
      where.isPaid = true;
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        instructor: { select: { name: true, avatarUrl: true } },
        _count: { select: { lessons: true, enrollments: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Course Details
app.get('/courses/:id', async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        instructor: { select: { id: true, name: true, bio: true, avatarUrl: true } },
        lessons: { orderBy: { orderIndex: 'asc' } },
        _count: { select: { enrollments: true } }
      }
    });
    
    if (!course) return res.status(404).json({ error: 'Course not found' });

    // If user is authenticated, check progress and enrollment
    let enrollment = null;
    let progress = [];
    const authHeader = req.headers['authorization'];
    if (authHeader) {
      const token = authHeader.split(' ')[1];
      try {
        const user = jwt.verify(token, JWT_SECRET);
        enrollment = await prisma.enrollment.findUnique({
          where: { userId_courseId: { userId: user.id, courseId } }
        });
        if (enrollment) {
          progress = await prisma.progress.findMany({
            where: { userId: user.id, lesson: { courseId } }
          });
        }
      } catch (e) { /* ignore invalid token */ }
    }

    res.json({ ...course, isEnrolled: !!enrollment, progress: progress.map(p => p.lessonId) });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Enrollments (For Free Courses Only)
app.post('/enrollments', authenticateToken, async (req, res) => {
  try {
    const { courseId } = req.body;
    
    const course = await prisma.course.findUnique({ where: { id: parseInt(courseId) } });
    if (course.isPaid) {
      return res.status(400).json({ error: 'This is a paid course. Please purchase to enroll.' });
    }
    
    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.user.id, courseId: parseInt(courseId) } }
    });
    if (existing) return res.status(400).json({ error: 'Already enrolled' });

    await prisma.enrollment.create({
      data: { userId: req.user.id, courseId: parseInt(courseId) }
    });
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create Razorpay Order
app.post('/payments/create-order', authenticateToken, async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = await prisma.course.findUnique({ where: { id: parseInt(courseId) } });
    if (!course || !course.isPaid) return res.status(400).json({ error: 'Invalid paid course' });

    const options = {
      amount: Math.round(course.price * 100), // amount in paise
      currency: "INR",
      receipt: `receipt_order_${course.id}_${req.user.id}`
    };

    const order = await razorpayInstance.orders.create(options);
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create payment order' });
  }
});

// Verify Razorpay Payment and Enroll
app.post('/payments/verify', authenticateToken, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId } = req.body;
    
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
                                    .update(body.toString())
                                    .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid signature' });
    }

    const course = await prisma.course.findUnique({ where: { id: parseInt(courseId) } });
    
    // Create payment record
    await prisma.payment.create({
      data: {
        userId: req.user.id,
        courseId: parseInt(courseId),
        amount: course.price,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        status: "SUCCESS"
      }
    });

    // Create enrollment
    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: req.user.id, courseId: parseInt(courseId) } },
      update: {},
      create: { userId: req.user.id, courseId: parseInt(courseId) }
    });

    res.json({ success: true, message: 'Payment verified and enrolled successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Payment verification failed' });
  }
});

// Student Dashboard (My Learning)
app.get('/my-learning', authenticateToken, async (req, res) => {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.user.id },
      include: {
        course: {
          include: {
            instructor: { select: { name: true } },
            _count: { select: { lessons: true } },
            lessons: {
              include: {
                progress: {
                  where: { userId: req.user.id }
                }
              }
            }
          }
        }
      },
      orderBy: { enrolledAt: 'desc' }
    });

    // Format for dashboard (calculate progress percentage)
    const dashboardData = enrollments.map(e => {
      const totalLessons = e.course._count.lessons;
      const completedLessons = e.course.lessons.filter(l => l.progress.length > 0).length;
      const progressPercent = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
      
      return {
        ...e.course,
        progressPercent,
        completedLessons,
        totalLessons,
        enrolledAt: e.enrolledAt
      };
    });

    res.json(dashboardData);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Mark Lesson Complete
app.post('/progress', authenticateToken, async (req, res) => {
  try {
    const { lessonId } = req.body;
    await prisma.progress.upsert({
      where: { userId_lessonId: { userId: req.user.id, lessonId: parseInt(lessonId) } },
      update: { completed: true },
      create: { userId: req.user.id, lessonId: parseInt(lessonId), completed: true }
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin Stats & Users
app.get('/admin/stats', authenticateToken, isAdmin, async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalCourses = await prisma.course.count({ where: { instructorId: req.user.id } });
    const totalEnrollments = await prisma.enrollment.count({
      where: { course: { instructorId: req.user.id } }
    });
    
    // Calculate total earnings
    const payments = await prisma.payment.aggregate({
      _sum: { amount: true },
      where: { course: { instructorId: req.user.id }, status: 'SUCCESS' }
    });
    const totalEarnings = payments._sum.amount || 0;
    
    const recentUsers = await prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });

    res.json({
      stats: { totalUsers, totalCourses, totalEnrollments, totalEarnings },
      recentUsers
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin Add Course
app.post('/admin/courses', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { title, description, category, thumbnailUrl, isPaid, price } = req.body;
    const course = await prisma.course.create({
      data: { 
        title, 
        description, 
        category, 
        thumbnailUrl, 
        isPaid: Boolean(isPaid),
        price: parseFloat(price) || 0,
        instructorId: req.user.id 
      }
    });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin Get My Created Courses
app.get('/admin/courses', authenticateToken, isAdmin, async (req, res) => {
  try {
    const courses = await prisma.course.findMany({
      where: { instructorId: req.user.id },
      include: { _count: { select: { lessons: true, enrollments: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin Add Lesson to Course
app.post('/admin/courses/:id/lessons', authenticateToken, isAdmin, async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const { title, videoUrl, content } = req.body;
    
    // Validate ownership
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course || course.instructorId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to edit this course' });
    }

    const lessonCount = await prisma.lesson.count({ where: { courseId } });
    
    const lesson = await prisma.lesson.create({
      data: {
        title,
        videoUrl,
        content,
        courseId,
        orderIndex: lessonCount + 1
      }
    });
    res.status(201).json(lesson);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin Edit Lesson
app.put('/admin/lessons/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const lessonId = parseInt(req.params.id);
    const { title, videoUrl, content } = req.body;
    
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { course: true }
    });
    if (!lesson || lesson.course.instructorId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const updated = await prisma.lesson.update({
      where: { id: lessonId },
      data: { title, videoUrl, content }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin Delete Lesson
app.delete('/admin/lessons/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const lessonId = parseInt(req.params.id);
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { course: true }
    });
    if (!lesson || lesson.course.instructorId !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.lesson.delete({ where: { id: lessonId } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
