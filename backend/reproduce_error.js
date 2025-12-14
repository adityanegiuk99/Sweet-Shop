const axios = require('axios');
const fs = require('fs');

async function testRegister() {
    try {
        const res = await axios.post('http://localhost:5000/api/auth/register', {
            name: 'Test User 2',
            email: 'test' + Date.now() + '@example.com',
            password: 'password123'
        });
        console.log('Success:', res.data);
    } catch (error) {
        let logData = '';
        if (error.response) {
            // Log status and detailed data
            const details = {
                status: error.response.status,
                data: error.response.data
            };
            logData = JSON.stringify(details, null, 2);
        } else {
            logData = JSON.stringify({ message: error.message, stack: error.stack }, null, 2);
        }
        fs.writeFileSync('error_log_3.json', logData);
        console.log('Error logged to error_log_3.json');
    }
}

testRegister();
