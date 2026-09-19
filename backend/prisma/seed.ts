import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting ProjectHub database seeding...');

  // Clean existing records
  await prisma.activity.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.invitation.deleteMany();
  await prisma.document.deleteMany();
  await prisma.taskComment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.showcaseProject.deleteMany();
  await prisma.projectMembership.deleteMany();
  await prisma.team.deleteMany();
  await prisma.project.deleteMany();
  await prisma.userSettings.deleteMany();
  await prisma.user.deleteMany();

  const salt = await bcrypt.genSalt(10);
  const commonPassword = await bcrypt.hash('password123', salt);

  // 1. Create Admin
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@projecthub.edu',
      fullName: 'Dr. Sarah Jenkins',
      role: 'ADMIN',
      studentId: 'FAC-0491',
      department: 'Computer Science & Engineering',
      year: 'Faculty Lead / Dean',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      passwordHash: commonPassword,
      settings: {
        create: {
          emailNotifications: true,
          taskAssignedNotify: true,
          invitationNotify: true,
          deadlineReminderNotify: true,
          projectUpdateNotify: true,
        },
      },
    },
  });

  // 2. Create Students
  const alex = await prisma.user.create({
    data: {
      email: 'alex.chen@college.edu',
      fullName: 'Alex Chen',
      role: 'STUDENT',
      studentId: 'CS2023014',
      department: 'CSE',
      year: '4th Year',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      passwordHash: commonPassword,
      settings: { create: {} },
    },
  });

  const priya = await prisma.user.create({
    data: {
      email: 'priya.sharma@college.edu',
      fullName: 'Priya Sharma',
      role: 'STUDENT',
      studentId: 'CS2023089',
      department: 'CSE',
      year: '4th Year',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      passwordHash: commonPassword,
      settings: { create: {} },
    },
  });

  const marcus = await prisma.user.create({
    data: {
      email: 'marcus.vance@college.edu',
      fullName: 'Marcus Vance',
      role: 'STUDENT',
      studentId: 'EC2023045',
      department: 'ECE',
      year: '3rd Year',
      avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
      passwordHash: commonPassword,
      settings: { create: {} },
    },
  });

  const elena = await prisma.user.create({
    data: {
      email: 'elena.rostova@college.edu',
      fullName: 'Elena Rostova',
      role: 'STUDENT',
      studentId: 'EE2023022',
      department: 'EEE',
      year: '4th Year',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      passwordHash: commonPassword,
      settings: { create: {} },
    },
  });

  const studentDemo = await prisma.user.create({
    data: {
      email: 'student@projecthub.edu',
      fullName: 'Devon Vance',
      role: 'STUDENT',
      studentId: 'CS2024001',
      department: 'CSE',
      year: '3rd Year',
      avatarUrl: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150&auto=format&fit=crop&q=80',
      passwordHash: commonPassword,
      settings: { create: {} },
    },
  });

  // 3. Project 1: AI Sign Language Translator (CSE / AI-ML) -> COMPLETED & SHOWCASED
  const p1 = await prisma.project.create({
    data: {
      projectCode: 'PHX-1001',
      title: 'AI Sign Language Translator',
      description: 'Real-time bidirectional American Sign Language (ASL) recognition using MediaPipe hand-landmark tracking and temporal LSTM neural networks running in WebAssembly.',
      department: 'CSE',
      category: 'AI/ML',
      status: 'COMPLETED',
      health: 'HEALTHY',
      progress: 100,
      startDate: new Date('2026-01-10'),
      endDate: new Date('2026-05-15'),
      completedAt: new Date('2026-05-12'),
      technologies: 'Python, PyTorch, MediaPipe, React, WebAssembly, FastAPI',
      objectives: 'Bridge the communication gap for deaf and hard-of-hearing individuals with sub-50ms inference latency in standard web browsers.',
      repoUrl: 'https://github.com/projecthub/ai-sign-language',
      demoUrl: 'https://sign-translator.college.edu',
      creatorId: alex.id,
      team: { create: { name: 'NeuroSign Lab' } },
      memberships: {
        create: [
          { userId: alex.id, role: 'LEADER' },
          { userId: priya.id, role: 'MEMBER' },
          { userId: studentDemo.id, role: 'MEMBER' },
        ],
      },
    },
  });

  // Showcase entry for P1
  await prisma.showcaseProject.create({
    data: {
      projectId: p1.id,
      coverImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
      featured: true,
      approved: true,
      videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      highlights: 'Awarded 1st Prize at National Inter-College Engineering Expo 2026. 97.4% word recognition accuracy on 2,000 continuous gestures.',
    },
  });

  // Tasks for P1
  await prisma.task.createMany({
    data: [
      {
        taskCode: 'PHX-1001-1',
        title: 'Collect and annotate 2,000 dynamic ASL video clips',
        description: 'Captured high-definition recordings of 50 signers across lighting conditions.',
        status: 'COMPLETED',
        priority: 'HIGH',
        dueDate: new Date('2026-02-15'),
        completedAt: new Date('2026-02-14'),
        labels: 'Dataset, Computer Vision',
        projectId: p1.id,
        creatorId: alex.id,
        assigneeId: priya.id,
      },
      {
        taskCode: 'PHX-1001-2',
        title: 'Train temporal LSTM architecture with spatial dropout',
        description: 'Achieved 97.4% validation accuracy on held-out test splits.',
        status: 'COMPLETED',
        priority: 'URGENT',
        dueDate: new Date('2026-03-20'),
        completedAt: new Date('2026-03-18'),
        labels: 'Model Training, PyTorch',
        projectId: p1.id,
        creatorId: alex.id,
        assigneeId: alex.id,
      },
      {
        taskCode: 'PHX-1001-3',
        title: 'Compile ONNX model to WebAssembly runtime for browser client',
        description: 'Zero-install client-side inference using WebGL acceleration.',
        status: 'COMPLETED',
        priority: 'HIGH',
        dueDate: new Date('2026-04-10'),
        completedAt: new Date('2026-04-08'),
        labels: 'Wasm, Frontend',
        projectId: p1.id,
        creatorId: alex.id,
        assigneeId: studentDemo.id,
      },
    ],
  });

  // Milestones for P1
  await prisma.milestone.createMany({
    data: [
      {
        projectId: p1.id,
        name: 'Dataset & Landmark Extraction Pipeline',
        description: 'Hand pose coordinates validated across diverse hand shapes.',
        deadline: new Date('2026-02-28'),
        status: 'COMPLETED',
        progress: 100,
        completionDate: new Date('2026-02-25'),
      },
      {
        projectId: p1.id,
        name: 'Model Optimization & Edge Inference Benchmark',
        description: 'Sub-50ms latency verified on standard mobile devices.',
        deadline: new Date('2026-04-15'),
        status: 'COMPLETED',
        progress: 100,
        completionDate: new Date('2026-04-12'),
      },
    ],
  });

  // 4. Project 2: Smart Campus Navigation (ECE / IoT) -> ACTIVE (HEALTHY)
  const p2 = await prisma.project.create({
    data: {
      projectCode: 'PHX-1002',
      title: 'Smart Campus Navigation',
      description: 'Indoor BLE beacon positioning network and 3D augmented reality pathfinding system assisting students and visitors across campus buildings.',
      department: 'ECE',
      category: 'IoT',
      status: 'ACTIVE',
      health: 'HEALTHY',
      progress: 68,
      startDate: new Date('2026-02-01'),
      endDate: new Date('2026-10-30'),
      technologies: 'ESP32, BLE 5.0, Unity, ARKit, Node.js, MQTT',
      objectives: 'Provide wheelchair-accessible routing and sub-meter indoor location precision without GPS.',
      repoUrl: 'https://github.com/projecthub/campus-indoor-nav',
      demoUrl: 'https://nav.campus.internal',
      creatorId: marcus.id,
      team: { create: { name: 'NaviMesh IoT Team' } },
      memberships: {
        create: [
          { userId: marcus.id, role: 'LEADER' },
          { userId: studentDemo.id, role: 'MEMBER' },
        ],
      },
    },
  });

  await prisma.task.createMany({
    data: [
      {
        taskCode: 'PHX-1002-1',
        title: 'Calibrate RSSI trilateration algorithms for Academic Block 3',
        description: 'Test signal attenuation through concrete walls and glass partitions.',
        status: 'COMPLETED',
        priority: 'MEDIUM',
        dueDate: new Date('2026-03-10'),
        completedAt: new Date('2026-03-09'),
        labels: 'Hardware, Calibration',
        projectId: p2.id,
        creatorId: marcus.id,
        assigneeId: marcus.id,
      },
      {
        taskCode: 'PHX-1002-2',
        title: 'Implement Dijkstra 3D multi-floor routing with elevator weights',
        description: 'Calculate wheelchair-accessible routes avoiding stairwells.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: new Date('2026-09-25'),
        labels: 'Algorithms, Pathfinding',
        projectId: p2.id,
        creatorId: marcus.id,
        assigneeId: studentDemo.id,
      },
      {
        taskCode: 'PHX-1002-3',
        title: 'Field testing with 20 test participants across 4 faculties',
        description: 'Validate navigation timing and user error recovery.',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: new Date('2026-10-15'),
        labels: 'Testing, UX',
        projectId: p2.id,
        creatorId: marcus.id,
        assigneeId: marcus.id,
      },
    ],
  });

  await prisma.milestone.createMany({
    data: [
      {
        projectId: p2.id,
        name: 'Hardware Deployment & Floor Mapping',
        description: '45 ESP32 beacon nodes mounted and mapped to campus CAD plans.',
        deadline: new Date('2026-04-15'),
        status: 'COMPLETED',
        progress: 100,
        completionDate: new Date('2026-04-14'),
      },
      {
        projectId: p2.id,
        name: 'AR Guidance & Real-Time Positioning Integration',
        description: 'Integrate AR arrow overlays with live Kalman-filtered beacon coordinates.',
        deadline: new Date('2026-10-01'),
        status: 'IN_PROGRESS',
        progress: 60,
      },
    ],
  });

  // 5. Project 3: Cybersecurity Network Intrusion Detection System (CSE / Cybersecurity) -> ACTIVE (AT_RISK)
  const p3 = await prisma.project.create({
    data: {
      projectCode: 'PHX-1003',
      title: 'Cybersecurity Network Intrusion Detection System',
      description: 'Zero-day attack anomaly detection engine processing gigabit eBPF network traffic packets using Isolation Forests and unsupervised autoencoders.',
      department: 'CSE',
      category: 'Cybersecurity',
      status: 'ACTIVE',
      health: 'AT_RISK',
      progress: 45,
      startDate: new Date('2026-01-15'),
      endDate: new Date('2026-09-30'),
      technologies: 'eBPF, Rust, Python, PyTorch, Suricata, Docker, Kafka',
      objectives: 'Detect encrypted botnet C2 traffic and DDoS amplification attacks within 200 milliseconds.',
      repoUrl: 'https://github.com/projecthub/nids-ebpf',
      creatorId: priya.id,
      team: { create: { name: 'Aegis Cyber Defense' } },
      memberships: {
        create: [
          { userId: priya.id, role: 'LEADER' },
          { userId: alex.id, role: 'MEMBER' },
        ],
      },
    },
  });

  await prisma.task.createMany({
    data: [
      {
        taskCode: 'PHX-1003-1',
        title: 'Write XDP eBPF kernel bytecode for zero-copy packet inspection',
        description: 'High performance packet interception at the network driver level.',
        status: 'COMPLETED',
        priority: 'URGENT',
        dueDate: new Date('2026-03-01'),
        completedAt: new Date('2026-02-28'),
        labels: 'Kernel, eBPF, Rust',
        projectId: p3.id,
        creatorId: priya.id,
        assigneeId: priya.id,
      },
      {
        taskCode: 'PHX-1003-2',
        title: 'Mitigate false positive spike in DNS tunneling classifier',
        description: 'False positive rate exceeded 4.2% on standard university CDN streaming traffic.',
        status: 'IN_REVIEW',
        priority: 'URGENT',
        dueDate: new Date('2026-09-18'),
        labels: 'Machine Learning, Bug',
        projectId: p3.id,
        creatorId: priya.id,
        assigneeId: alex.id,
      },
      {
        taskCode: 'PHX-1003-3',
        title: 'Stress test against 10 Gbps SYN flood generator in isolated sandbox',
        description: 'Benchmark memory allocation and drop latency.',
        status: 'TODO',
        priority: 'HIGH',
        dueDate: new Date('2026-09-28'),
        labels: 'Benchmarking',
        projectId: p3.id,
        creatorId: priya.id,
        assigneeId: priya.id,
      },
    ],
  });

  await prisma.milestone.createMany({
    data: [
      {
        projectId: p3.id,
        name: 'Packet Filter Driver & Feature Extraction Engine',
        deadline: new Date('2026-03-15'),
        status: 'COMPLETED',
        progress: 100,
        completionDate: new Date('2026-03-12'),
      },
      {
        projectId: p3.id,
        name: 'Evaluation on CIC-IDS2017 Benchmark Dataset',
        deadline: new Date('2026-09-20'),
        status: 'IN_PROGRESS',
        progress: 50,
      },
    ],
  });

  // 6. Project 4: AI Microgrid Solar Yield Optimizer (EEE / Hardware) -> PENDING_APPROVAL
  const p4 = await prisma.project.create({
    data: {
      projectCode: 'PHX-1004',
      title: 'AI Microgrid Solar Yield Optimizer',
      description: 'Dynamic maximum power point tracking (MPPT) with dual-axis sun angle predictors using microcontroller edge intelligence and supercapacitor storage.',
      department: 'EEE',
      category: 'Hardware',
      status: 'PENDING_APPROVAL',
      health: 'HEALTHY',
      progress: 0,
      startDate: new Date('2026-09-01'),
      endDate: new Date('2027-04-30'),
      technologies: 'STM32, C++, MATLAB, Simulink, LoRaWAN, Grafana',
      objectives: 'Increase photovoltaic energy generation by 28% under partial shading conditions.',
      repoUrl: 'https://github.com/projecthub/microgrid-solar-opt',
      creatorId: elena.id,
      team: { create: { name: 'Renewable Power Systems' } },
      memberships: {
        create: [
          { userId: elena.id, role: 'LEADER' },
          { userId: studentDemo.id, role: 'MEMBER' },
        ],
      },
    },
  });

  // 7. Project 5: Autonomous Search-and-Rescue Quadcopter (ECE / Hardware) -> OVERDUE
  const p5 = await prisma.project.create({
    data: {
      projectCode: 'PHX-1005',
      title: 'Autonomous Search-and-Rescue Quadcopter',
      description: 'Thermal imaging UAV drone equipped with onboard stereoscopic SLAM navigation and survivor heat signature localization in GPS-denied collapsed buildings.',
      department: 'ECE',
      category: 'Hardware',
      status: 'ACTIVE',
      health: 'OVERDUE',
      progress: 72,
      startDate: new Date('2025-09-01'),
      endDate: new Date('2026-06-01'), // Deadline passed
      technologies: 'ROS2, PX4 Autopilot, C++, OpenCV, NVIDIA Jetson Orin',
      objectives: 'Autonomous flight path generation and real-time survivor geolocating in smoke-filled environments.',
      repoUrl: 'https://github.com/projecthub/sar-quadcopter',
      creatorId: marcus.id,
      team: { create: { name: 'AeroRescue Dynamics' } },
      memberships: {
        create: [
          { userId: marcus.id, role: 'LEADER' },
          { userId: alex.id, role: 'MEMBER' },
        ],
      },
    },
  });

  await prisma.task.createMany({
    data: [
      {
        taskCode: 'PHX-1005-1',
        title: 'Calibrate FLIR Boson thermal camera distortion parameters',
        description: 'Compensate for lens vignetting and sensor thermal drift.',
        status: 'COMPLETED',
        priority: 'HIGH',
        dueDate: new Date('2026-01-10'),
        completedAt: new Date('2026-01-08'),
        labels: 'Thermal, Camera',
        projectId: p5.id,
        creatorId: marcus.id,
        assigneeId: marcus.id,
      },
      {
        taskCode: 'PHX-1005-2',
        title: 'Fix ROS2 DDS packet drops between companion computer and flight controller',
        description: 'Micro-XRCE-DDS bridge timing out under high CPU load.',
        status: 'TODO',
        priority: 'URGENT',
        dueDate: new Date('2026-05-20'), // Overdue
        labels: 'ROS2, Critical Bug',
        projectId: p5.id,
        creatorId: marcus.id,
        assigneeId: alex.id,
      },
    ],
  });

  // 8. Add sample Documents
  await prisma.document.createMany({
    data: [
      {
        projectId: p1.id,
        title: 'ASL Translation System Architecture Proposal.pdf',
        fileName: 'PHX1001_System_Architecture.pdf',
        filePath: 'sample_proposal.pdf',
        fileSize: 4200000,
        fileType: 'application/pdf',
        category: 'Proposal',
        version: 2,
        uploaderId: alex.id,
      },
      {
        projectId: p1.id,
        title: 'Final Technical Evaluation & Benchmark Report.pdf',
        fileName: 'PHX1001_Final_Evaluation.pdf',
        filePath: 'sample_evaluation.pdf',
        fileSize: 8900000,
        fileType: 'application/pdf',
        category: 'Final Documentation',
        version: 1,
        uploaderId: priya.id,
      },
      {
        projectId: p2.id,
        title: 'BLE RSSI RF propagation and Antenna Analysis.pdf',
        fileName: 'PHX1002_RF_Analysis.pdf',
        filePath: 'sample_rf.pdf',
        fileSize: 3100000,
        fileType: 'application/pdf',
        category: 'Research',
        version: 1,
        uploaderId: marcus.id,
      },
    ],
  });

  // 9. Add realistic college Activity feed
  await prisma.activity.createMany({
    data: [
      {
        projectId: p1.id,
        userId: alex.id,
        action: 'PROJECT_COMPLETED',
        details: 'Project PHX-1001 was marked as COMPLETED after faculty viva presentation',
        createdAt: new Date('2026-05-12T10:30:00Z'),
      },
      {
        projectId: p1.id,
        userId: alex.id,
        action: 'SHOWCASE_SUBMITTED',
        details: 'Alex Chen submitted PHX-1001 to the ProjectHub Digital Innovation Showcase',
        createdAt: new Date('2026-05-13T14:20:00Z'),
      },
      {
        projectId: p2.id,
        userId: studentDemo.id,
        action: 'TASK_UPDATED',
        details: 'Devon Vance moved task PHX-1002-2 to IN_PROGRESS',
        createdAt: new Date('2026-09-14T09:15:00Z'),
      },
      {
        projectId: p3.id,
        userId: priya.id,
        action: 'TASK_UPDATED',
        details: 'Priya Sharma requested review on task PHX-1003-2',
        createdAt: new Date('2026-09-15T11:45:00Z'),
      },
      {
        projectId: p4.id,
        userId: elena.id,
        action: 'PROJECT_CREATED',
        details: 'Elena Rostova proposed new project PHX-1004: AI Microgrid Solar Yield Optimizer',
        createdAt: new Date('2026-09-15T16:00:00Z'),
      },
    ],
  });

  // 10. Add sample Notifications for studentDemo
  await prisma.notification.createMany({
    data: [
      {
        userId: studentDemo.id,
        type: 'TASK_ASSIGNED',
        title: 'Task Assigned',
        message: 'Marcus Vance assigned you to task "Implement Dijkstra 3D multi-floor routing" in Smart Campus Navigation',
        link: `/projects/${p2.id}?tab=tasks`,
        read: false,
      },
      {
        userId: studentDemo.id,
        type: 'PROJECT_COMPLETED',
        title: 'Project Completed 🎉',
        message: 'Congratulations! AI Sign Language Translator has been successfully completed!',
        link: `/projects/${p1.id}`,
        read: true,
      },
      {
        userId: studentDemo.id,
        type: 'INVITATION_RECEIVED',
        title: 'Project Invitation',
        message: 'Elena Rostova invited you to join "AI Microgrid Solar Yield Optimizer"',
        link: '/invitations',
        read: false,
      },
    ],
  });

  // 11. Add pending invitation for studentDemo
  await prisma.invitation.create({
    data: {
      projectId: p4.id,
      inviterId: elena.id,
      inviteeEmail: studentDemo.email,
      inviteeId: studentDemo.id,
      role: 'MEMBER',
      status: 'PENDING',
    },
  });

  console.log('✅ ProjectHub database seeded successfully!');
  console.log('   - Admin: admin@projecthub.edu (password: password123)');
  console.log('   - Student Demo: student@projecthub.edu (password: password123)');
  console.log('   - Projects: PHX-1001 (Completed/Showcase), PHX-1002 (Active), PHX-1003 (At Risk), PHX-1004 (Pending Approval), PHX-1005 (Overdue)');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
