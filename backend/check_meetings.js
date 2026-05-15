const pool = require('./src/db');
async function check() {
  const [cols] = await pool.query('DESCRIBE meetings');
  console.log('meetings table columns:');
  cols.forEach(c => console.log(`  ${c.Field} - ${c.Type} - Null:${c.Null} - Default:${c.Default}`));
  const [rows] = await pool.query('SELECT * FROM meetings LIMIT 3');
  console.log('\nSample rows:', JSON.stringify(rows, null, 2));
  process.exit(0);
}
check().catch(e => { console.error(e.message); process.exit(1); });
