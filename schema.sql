-- GitHub Profile Analyzer - Database Schema
-- Run this file to set up the database manually (the app also auto-creates the table on startup)

CREATE DATABASE IF NOT EXISTS github_analyzer;
USE github_analyzer;

CREATE TABLE IF NOT EXISTS profiles (
  id                      INT AUTO_INCREMENT PRIMARY KEY,
  username                VARCHAR(100) NOT NULL UNIQUE,
  name                    VARCHAR(255),
  bio                     TEXT,
  avatar_url              VARCHAR(500),
  profile_url             VARCHAR(500),
  location                VARCHAR(255),
  company                 VARCHAR(255),
  blog                    VARCHAR(500),
  email                   VARCHAR(255),
  twitter_username        VARCHAR(100),
  public_repos            INT DEFAULT 0,
  public_gists            INT DEFAULT 0,
  followers               INT DEFAULT 0,
  following               INT DEFAULT 0,
  account_created_at      DATETIME,
  account_updated_at      DATETIME,
  analyzed_at             DATETIME DEFAULT CURRENT_TIMESTAMP,

  -- Repository insights
  top_languages           JSON,
  total_stars             INT DEFAULT 0,
  total_forks             INT DEFAULT 0,
  avg_repo_size           FLOAT DEFAULT 0,
  has_readme_count        INT DEFAULT 0,
  most_recent_repo        VARCHAR(255),
  most_starred_repo       VARCHAR(255),
  most_starred_repo_stars INT DEFAULT 0
);
