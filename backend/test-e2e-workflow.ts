import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function runE2EValidation() {
  console.log('🚀 Starting Complete End-to-End Workflow Verification for ProjectHub...\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, msg: string) {
    if (condition) {
      console.log(`  ✅ ${msg}`);
      passed++;
    } else {
      console.error(`  ❌ ${msg}`);
      failed++;
    }
  }

  try {
    // 0. Production Health check
    console.log('--- Step 0: Health Checks ---');
    const health = await axios.get('http://localhost:5000/health');
    assert(health.status === 200 && health.data.status === 'ok', 'GET /health responds with { status: "ok" }');

    // ==========================================
    // PART 1: STUDENT WORKFLOW
    // ==========================================
    console.log('\n==========================================');
    console.log('PART 1: STUDENT WORKFLOW');
    console.log('==========================================');

    // 1. Student Login
    console.log('\n--- 1. Student Login ---');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'student@projecthub.edu',
      password: 'password123',
    });
    assert(loginRes.status === 200 && !!loginRes.data.token, 'Student logged in successfully');
    const studentToken = loginRes.data.token;
    const studentUser = loginRes.data.user;
    assert(studentUser.email === 'student@projecthub.edu', 'Student user profile email matches');
    assert(studentUser.role === 'STUDENT', 'Student role is STUDENT');

    const studentHeaders = { headers: { Authorization: `Bearer ${studentToken}` } };

    // 2. Student Dashboard
    console.log('\n--- 2. Student Dashboard Data Fetching ---');
    const [dashProjects, dashProfile, dashActivity] = await Promise.all([
      axios.get(`${BASE_URL}/projects`, studentHeaders),
      axios.get(`${BASE_URL}/users/profile`, studentHeaders),
      axios.get(`${BASE_URL}/users/activity`, studentHeaders),
    ]);
    assert(dashProjects.status === 200 && dashProjects.data.projects.length > 0, 'Projects retrieved for dashboard');
    assert(dashProfile.status === 200 && dashProfile.data.user.id === studentUser.id, 'User profile retrieved');
    assert(dashActivity.status === 200 && Array.isArray(dashActivity.data.activities), 'User activity retrieved without 403 error');

    // 3. Projects List
    console.log('\n--- 3. Projects Page (/projects) ---');
    const allProjects = dashProjects.data.projects;
    assert(allProjects.length >= 2, `Student has ${allProjects.length} accessible projects`);
    const activeProject = allProjects.find((p: any) => p.status === 'ACTIVE') || allProjects[0];
    const projectId = activeProject.id;
    console.log(`  Selected Project: [${activeProject.projectCode}] ${activeProject.title}`);

    // 4. Project Workspace (/projects/:id)
    console.log('\n--- 4. Project Workspace Overview ---');
    const workspaceRes = await axios.get(`${BASE_URL}/projects/${projectId}`, studentHeaders);
    assert(workspaceRes.status === 200 && workspaceRes.data.project.id === projectId, 'Workspace loaded successfully');
    const projectData = workspaceRes.data.project;

    // 5. Tasks & Kanban
    console.log('\n--- 5. Tasks & Kanban Tab ---');
    const tasksRes = await axios.get(`${BASE_URL}/tasks/project/${projectId}`, studentHeaders);
    assert(tasksRes.status === 200 && Array.isArray(tasksRes.data.tasks), 'Project tasks retrieved');
    const tasks = tasksRes.data.tasks;
    console.log(`  Tasks found: ${tasks.length}`);

    // Create a new task and move it
    const createTaskRes = await axios.post(
      `${BASE_URL}/tasks/project/${projectId}`,
      {
        title: 'Production Readiness Verification Task',
        description: 'Verify end-to-end Kanban workflow transition',
        priority: 'MEDIUM',
        dueDate: '2026-10-30',
        labels: 'Testing, Deployment',
      },
      studentHeaders
    );
    assert(createTaskRes.status === 201, 'New task created in project');
    const testTaskId = createTaskRes.data.task.id;

    const moveTaskRes = await axios.patch(
      `${BASE_URL}/tasks/${testTaskId}`,
      { status: 'IN_PROGRESS' },
      studentHeaders
    );
    assert(moveTaskRes.status === 200 && moveTaskRes.data.task.status === 'IN_PROGRESS', 'Task moved to IN_PROGRESS column');

    // 6. Milestones Tab
    console.log('\n--- 6. Milestones Tab ---');
    const milestonesRes = await axios.get(`${BASE_URL}/milestones/project/${projectId}`, studentHeaders);
    assert(milestonesRes.status === 200 && Array.isArray(milestonesRes.data.milestones), 'Project milestones retrieved');

    // 7. Team Tab
    console.log('\n--- 7. Team Tab ---');
    const teamRes = await axios.get(`${BASE_URL}/team/project/${projectId}`, studentHeaders);
    assert(teamRes.status === 200 && !!teamRes.data.team, 'Team composition and members retrieved');
    assert(teamRes.data.members.length > 0, `Team has ${teamRes.data.members.length} members with task contribution statistics`);

    // 8. Documents Tab
    console.log('\n--- 8. Documents Tab ---');
    const docsRes = await axios.get(`${BASE_URL}/documents/project/${projectId}`, studentHeaders);
    assert(docsRes.status === 200 && Array.isArray(docsRes.data.documents), 'Project documents retrieved');

    // 9. Notifications Page
    console.log('\n--- 9. Notifications Page (/notifications) ---');
    const notifsRes = await axios.get(`${BASE_URL}/notifications`, studentHeaders);
    assert(notifsRes.status === 200 && Array.isArray(notifsRes.data.notifications), 'Notifications center retrieved');

    // 10. Showcase Page
    console.log('\n--- 10. Innovation Showcase Page (/showcase) ---');
    const showcaseRes = await axios.get(`${BASE_URL}/showcase`);
    assert(showcaseRes.status === 200 && Array.isArray(showcaseRes.data.showcase), 'Showcase gallery retrieved');
    assert(showcaseRes.data.showcase.length >= 1, `Showcase has ${showcaseRes.data.showcase.length} published projects`);

    // ==========================================
    // PART 2: ADMINISTRATOR WORKFLOW
    // ==========================================
    console.log('\n==========================================');
    console.log('PART 2: ADMINISTRATOR WORKFLOW');
    console.log('==========================================');

    // 1. Admin Login & Authorization
    console.log('\n--- 1. Admin Login & Strict Allowlist Verification ---');
    // Unauthorized check
    try {
      await axios.post(`${BASE_URL}/auth/admin-login`, { email: 'intruder@external.edu' });
      assert(false, 'Unauthorized admin login should fail');
    } catch (err: any) {
      assert(err.response?.status === 403, 'Unauthorized email was rejected with HTTP 403');
    }

    // Authorized check
    const adminLoginRes = await axios.post(`${BASE_URL}/auth/admin-login`, { email: 'admin@projecthub.edu' });
    assert(adminLoginRes.status === 200 && !!adminLoginRes.data.token, 'Authorized administrator authenticated');
    const adminToken = adminLoginRes.data.token;
    const adminHeaders = { headers: { Authorization: `Bearer ${adminToken}` } };

    // 2. Admin Dashboard
    console.log('\n--- 2. Admin Dashboard (/admin/dashboard) ---');
    const adminDashRes = await axios.get(`${BASE_URL}/admin/dashboard`, adminHeaders);
    assert(adminDashRes.status === 200 && !!adminDashRes.data.kpis, 'Admin dashboard KPIs retrieved');
    console.log(`  KPIs: Total Students: ${adminDashRes.data.kpis.totalStudents}, Total Projects: ${adminDashRes.data.kpis.totalProjects}`);

    // 3. Admin Projects
    console.log('\n--- 3. Admin Projects (/admin/projects) ---');
    const adminProjectsRes = await axios.get(`${BASE_URL}/admin/projects`, adminHeaders);
    assert(adminProjectsRes.status === 200 && adminProjectsRes.data.projects.length > 0, 'Admin project registry loaded');

    // 4. Admin Students Directory
    console.log('\n--- 4. Admin Students Directory (/admin/students) ---');
    const adminStudentsRes = await axios.get(`${BASE_URL}/admin/students`, adminHeaders);
    assert(adminStudentsRes.status === 200 && adminStudentsRes.data.students.length > 0, 'Admin student directory loaded');

    // 5. Admin Teams
    console.log('\n--- 5. Admin Teams (/admin/teams) ---');
    const adminTeamsRes = await axios.get(`${BASE_URL}/admin/teams`, adminHeaders);
    assert(adminTeamsRes.status === 200 && adminTeamsRes.data.teams.length > 0, 'Admin teams directory loaded');

    // 6. Admin Approvals
    console.log('\n--- 6. Admin Approvals (/admin/approvals) ---');
    const pendingRes = await axios.get(`${BASE_URL}/admin/projects?status=PENDING_APPROVAL`, adminHeaders);
    assert(pendingRes.status === 200, 'Pending approval queue retrieved');

    // 7. Admin Analytics
    console.log('\n--- 7. Admin Analytics (/admin/analytics) ---');
    const analyticsRes = await axios.get(`${BASE_URL}/admin/analytics`, adminHeaders);
    assert(analyticsRes.status === 200 && !!analyticsRes.data.departmentData, 'Institutional analytics computed');
    assert(analyticsRes.data.statusData.length > 0, 'Status breakdown analytics computed');

    // 8. Admin Showcase Moderation
    console.log('\n--- 8. Admin Showcase Moderation ---');
    const adminShowcaseRes = await axios.get(`${BASE_URL}/showcase`);
    assert(adminShowcaseRes.status === 200 && adminShowcaseRes.data.showcase.length > 0, 'Showcase entries retrieved for moderation');

    // 9. Admin Activity Log
    console.log('\n--- 9. Admin Activity Log (/admin/activity) ---');
    const adminActRes = await axios.get(`${BASE_URL}/admin/activity`, adminHeaders);
    assert(adminActRes.status === 200 && Array.isArray(adminActRes.data.activities), 'College activity trail loaded');

    console.log('\n==========================================');
    console.log(`🏁 E2E VERIFICATION FINISHED: ${passed} PASSED, ${failed} FAILED`);
    console.log('==========================================\n');

  } catch (err: any) {
    console.error('Fatal E2E error:', err.response?.data || err.message);
  }
}

runE2EValidation();
