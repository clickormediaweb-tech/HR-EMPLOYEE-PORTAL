require('dotenv').config();
const { pool } = require('./mysql');

// Map employee email -> Attendance Tracker 11.8 Emp.Code
const codeMap = {
    'pranchal@clickormedia.co.in': '007', // or whichever Emp.Code matches each person
    'anshdeep@clickormedia.co.in': '2',
    'sukhi@clickormedia.co.in': '3',
    'tanya@clickormedia.co.in': '4'
};

(async () => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [rows] = await conn.execute('SELECT data FROM hr_portal_store WHERE id = 1 FOR UPDATE');
        const db = typeof rows[0].data === 'string' ? JSON.parse(rows[0].data) : rows[0].data;

        for (const u of (db.users || [])) {
            const key = String(u.email || '').trim().toLowerCase();
            if (u.role !== 'former' && codeMap[key]) {
                u.biometricId = codeMap[key];
            }
        }

        await conn.execute('UPDATE hr_portal_store SET data = ? WHERE id = 1', [JSON.stringify(db)]);
        await conn.commit();
        console.log('Updated biometricId on active users in db.users');
    } catch (err) {
        await conn.rollback();
        console.error(err);
    } finally {
        conn.release();
        process.exit(0);
    }
})();
