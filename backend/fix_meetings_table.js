// Fix meetings table: add missing columns topic, time, mode, venue
const pool = require('./src/db');

async function fix() {
  try {
    const [cols] = await pool.query('DESCRIBE meetings');
    const existing = cols.map(c => c.Field);
    console.log('Existing columns:', existing.join(', '));

    const toAdd = [
      { name: 'topic',  sql: `ADD COLUMN topic VARCHAR(255) DEFAULT NULL AFTER note` },
      { name: 'time',   sql: `ADD COLUMN time TIME DEFAULT NULL AFTER date` },
      { name: 'mode',   sql: `ADD COLUMN mode VARCHAR(20) DEFAULT 'Offline' AFTER time` },
      { name: 'venue',  sql: `ADD COLUMN venue VARCHAR(255) DEFAULT NULL AFTER mode` },
      { name: 'feedback', sql: `ADD COLUMN feedback TEXT DEFAULT NULL AFTER venue` },
    ];

    for (const col of toAdd) {
      if (!existing.includes(col.name)) {
        await pool.query(`ALTER TABLE meetings ${col.sql}`);
        console.log(`✅ Added column: ${col.name}`);
      } else {
        console.log(`⏭️  Column already exists: ${col.name}`);
      }
    }

    // Fix status enum to also allow 'Scheduled'
    await pool.query(`ALTER TABLE meetings MODIFY COLUMN status ENUM('requested','approved','rejected','completed','Scheduled') DEFAULT 'approved'`);
    console.log(`✅ Updated status ENUM to include 'Scheduled'`);

    const [finalCols] = await pool.query('DESCRIBE meetings');
    console.log('\n📋 Final meetings table columns:');
    finalCols.forEach(c => console.log(`  ${c.Field} - ${c.Type} - Default:${c.Default}`));

    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}
fix();
