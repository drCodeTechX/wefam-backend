const API_URL = 'http://localhost:5000/api';

const runVerification = async () => {
    console.log('Starting Analytics Verification...');

    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await fetch(`${API_URL}/auth/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'admin',
                password: 'password123'
            })
        });

        const loginData = await loginRes.json();
        if (!loginData.success) throw new Error('Login failed');
        const token = loginData.data.token;
        const headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };
        console.log('✅ Login successful');

        // 2. Verify Daily Attendance (Global)
        console.log('Testing /analytics/daily (Global)...');
        const dailyGlobalRes = await fetch(`${API_URL}/admin/analytics/daily?range=week`, { headers });
        const dailyGlobal = await dailyGlobalRes.json();

        if (dailyGlobal.success && Array.isArray(dailyGlobal.data)) {
            console.log(`✅ Daily Global: ${dailyGlobal.data.length} days returned`);
        } else {
            console.error('❌ Daily Global failed', dailyGlobal);
        }

        // 3. Verify Metrics Overview
        console.log('Testing /metrics/overview...');
        const metricsRes = await fetch(`${API_URL}/admin/metrics/overview`, { headers });
        const metrics = await metricsRes.json();

        if (metrics.success && metrics.data.weeklyHighDay && metrics.data.bestFamily) {
            console.log('✅ Metrics Overview structure valid');
            console.log('   High Day:', metrics.data.weeklyHighDay);
            console.log('   Best Family:', metrics.data.bestFamily);
            console.log('   Missing Uploads:', metrics.data.missingUploads.length);
        } else {
            console.error('❌ Metrics Overview failed', metrics);
        }

        // 4. Verify Member Stats (Need a family ID)
        // Fetch families first
        const familiesRes = await fetch(`${API_URL}/admin/families`, { headers });
        const familiesData = await familiesRes.json();
        const families = familiesData.data || [];

        if (families.length > 0) {
            const familyId = families[0]._id;
            console.log(`Testing /analytics/members/${familyId}...`);
            const memberStatsRes = await fetch(`${API_URL}/admin/analytics/members/${familyId}`, { headers });
            const memberStats = await memberStatsRes.json();

            if (memberStats.success && Array.isArray(memberStats.data)) {
                console.log(`✅ Member Stats: ${memberStats.data.length} members returned`);
                if (memberStats.data.length > 0) {
                    console.log('   Sample Stat:', memberStats.data[0].attendance);
                }
            } else {
                console.error('❌ Member Stats failed', memberStats);
            }

            // 5. Verify Daily Attendance (Specific Family)
            console.log(`Testing /analytics/daily (Family ${familyId})...`);
            const dailyFamilyRes = await fetch(`${API_URL}/admin/analytics/daily?range=week&familyId=${familyId}`, { headers });
            const dailyFamily = await dailyFamilyRes.json();

            if (dailyFamily.success && Array.isArray(dailyFamily.data)) {
                console.log(`✅ Daily Family: ${dailyFamily.data.length} days returned`);
            } else {
                console.error('❌ Daily Family failed', dailyFamily);
            }

        } else {
            console.warn('⚠️ No families found to test specific endpoints');
        }

    } catch (error) {
        console.error('Verification Failed:', error.message);
    }
};

runVerification();
