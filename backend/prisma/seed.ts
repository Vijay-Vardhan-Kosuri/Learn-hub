import bcrypt from 'bcryptjs';
import { PrismaClient, RoleName } from '@prisma/client';
import { ROLE_PERMISSIONS } from '../src/config/permissions';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding LearnHub PostgreSQL database...');

  // 1. Seed Roles
  const roleDefinitions: Array<{ name: RoleName; description: string }> = [
    {
      name: 'ADMIN',
      description: 'Platform administrator with full user, course, category, and system control.',
    },
    {
      name: 'INSTRUCTOR',
      description: 'Course creator able to author courses, video lessons, quizzes, and track students.',
    },
    {
      name: 'STUDENT',
      description: 'Learner able to discover courses, enroll, watch lessons, take quizzes, and earn certificates.',
    },
  ];

  const roles: Record<RoleName, string> = {} as Record<RoleName, string>;
  for (const roleDef of roleDefinitions) {
    const role = await prisma.role.upsert({
      where: { name: roleDef.name },
      update: {
        description: roleDef.description,
        permissions: ROLE_PERMISSIONS[roleDef.name],
      },
      create: {
        name: roleDef.name,
        description: roleDef.description,
        permissions: ROLE_PERMISSIONS[roleDef.name],
      },
    });
    roles[roleDef.name] = role.id;
  }

  // 2. Seed Users
  const adminHash = await bcrypt.hash('Admin@12345', 12);
  const instructorHash = await bcrypt.hash('Instructor@123', 12);
  const studentHash = await bcrypt.hash('Student@123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@learnhub.io' },
    update: {},
    create: {
      email: 'admin@learnhub.io',
      passwordHash: adminHash,
      firstName: 'Sophia',
      lastName: 'Sterling',
      headline: 'LearnHub Platform Administrator',
      bio: 'Overseeing curriculum quality, instructor onboarding, and platform security.',
      roleId: roles.ADMIN,
    },
  });

  const instructor1 = await prisma.user.upsert({
    where: { email: 'elena@learnhub.io' },
    update: {},
    create: {
      email: 'elena@learnhub.io',
      passwordHash: instructorHash,
      firstName: 'Elena',
      lastName: 'Vance',
      headline: 'Principal Cloud & DevOps Architect',
      bio: '12+ years building resilient Kubernetes platforms, cloud security pipelines, and production microservices.',
      roleId: roles.INSTRUCTOR,
    },
  });

  const instructor2 = await prisma.user.upsert({
    where: { email: 'marcus@learnhub.io' },
    update: {},
    create: {
      email: 'marcus@learnhub.io',
      passwordHash: instructorHash,
      firstName: 'Marcus',
      lastName: 'Chen',
      headline: 'Staff Full-Stack & Applied AI Engineer',
      bio: 'Specializing in TypeScript, React architecture, PostgreSQL performance, and applied LLM systems.',
      roleId: roles.INSTRUCTOR,
    },
  });

  const student1 = await prisma.user.upsert({
    where: { email: 'alex@learnhub.io' },
    update: {},
    create: {
      email: 'alex@learnhub.io',
      passwordHash: studentHash,
      firstName: 'Alex',
      lastName: 'Rivera',
      headline: 'Aspiring Cloud & Full-Stack Engineer',
      bio: 'Learning cloud-native infrastructure and modern TypeScript applications.',
      roleId: roles.STUDENT,
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: 'priya@learnhub.io' },
    update: {},
    create: {
      email: 'priya@learnhub.io',
      passwordHash: studentHash,
      firstName: 'Priya',
      lastName: 'Nair',
      headline: 'Security & Data Engineering Student',
      roleId: roles.STUDENT,
    },
  });

  // 3. Seed Categories (6 required popular categories)
  const categorySeeds = [
    {
      name: 'Web Development',
      slug: 'web-development',
      description: 'Modern React, TypeScript, Node.js, REST APIs, and full-stack architecture.',
      icon: 'Globe',
    },
    {
      name: 'Data Science',
      slug: 'data-science',
      description: 'Data pipelines, SQL analytics, statistical modeling, and visualization.',
      icon: 'BarChart3',
    },
    {
      name: 'Programming',
      slug: 'programming',
      description: 'Core algorithms, software design patterns, TypeScript, Python, and Go.',
      icon: 'Code2',
    },
    {
      name: 'Cloud Computing',
      slug: 'cloud-computing',
      description: 'Kubernetes, Docker, Terraform, AWS, and scalable distributed systems.',
      icon: 'Cloud',
    },
    {
      name: 'Cybersecurity',
      slug: 'cybersecurity',
      description: 'Application security, RBAC, threat modeling, and zero-trust defense.',
      icon: 'ShieldCheck',
    },
    {
      name: 'Artificial Intelligence',
      slug: 'artificial-intelligence',
      description: 'Machine learning foundations, neural networks, RAG, and production AI.',
      icon: 'Cpu',
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categorySeeds) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, icon: cat.icon },
      create: cat,
    });
    categories[cat.slug] = record.id;
  }

  // 4. Seed Courses (idempotent by slug)
  const existingCourse = await prisma.course.findUnique({
    where: { slug: 'kubernetes-production-mastery' },
  });

  if (!existingCourse) {
    const k8sCourse = await prisma.course.create({
      data: {
        title: 'Kubernetes & Cloud-Native Production Mastery',
        slug: 'kubernetes-production-mastery',
        subtitle: 'Master pods, deployments, Helm, observability, and zero-downtime rollouts.',
        description:
          'Design, deploy, and troubleshoot production-grade Kubernetes clusters. Through structured video modules and graded assessments, you will master container orchestration, networking, RBAC policies, and autoscaling.',
        thumbnailUrl: '/uploads/thumbnails/cloud-k8s.svg',
        difficulty: 'INTERMEDIATE',
        durationMinutes: 420,
        learningObjectives: [
          'Architect resilient multi-node Kubernetes deployments and services',
          'Configure ConfigMaps, Secrets, and Kubernetes RBAC safely',
          'Implement readiness/liveness probes and horizontal pod autoscaling',
          'Debug cluster networking and ingress routing under real workloads',
        ],
        prerequisites: [
          'Basic familiarity with Linux command line',
          'Introductory understanding of Docker containers',
        ],
        status: 'PUBLISHED',
        isFeatured: true,
        ratingAvg: 4.9,
        passingGradePercent: 70,
        categoryId: categories['cloud-computing'],
        instructorId: instructor1.id,
        publishedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      },
    });

    const k8sSec1 = await prisma.courseSection.create({
      data: {
        courseId: k8sCourse.id,
        title: 'Module 1: Cluster Architecture & Core Objects',
        description: 'Understand the control plane, worker nodes, pods, and declarative manifests.',
        orderIndex: 0,
      },
    });

    const k8sSec2 = await prisma.courseSection.create({
      data: {
        courseId: k8sCourse.id,
        title: 'Module 2: Production Networking & Security',
        description: 'Services, Ingress controllers, NetworkPolicies, and RBAC hardening.',
        orderIndex: 1,
      },
    });

    const l1 = await prisma.lesson.create({
      data: {
        sectionId: k8sSec1.id,
        title: 'Control Plane Anatomy & Pod Lifecycle',
        description:
          'Deep dive into kube-apiserver, etcd, scheduler, kubelet, and how pods transition across phases.',
        videoUrl: '/uploads/videos/sample-lesson.mp4',
        durationSeconds: 15,
        orderIndex: 0,
        isMandatory: true,
        isFreePreview: true,
      },
    });

    const l2 = await prisma.lesson.create({
      data: {
        sectionId: k8sSec1.id,
        title: 'Deployments, ReplicaSets & Rolling Updates',
        description:
          'Configure declarative zero-downtime rollouts and instant rollbacks in production.',
        videoUrl: '/uploads/videos/sample-lesson.mp4',
        durationSeconds: 15,
        orderIndex: 1,
        isMandatory: true,
        isFreePreview: false,
      },
    });

    const l3 = await prisma.lesson.create({
      data: {
        sectionId: k8sSec2.id,
        title: 'Ingress Routing & Service Discovery',
        description: 'Expose microservices securely with ClusterIP, NodePort, LoadBalancer, and Ingress.',
        videoUrl: '/uploads/videos/sample-lesson.mp4',
        durationSeconds: 15,
        orderIndex: 0,
        isMandatory: true,
        isFreePreview: false,
      },
    });

    const k8sQuiz = await prisma.quiz.create({
      data: {
        courseId: k8sCourse.id,
        sectionId: k8sSec2.id,
        title: 'Kubernetes Architecture & Rollouts Assessment',
        description: 'Validate your understanding of core Kubernetes scheduling, services, and RBAC.',
        timeLimitMinutes: 15,
        totalMarks: 3,
        passingPercentage: 65,
        maxAttempts: 3,
        isRequiredForCertificate: true,
        orderIndex: 0,
      },
    });

    await prisma.question.create({
      data: {
        quizId: k8sQuiz.id,
        prompt: 'Which Kubernetes control plane component acts as the backing store for all cluster state?',
        type: 'MULTIPLE_CHOICE',
        marks: 1,
        orderIndex: 0,
        explanation: 'etcd is the consistent, distributed key-value store used by Kubernetes.',
        options: {
          create: [
            { text: 'etcd', isCorrect: true, orderIndex: 0 },
            { text: 'kube-proxy', isCorrect: false, orderIndex: 1 },
            { text: 'kubelet', isCorrect: false, orderIndex: 2 },
            { text: 'CoreDNS', isCorrect: false, orderIndex: 3 },
          ],
        },
      },
    });

    await prisma.question.create({
      data: {
        quizId: k8sQuiz.id,
        prompt: 'A Deployment manages ReplicaSets to support declarative rolling updates and rollbacks.',
        type: 'TRUE_FALSE',
        marks: 1,
        orderIndex: 1,
        explanation: 'Deployments orchestrate ReplicaSets to update Pods safely.',
        options: {
          create: [
            { text: 'True', isCorrect: true, orderIndex: 0 },
            { text: 'False', isCorrect: false, orderIndex: 1 },
          ],
        },
      },
    });

    await prisma.question.create({
      data: {
        quizId: k8sQuiz.id,
        prompt: 'Which Service type exposes an application only inside the cluster on a virtual internal IP?',
        type: 'MULTIPLE_CHOICE',
        marks: 1,
        orderIndex: 2,
        explanation: 'ClusterIP is the default Service type for internal cluster communication.',
        options: {
          create: [
            { text: 'ClusterIP', isCorrect: true, orderIndex: 0 },
            { text: 'NodePort', isCorrect: false, orderIndex: 1 },
            { text: 'ExternalName', isCorrect: false, orderIndex: 2 },
            { text: 'LoadBalancer', isCorrect: false, orderIndex: 3 },
          ],
        },
      },
    });

    // Full-stack TypeScript Course
    const tsCourse = await prisma.course.create({
      data: {
        title: 'Full-Stack TypeScript, React & PostgreSQL Engineering',
        slug: 'fullstack-typescript-react-postgresql',
        subtitle: 'Build scalable, type-safe web platforms with React, Express, Prisma, and RBAC.',
        description:
          'Go from schema design in PostgreSQL to polished SaaS interfaces in React and Tailwind CSS. Covers JWT cookie auth, Zod validation, relational modeling, and automated testing.',
        thumbnailUrl: '/uploads/thumbnails/web-typescript.svg',
        difficulty: 'BEGINNER',
        durationMinutes: 360,
        learningObjectives: [
          'Design normalized relational schemas using Prisma and PostgreSQL',
          'Implement secure cookie-based JWT authentication and RBAC',
          'Build accessible, responsive React dashboards with TypeScript',
        ],
        prerequisites: ['Basic JavaScript and HTML/CSS knowledge'],
        status: 'PUBLISHED',
        isFeatured: true,
        ratingAvg: 4.8,
        passingGradePercent: 70,
        categoryId: categories['web-development'],
        instructorId: instructor2.id,
        publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      },
    });

    const tsSec1 = await prisma.courseSection.create({
      data: {
        courseId: tsCourse.id,
        title: 'Foundations: Type-Safe APIs & Database Modeling',
        orderIndex: 0,
      },
    });

    const tsL1 = await prisma.lesson.create({
      data: {
        sectionId: tsSec1.id,
        title: 'Schema Normalization & Prisma Relations',
        description: 'Model foreign keys, unique constraints, and cascading deletes properly.',
        videoUrl: '/uploads/videos/sample-lesson.mp4',
        durationSeconds: 15,
        orderIndex: 0,
        isMandatory: true,
        isFreePreview: true,
      },
    });

    await prisma.lesson.create({
      data: {
        sectionId: tsSec1.id,
        title: 'HTTP-Only Cookies & Role-Based Middleware',
        description: 'Protect REST endpoints against privilege escalation.',
        videoUrl: '/uploads/videos/sample-lesson.mp4',
        durationSeconds: 15,
        orderIndex: 1,
        isMandatory: true,
        isFreePreview: false,
      },
    });

    const tsQuiz = await prisma.quiz.create({
      data: {
        courseId: tsCourse.id,
        sectionId: tsSec1.id,
        title: 'Full-Stack Security & Schema Check',
        description: 'Assess your grasp of relational modeling and backend RBAC enforcement.',
        timeLimitMinutes: 10,
        totalMarks: 2,
        passingPercentage: 50,
        maxAttempts: 3,
        isRequiredForCertificate: true,
        orderIndex: 0,
      },
    });

    await prisma.question.create({
      data: {
        quizId: tsQuiz.id,
        prompt: 'Why should JWT tokens be stored in HTTP-only cookies rather than localStorage?',
        type: 'MULTIPLE_CHOICE',
        marks: 1,
        orderIndex: 0,
        options: {
          create: [
            { text: 'HTTP-only cookies cannot be read by client-side JavaScript during XSS attacks', isCorrect: true, orderIndex: 0 },
            { text: 'localStorage cannot store strings', isCorrect: false, orderIndex: 1 },
            { text: 'Cookies bypass HTTPS encryption', isCorrect: false, orderIndex: 2 },
          ],
        },
      },
    });

    await prisma.question.create({
      data: {
        quizId: tsQuiz.id,
        prompt: 'Role-Based Access Control (RBAC) should always be enforced on the backend API.',
        type: 'TRUE_FALSE',
        marks: 1,
        orderIndex: 1,
        options: {
          create: [
            { text: 'True', isCorrect: true, orderIndex: 0 },
            { text: 'False', isCorrect: false, orderIndex: 1 },
          ],
        },
      },
    });

    // Cybersecurity Course
    const secCourse = await prisma.course.create({
      data: {
        title: 'Zero-Trust Application Security & OWASP Defense',
        slug: 'zero-trust-appsec-owasp',
        subtitle: 'Defend web apps against broken access control, injection, and session hijacking.',
        description:
          'A hands-on engineering course on securing modern web applications against OWASP Top 10 vulnerabilities, implementing secure authentication flows, and auditing APIs.',
        thumbnailUrl: '/uploads/thumbnails/cyber-security.svg',
        difficulty: 'ADVANCED',
        durationMinutes: 280,
        learningObjectives: [
          'Eliminate Broken Object Level Authorization (BOLA) vulnerabilities',
          'Apply parameterized queries, Zod validation, and rate limiting',
        ],
        prerequisites: ['Experience building REST APIs'],
        status: 'PUBLISHED',
        isFeatured: true,
        ratingAvg: 4.9,
        categoryId: categories['cybersecurity'],
        instructorId: instructor1.id,
        publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
    });

    const secSec = await prisma.courseSection.create({
      data: {
        courseId: secCourse.id,
        title: 'Access Control & Threat Modeling',
        orderIndex: 0,
      },
    });

    await prisma.lesson.create({
      data: {
        sectionId: secSec.id,
        title: 'Preventing Broken Access Control in APIs',
        description: 'Centralized permission checks and ownership enforcement.',
        videoUrl: '/uploads/videos/sample-lesson.mp4',
        durationSeconds: 15,
        orderIndex: 0,
        isMandatory: true,
        isFreePreview: true,
      },
    });

    // Applied AI Course (Published Featured)
    const aiCourse = await prisma.course.create({
      data: {
        title: 'Applied AI Engineering & RAG Pipelines',
        slug: 'applied-ai-engineering-rag',
        subtitle: 'Build reliable retrieval-augmented generation workflows and evaluation harnesses.',
        description:
          'Learn how vector embeddings, chunking strategies, prompt orchestration, and deterministic evaluation come together in production AI systems.',
        thumbnailUrl: '/uploads/thumbnails/ai-engineering.svg',
        difficulty: 'INTERMEDIATE',
        durationMinutes: 310,
        learningObjectives: [
          'Design hybrid vector + keyword retrieval pipelines',
          'Evaluate groundedness and hallucination rates systematically',
        ],
        prerequisites: ['Python or TypeScript fundamentals'],
        status: 'PUBLISHED',
        isFeatured: true,
        ratingAvg: 4.7,
        categoryId: categories['artificial-intelligence'],
        instructorId: instructor2.id,
        publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
    });

    const aiSec = await prisma.courseSection.create({
      data: {
        courseId: aiCourse.id,
        title: 'Retrieval Foundations',
        orderIndex: 0,
      },
    });

    await prisma.lesson.create({
      data: {
        sectionId: aiSec.id,
        title: 'Embeddings, Chunking & Semantic Search',
        description: 'How semantic similarity powers retrieval-augmented generation.',
        videoUrl: '/uploads/videos/sample-lesson.mp4',
        durationSeconds: 15,
        orderIndex: 0,
        isMandatory: true,
        isFreePreview: true,
      },
    });

    // Pending approval course (for Admin approval workflow)
    const pendingCourse = await prisma.course.create({
      data: {
        title: 'Data Engineering with PostgreSQL & dbt',
        slug: 'data-engineering-postgres-dbt',
        subtitle: 'Transform raw operational tables into analytics-ready data marts.',
        description:
          'Master SQL window functions, indexing strategies, incremental transformations, and data quality tests.',
        thumbnailUrl: '/uploads/thumbnails/data-science.svg',
        difficulty: 'INTERMEDIATE',
        durationMinutes: 240,
        learningObjectives: ['Write fast analytical SQL queries', 'Model star schemas with dbt'],
        prerequisites: ['Basic SQL'],
        status: 'PENDING_APPROVAL',
        categoryId: categories['data-science'],
        instructorId: instructor2.id,
      },
    });

    const pendingSec = await prisma.courseSection.create({
      data: { courseId: pendingCourse.id, title: 'SQL Analytics Foundations', orderIndex: 0 },
    });
    await prisma.lesson.create({
      data: {
        sectionId: pendingSec.id,
        title: 'Window Functions & Query Plans',
        description: 'Reading EXPLAIN ANALYZE in PostgreSQL.',
        videoUrl: '/uploads/videos/sample-lesson.mp4',
        durationSeconds: 15,
        orderIndex: 0,
        isMandatory: true,
      },
    });

    // Draft course (for Instructor editing workflow)
    await prisma.course.create({
      data: {
        title: 'Systems Programming in Go & Concurrency Patterns',
        slug: 'systems-programming-go-concurrency',
        subtitle: 'Goroutines, channels, worker pools, and context cancellation.',
        description:
          'Draft course covering idiomatic Go concurrency primitives for high-throughput services.',
        thumbnailUrl: '/uploads/thumbnails/programming-go.svg',
        difficulty: 'INTERMEDIATE',
        durationMinutes: 190,
        learningObjectives: ['Build race-free concurrent pipelines in Go'],
        prerequisites: ['Programming fundamentals'],
        status: 'DRAFT',
        categoryId: categories['programming'],
        instructorId: instructor1.id,
      },
    });

    // 5. Seed Student Enrollments, Progress, and 1 Completed Course + Certificate
    const enrollment1 = await prisma.enrollment.create({
      data: {
        userId: student1.id,
        courseId: k8sCourse.id,
        status: 'ACTIVE',
        progressPercent: 33,
        lastAccessedLessonId: l1.id,
      },
    });

    await prisma.lessonProgress.create({
      data: {
        userId: student1.id,
        lessonId: l1.id,
        enrollmentId: enrollment1.id,
        watchedSeconds: 15,
        completed: true,
        completedAt: new Date(),
      },
    });

    await prisma.lessonProgress.create({
      data: {
        userId: student1.id,
        lessonId: l2.id,
        enrollmentId: enrollment1.id,
        watchedSeconds: 7,
        completed: false,
      },
    });

    // Enroll student1 in tsCourse and mark completed with certificate!
    const tsLessons = await prisma.lesson.findMany({
      where: { section: { courseId: tsCourse.id } },
    });

    const enrollment2 = await prisma.enrollment.create({
      data: {
        userId: student1.id,
        courseId: tsCourse.id,
        status: 'COMPLETED',
        progressPercent: 100,
        lastAccessedLessonId: tsL1.id,
        completedAt: new Date(),
      },
    });

    for (const lesson of tsLessons) {
      await prisma.lessonProgress.create({
        data: {
          userId: student1.id,
          lessonId: lesson.id,
          enrollmentId: enrollment2.id,
          watchedSeconds: 15,
          completed: true,
          completedAt: new Date(),
        },
      });
    }

    await prisma.quizAttempt.create({
      data: {
        quizId: tsQuiz.id,
        userId: student1.id,
        attemptNumber: 1,
        score: 2,
        totalMarks: 2,
        percentage: 100,
        passed: true,
        submittedAt: new Date(),
      },
    });

    await prisma.certificate.create({
      data: {
        certificateCode: 'LH-2026-DEMO01',
        userId: student1.id,
        courseId: tsCourse.id,
        studentName: `${student1.firstName} ${student1.lastName}`,
        courseTitle: tsCourse.title,
        instructorName: `${instructor2.firstName} ${instructor2.lastName}`,
        completionPercentage: 100,
      },
    });

    await prisma.enrollment.create({
      data: {
        userId: student2.id,
        courseId: k8sCourse.id,
        status: 'ACTIVE',
        progressPercent: 0,
      },
    });

    await prisma.courseAnnouncement.create({
      data: {
        courseId: k8sCourse.id,
        instructorId: instructor1.id,
        title: 'Welcome to the Kubernetes Cohort!',
        message:
          'Complete all three video lessons and pass the Module 2 assessment to unlock your verified certificate.',
      },
    });

    // 6. Seed Notifications & Platform Settings
    await prisma.notification.createMany({
      data: [
        {
          userId: student1.id,
          type: 'CERTIFICATE',
          title: 'Certificate Earned!',
          message: 'Congratulations! Certificate LH-2026-DEMO01 was issued for Full-Stack TypeScript.',
          link: '/student/certificates',
        },
        {
          userId: student1.id,
          type: 'ANNOUNCEMENT',
          title: 'Instructor Announcement',
          message: 'Elena Vance posted an update in Kubernetes & Cloud-Native Production Mastery.',
          link: `/student/learn/${k8sCourse.id}`,
        },
        {
          userId: admin.id,
          type: 'APPROVAL',
          title: 'Course Pending Approval',
          message: '"Data Engineering with PostgreSQL & dbt" is waiting for review.',
          link: '/admin/approvals',
        },
      ],
    });
  }

  const defaultSettings = [
    {
      key: 'platform_name',
      value: 'LearnHub',
      description: 'Public display name of the LMS platform.',
    },
    {
      key: 'allow_student_registration',
      value: 'true',
      description: 'Allow public self-registration for Student accounts.',
    },
    {
      key: 'require_course_approval',
      value: 'true',
      description: 'Require Administrator approval before Instructor courses are published.',
    },
    {
      key: 'default_passing_percentage',
      value: '70',
      description: 'Default minimum passing grade percentage for course assessments.',
    },
  ];

  for (const setting of defaultSettings) {
    await prisma.platformSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
