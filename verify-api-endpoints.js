const API_URL = 'http://localhost:5001';

const testEndpoints = async () => {
    console.log('Starting API Verification...');

    // 1. Test Root
    try {
        const res = await fetch(`${API_URL}/`);
        const text = await res.text();
        if (res.ok) console.log('✅ Root Endpoint (/):', text);
        else console.error('❌ Root Endpoint (/):', res.status, text);
    } catch (err) {
        console.error('❌ Root Endpoint (/):', err.message);
    }

    // 2. Test Register
    let token = '';
    try {
        const user = {
            name: 'Test User',
            email: `test${Date.now()}@example.com`,
            password: 'password123'
        };
        const res = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        });
        const data = await res.json();

        if (res.ok) {
            console.log('✅ Register (/api/auth/register): Success');
            token = data.token;
        } else {
            console.error('❌ Register (/api/auth/register):', data);
        }
    } catch (err) {
        console.error('❌ Register (/api/auth/register):', err.message);
    }

    // 3. Test Create Tournament (if token exists)
    if (token) {
        try {
            const tournament = {
                name: 'Test Tournament',
                type: 'League',
                startDate: '2025-01-01'
            };
            const res = await fetch(`${API_URL}/api/tournaments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(tournament)
            });
            const data = await res.json();

            if (res.ok) {
                console.log('✅ Create Tournament (/api/tournaments): Success');
            } else {
                console.error('❌ Create Tournament (/api/tournaments):', data);
            }
        } catch (err) {
            console.error('❌ Create Tournament (/api/tournaments):', err.message);
        }
    } else {
        console.log('⚠️ Skipping Tournament creation (no token)');
    }
};

testEndpoints();
