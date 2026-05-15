const http = require('http');

const BACKEND_URL = 'http://localhost:5000/api';
const FRONTEND_URL = 'http://localhost:3000';

async function checkService(url, name) {
    return new Promise((resolve) => {
        http.get(url, (res) => {
            console.log(`✅ ${name} is reachable (Status: ${res.statusCode})`);
            resolve(true);
        }).on('error', (e) => {
            console.error(`❌ ${name} is NOT reachable: ${e.message}`);
            resolve(false);
        });
    });
}

async function loginUser(email, password, role) {
    try {
        const response = await fetch(`${BACKEND_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            if (data.role === role) {
                console.log(`✅ Login successful for ${role} (${email})`);
                return true;
            } else {
                console.error(`❌ Role mismatch for ${email}: Expected ${role}, got ${data.role}`);
                return false;
            }
        } else {
            console.error(`❌ Login failed for ${email}: ${data.error}`);
            return false;
        }
    } catch (error) {
        console.error(`❌ Login error for ${email}: ${error.message}`);
        return false;
    }
}

(async () => {
    console.log("🔍 Starting System Verification...\n");

    // 1. Check if services are running
    const backendUp = await checkService('http://localhost:5000/', 'Backend');
    const frontendUp = await checkService(FRONTEND_URL, 'Frontend');

    if (!backendUp) {
        console.error("\n⚠️  Backend is down! Cannot proceed with login tests.");
        process.exit(1);
    }

    console.log("\n🔐 Testing Authentication...");

    // 2. Test Login for all roles
    const studentSuccess = await loginUser('student1@example.com', 'password123', 'student');
    const mentorSuccess = await loginUser('mentor1@example.com', 'password123', 'mentor');
    const tutorSuccess = await loginUser('tutor1@example.com', 'password123', 'tutor');

    console.log("\n📊 Verification Summary:");
    console.log(`Backend:  ${backendUp ? '✅' : '❌'}`);
    console.log(`Frontend: ${frontendUp ? '✅' : '❌'}`);
    console.log(`Student Login: ${studentSuccess ? '✅' : '❌'}`);
    console.log(`Mentor Login:  ${mentorSuccess ? '✅' : '❌'}`);
    console.log(`Tutor Login:   ${tutorSuccess ? '✅' : '❌'}`);

    // 3. Test Mentor Data Fetching
    console.log("\n📚 Testing Mentor Data Access...");
    let mentorDataSuccess = false;
    try {
        const res = await fetch(`${BACKEND_URL}/mentor/1/students`);
        const data = await res.json();
        if (res.ok && Array.isArray(data)) {
            console.log(`✅ Fetched ${data.length} students for Mentor 1`);
            if (data.length > 0) mentorDataSuccess = true;
            else console.log("⚠️  Mentor 1 has 0 students (Check seed data)");
        } else {
            console.error(`❌ Failed to fetch mentor students: ${res.status}`);
        }
    } catch (e) {
        console.error(`❌ Error fetching mentor data: ${e.message}`);
    }

    console.log(`Mentor Data:   ${mentorDataSuccess ? '✅' : '❌'}`);

    // 4. Test Mentor Profile Fetching
    console.log("\n👤 Testing Mentor Profile Access...");
    let profileSuccess = false;
    try {
        const res = await fetch(`${BACKEND_URL}/mentor/1/profile`);
        const data = await res.json();
        if (res.ok && data.name) {
            console.log(`✅ Fetched Profile for ${data.name}`);
            profileSuccess = true;
        } else {
            console.error(`❌ Failed to fetch mentor profile: ${res.status}`);
        }
    } catch (e) {
        console.error(`❌ Error fetching mentor profile: ${e.message}`);
    }

    console.log(`Mentor Profile: ${profileSuccess ? '✅' : '❌'}`);

    if (backendUp && frontendUp && studentSuccess && mentorSuccess && tutorSuccess && mentorDataSuccess && profileSuccess) {
        console.log("\n🎉 SYSTEM IS FULLY FUNCTIONAL!");
    } else {
        console.log("\n⚠️  Some checks failed. Please review the logs.");
    }
})();
