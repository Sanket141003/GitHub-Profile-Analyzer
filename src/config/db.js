const mysql = require('mysql2/promise');

// Pool is created lazily so env vars are guaranteed to be loaded first
let pool;

function getPool() {
  if (!pool) {
    // Railway provides MYSQL_URL as a full connection string
    if (process.env.MYSQL_URL) {
      pool = mysql.createPool(process.env.MYSQL_URL);
    } else {
      pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '3306', 10),
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'github_analyzer',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });
    }
  }
  return pool;
}

async function initDB() {
  const conn = await getPool().getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        name VARCHAR(255),
        bio TEXT,
        avatar_url VARCHAR(500),
        profile_url VARCHAR(500),
        location VARCHAR(255),
        company VARCHAR(255),
        blog VARCHAR(500),
        email VARCHAR(255),
        twitter_username VARCHAR(100),
        public_repos INT DEFAULT 0,
        public_gists INT DEFAULT 0,
        followers INT DEFAULT 0,
        following INT DEFAULT 0,
        account_created_at DATETIME,
        account_updated_at DATETIME,
        analyzed_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        top_languages JSON,
        total_stars INT DEFAULT 0,
        total_forks INT DEFAULT 0,
        avg_repo_size FLOAT DEFAULT 0,
        has_readme_count INT DEFAULT 0,
        most_recent_repo VARCHAR(255),
        most_starred_repo VARCHAR(255),
        most_starred_repo_stars INT DEFAULT 0
      )
    `);
    console.log('Database initialized successfully');
  } finally {
    conn.release();
  }
}

module.exports = { getPool, initDB };
