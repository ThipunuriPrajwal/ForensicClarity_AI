CREATE DATABASE IF NOT EXISTS forensicclarity;
USE forensicclarity;

CREATE TABLE IF NOT EXISTS enhancement_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    original_filename VARCHAR(255) NOT NULL,
    original_path VARCHAR(500) NOT NULL,
    enhanced_filename VARCHAR(255),
    enhanced_path VARCHAR(500),
    enhancement_method VARCHAR(100),
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
