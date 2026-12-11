<?php
/**
 * NEEDERS NEST - Consultants Schema Auto-Initializer
 * Ensures consultant tables and categories exist in MySQL.
 */
declare(strict_types=1);

function ensure_consultants_schema(PDO $pdo): void
{
    static $done = false;
    if ($done) {
        return;
    }

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `consultant_categories` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `slug` VARCHAR(50) NOT NULL,
          `category_name` VARCHAR(100) NOT NULL,
          `description` TEXT DEFAULT NULL,
          `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
          PRIMARY KEY (`id`),
          UNIQUE KEY `uq_consultant_cat_slug` (`slug`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `consultants` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `category_id` INT UNSIGNED NOT NULL,
          `full_name` VARCHAR(160) NOT NULL,
          `designation` VARCHAR(160) NOT NULL,
          `qualification` VARCHAR(200) DEFAULT NULL,
          `experience` VARCHAR(120) DEFAULT NULL,
          `specialization` TEXT DEFAULT NULL,
          `languages` VARCHAR(200) DEFAULT NULL,
          `profile_photo` VARCHAR(255) DEFAULT NULL,
          `introduction` TEXT DEFAULT NULL,
          `consultation_fee` VARCHAR(60) DEFAULT NULL,
          `free_initial_consultation` TINYINT(1) NOT NULL DEFAULT 0,
          `consultation_modes` VARCHAR(30) NOT NULL DEFAULT 'online,offline',
          `meeting_link` VARCHAR(255) DEFAULT NULL,
          `status` ENUM('published', 'unpublished') NOT NULL DEFAULT 'published',
          `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          KEY `idx_consultants_cat_status` (`category_id`, `status`),
          CONSTRAINT `fk_consultants_category` FOREIGN KEY (`category_id`) REFERENCES `consultant_categories` (`id`) ON DELETE RESTRICT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `consultant_availability` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `consultant_id` INT UNSIGNED NOT NULL,
          `available_date` DATE NOT NULL,
          `start_time` TIME NOT NULL,
          `end_time` TIME NOT NULL,
          `slot_status` ENUM('available', 'booked', 'unavailable') NOT NULL DEFAULT 'available',
          `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          UNIQUE KEY `uq_consultant_slot` (`consultant_id`, `available_date`, `start_time`, `end_time`),
          KEY `idx_avail_date_status` (`consultant_id`, `available_date`, `slot_status`),
          CONSTRAINT `fk_avail_consultant` FOREIGN KEY (`consultant_id`) REFERENCES `consultants` (`id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `consultation_bookings` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `booking_reference` VARCHAR(40) NOT NULL,
          `student_id` INT UNSIGNED DEFAULT NULL,
          `consultant_id` INT UNSIGNED NOT NULL,
          `availability_id` INT UNSIGNED DEFAULT NULL,
          `consultation_type` VARCHAR(120) NOT NULL,
          `student_name` VARCHAR(140) NOT NULL,
          `contact_number` VARCHAR(30) NOT NULL,
          `email` VARCHAR(190) NOT NULL,
          `booking_date` DATE NOT NULL,
          `booking_time` VARCHAR(40) NOT NULL,
          `consultation_mode` ENUM('Online', 'Offline') NOT NULL DEFAULT 'Online',
          `requirement` TEXT NOT NULL,
          `booking_status` ENUM('Pending', 'Confirmed', 'Completed', 'Cancelled', 'Rejected') NOT NULL DEFAULT 'Pending',
          `admin_notes` TEXT DEFAULT NULL,
          `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          UNIQUE KEY `uq_booking_ref` (`booking_reference`),
          KEY `idx_booking_student` (`student_id`),
          KEY `idx_booking_consultant_date` (`consultant_id`, `booking_date`, `booking_status`),
          CONSTRAINT `fk_booking_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
          CONSTRAINT `fk_booking_consultant` FOREIGN KEY (`consultant_id`) REFERENCES `consultants` (`id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `consultant_questions` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `consultant_id` INT UNSIGNED DEFAULT NULL,
          `student_id` INT UNSIGNED DEFAULT NULL,
          `student_name` VARCHAR(140) NOT NULL,
          `email` VARCHAR(190) NOT NULL,
          `question` TEXT NOT NULL,
          `admin_reply` TEXT DEFAULT NULL,
          `status` ENUM('pending', 'answered', 'archived') NOT NULL DEFAULT 'pending',
          `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          KEY `idx_cq_consultant` (`consultant_id`, `status`),
          CONSTRAINT `fk_cq_consultant` FOREIGN KEY (`consultant_id`) REFERENCES `consultants` (`id`) ON DELETE SET NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `consultant_reviews` (
          `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
          `consultant_id` INT UNSIGNED NOT NULL,
          `booking_id` INT UNSIGNED NOT NULL,
          `student_id` INT UNSIGNED DEFAULT NULL,
          `student_name` VARCHAR(140) NOT NULL,
          `rating` TINYINT UNSIGNED NOT NULL,
          `review_text` TEXT NOT NULL,
          `status` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
          `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (`id`),
          UNIQUE KEY `uq_review_booking` (`booking_id`),
          KEY `idx_review_consultant` (`consultant_id`, `status`),
          CONSTRAINT `fk_review_consultant` FOREIGN KEY (`consultant_id`) REFERENCES `consultants` (`id`) ON DELETE CASCADE,
          CONSTRAINT `fk_review_booking` FOREIGN KEY (`booking_id`) REFERENCES `consultation_bookings` (`id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $pdo->exec("
        INSERT INTO `consultant_categories` (`id`, `slug`, `category_name`, `description`, `status`) VALUES
        (1, 'education', 'Education Consultants', 'School Education Guidance, College Education Guidance, Course Selection, Higher Education Guidance, Study Planning, Academic Improvement, Scholarship Guidance, and Admission Guidance.', 'active'),
        (2, 'career', 'Career Consultants', 'Career Path Guidance, Job Opportunities, Resume Preparation, Interview Preparation, Skill Development, Career Planning, and Career Transition Guidance.', 'active')
        ON DUPLICATE KEY UPDATE `category_name` = VALUES(`category_name`), `description` = VALUES(`description`)
    ");

    $done = true;
}
