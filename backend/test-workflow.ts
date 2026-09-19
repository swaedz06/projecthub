import axios from 'axios';
import fs from 'fs';
import path from 'path';

const API_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('🧪 Starting ProjectHub Comprehensive Workflow Verification...\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, message: string) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Health check
    console.log('--- Step 1: Health Checks ---');
    const rootHealth = await axios.get('http://localhost:5000/health');
    assert(rootHealth.status === 200 && rootHealth.data.status === 'ok', 'Root /health endpoint responds { status: "ok" }');

    const apiHealth = await axios.get(`${API_URL}/health`);
    assert(apiHealth.status === 200 && apiHealth.data.status === 'online', 'API /api/health endpoint responds online');


    // 2. Student Registration & Login
    console.log('\n--- Step 2: Student Authentication ---');
    const studentLogin = await axios.post(`${API_URL}/auth/login`, {
      email: 'student@projecthub.edu',
      password: 'password123',
    });
    assert(studentLogin.status === 200 && !!studentLogin.data.token, 'Student demo login successful');
    const studentToken = studentLogin.data.token;
    const studentUser = studentLogin.data.user;
    assert(studentUser.role === 'STUDENT', 'User has global role STUDENT');

    const authHeaders = { headers: { Authorization: `Bearer ${studentToken}` } };

    // 3. Current User Profile
    console.log('\n--- Step 3: Current User Session ---');
    const me = await axios.get(`${API_URL}/auth/me`, authHeaders);
    assert(me.data.user.email === 'student@projecthub.edu', 'Profile matches authenticated student');

    // 4. Projects & Activity List
    console.log('\n--- Step 4: Projects & Activity Retrieval ---');
    const projectsRes = await axios.get(`${API_URL}/projects`, authHeaders);
    assert(projectsRes.data.projects.length >= 2, `Student has ${projectsRes.data.projects.length} associated projects`);

    const userActivityRes = await axios.get(`${API_URL}/users/activity`, authHeaders);
    assert(Array.isArray(userActivityRes.data.activities), 'Student activity feed retrieved without 403 error');


    // 5. Create New Project
    console.log('\n--- Step 5: Propose New Project ---');
    const newProjectRes = await axios.post(
      `${API_URL}/projects`,
      {
        title: 'Quantum Key Distribution Simulator',
        description: 'Simulation of BB84 and E91 quantum cryptography protocols under noisy optical fiber channels.',
        department: 'CSE',
        category: 'Cybersecurity',
        startDate: '2026-09-01',
        endDate: '2027-01-30',
        technologies: 'Python, Qiskit, NumPy, React, Tailwind CSS',
        objectives: 'Simulate photon polarization drift and calculate secret key generation rate.',
      },
      authHeaders
    );
    assert(newProjectRes.status === 201, 'Project created successfully');
    const createdProject = newProjectRes.data.project;
    assert(createdProject.projectCode.startsWith('PHX-'), `Generated valid code: ${createdProject.projectCode}`);
    assert(createdProject.status === 'PENDING_APPROVAL', 'Initial status is PENDING_APPROVAL');
    assert(createdProject.memberships[0].role === 'LEADER', 'Creator assigned as LEADER');

    const projectId = createdProject.id;

    // 6. Create Task
    console.log('\n--- Step 6: Task Creation & Kanban Movement ---');
    const taskRes = await axios.post(
      `${API_URL}/tasks/project/${projectId}`,
      {
        title: 'Implement BB84 single-photon state encoder',
        description: 'Simulate horizontal, vertical, diagonal, and anti-diagonal polarization bases.',
        priority: 'HIGH',
        dueDate: '2026-10-15',
        labels: 'Quantum, Cryptography',
      },
      authHeaders
    );
    assert(taskRes.status === 201, 'Task created successfully');
    const task = taskRes.data.task;
    assert(task.status === 'TODO', 'Task initially in TODO column');
    assert(task.taskCode === `${createdProject.projectCode}-1`, `Sequential task code: ${task.taskCode}`);

    // Update Task Status (Kanban drag-drop)
    const moveTaskRes = await axios.patch(
      `${API_URL}/tasks/${task.id}`,
      { status: 'IN_PROGRESS' },
      authHeaders
    );
    assert(moveTaskRes.data.task.status === 'IN_PROGRESS', 'Task status updated to IN_PROGRESS');

    // Add Task Comment
    const commentRes = await axios.post(
      `${API_URL}/tasks/${task.id}/comments`,
      { content: 'Simulated 10,000 photon pulses with 1.2% quantum bit error rate (QBER).' },
      authHeaders
    );
    assert(commentRes.status === 201 && commentRes.data.comment.content.includes('QBER'), 'Comment persisted to task thread');

    // 7. Milestone Creation & Completion
    console.log('\n--- Step 7: Milestone Lifecycle ---');
    const milestoneRes = await axios.post(
      `${API_URL}/milestones/project/${projectId}`,
      {
        name: 'Protocol Validation on QuTiP',
        deadline: '2026-11-01',
        status: 'UPCOMING',
      },
      authHeaders
    );
    assert(milestoneRes.status === 201, 'Milestone created');

    const completeMilestoneRes = await axios.patch(
      `${API_URL}/milestones/${milestoneRes.data.milestone.id}`,
      { status: 'COMPLETED' },
      authHeaders
    );
    assert(completeMilestoneRes.data.milestone.status === 'COMPLETED' && completeMilestoneRes.data.milestone.progress === 100, 'Milestone marked completed');

    // 8. Document Upload Simulation
    console.log('\n--- Step 8: Document Management ---');
    // Create a temporary sample file
    const sampleDocPath = path.resolve(process.cwd(), 'sample_test_srs.txt');
    fs.writeFileSync(sampleDocPath, 'Quantum Key Distribution System Architecture Document v1.0');

    const FormData = (await import('form-data')).default;
    const form = new FormData();
    form.append('file', fs.createReadStream(sampleDocPath));
    form.append('title', 'System Architecture Document');
    form.append('category', 'SRS');
    form.append('version', '1');

    const docUploadRes = await axios.post(
      `${API_URL}/documents/project/${projectId}`,
      form,
      {
        headers: {
          ...authHeaders.headers,
          ...form.getHeaders(),
        },
      }
    );
    assert(docUploadRes.status === 201 && docUploadRes.data.document.category === 'SRS', 'Document uploaded and categorized as SRS');
    fs.unlinkSync(sampleDocPath);

    // 9. Invitations & In-App Notifications
    console.log('\n--- Step 9: Invitation & Team Collaboration ---');
    const inviteRes = await axios.post(
      `${API_URL}/team/project/${projectId}/invite`,
      {
        email: 'alex.chen@college.edu',
        role: 'MEMBER',
      },
      authHeaders
    );
    assert(inviteRes.status === 201 && inviteRes.data.invitation.status === 'PENDING', 'Invitation created and dispatched');

    // 10. Admin Authorization & Allowlist Enforcement
    console.log('\n--- Step 10: Admin Allowlist Verification ---');
    // Unauthorized attempt
    try {
      await axios.post(`${API_URL}/auth/admin-login`, {
        email: 'attacker@gmail.com',
      });
      assert(false, 'Unauthorized admin login should have thrown 403');
    } catch (err: any) {
      assert(err.response?.status === 403, 'Unauthorized email strictly denied (HTTP 403)');
      assert(
        err.response?.data?.message === 'This Google account is not authorized to access the ProjectHub administrator portal.',
        'Accurate security denial message returned'
      );
    }

    // Authorized attempt
    const adminLoginRes = await axios.post(`${API_URL}/auth/admin-login`, {
      email: 'admin@projecthub.edu',
    });
    assert(adminLoginRes.status === 200 && !!adminLoginRes.data.token, 'Authorized admin successfully authenticated');
    const adminToken = adminLoginRes.data.token;
    const adminHeaders = { headers: { Authorization: `Bearer ${adminToken}` } };

    // 11. Admin Project Approval Review
    console.log('\n--- Step 11: Admin Approval Review ---');
    const approveRes = await axios.post(
      `${API_URL}/admin/projects/${projectId}/review`,
      { status: 'ACTIVE' },
      adminHeaders
    );
    assert(approveRes.status === 200 && approveRes.data.project.status === 'ACTIVE', 'Admin approved project from PENDING_APPROVAL to ACTIVE');

    // 12. Admin Analytics
    console.log('\n--- Step 12: Admin Institutional Analytics ---');
    const analyticsRes = await axios.get(`${API_URL}/admin/analytics`, adminHeaders);
    assert(analyticsRes.data.departmentData.length > 0, 'Department analytics computed');
    assert(analyticsRes.data.statusData.length > 0, 'Status distribution analytics computed');
    assert(analyticsRes.data.categoryData.length > 0, 'Category breakdown computed');

    // 13. Showcase Gallery
    console.log('\n--- Step 13: Showcase Gallery ---');
    const showcaseRes = await axios.get(`${API_URL}/showcase`);
    assert(showcaseRes.status === 200 && showcaseRes.data.showcase.length >= 1, `Showcase contains ${showcaseRes.data.showcase.length} published projects`);

    // 14. Global Search (Ctrl + K)
    console.log('\n--- Step 14: Global Search (Ctrl + K) ---');
    const searchRes = await axios.get(`${API_URL}/users/search?q=Quantum`, authHeaders);
    assert(searchRes.data.results.projects.length >= 1, 'Search finds project by keyword');

    console.log('\n========================================');
    console.log(`🎉 VERIFICATION COMPLETE: ${passed} passed, ${failed} failed`);
    console.log('========================================\n');

  } catch (err: any) {
    console.error('\n❌ Unexpected error during verification:', err.response?.data || err.message);
  }
}

runTests();
