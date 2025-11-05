const mysql = require('mysql2/promise');
const url = process.env.DATABASE_URL || '';

function parseDatabaseUrl(dbUrl) {
  if (!dbUrl) return null;
  try {
    const u = new URL(dbUrl);
    return {
      host: u.hostname,
      port: u.port || 3306,
      user: u.username,
      password: u.password,
      database: u.pathname.replace('/', '')
    };
  } catch (e) {
    return null;
  }
}

const cfg = parseDatabaseUrl(url) || {
  host: process.env.MYSQL_HOST || 'localhost',
  port: process.env.MYSQL_PORT || 3306,
  user: process.env.MYSQL_USER || 'adipo_user',
  password: process.env.MYSQL_PASSWORD || 'Peter@8671Academy',
  database: process.env.MYSQL_DATABASE || 'adipo_academy_v3'
};

const pool = mysql.createPool({
  host: cfg.host,
  port: cfg.port,
  user: cfg.user,
  password: cfg.password,
  database: cfg.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = { pool };
