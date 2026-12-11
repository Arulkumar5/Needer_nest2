-- NEEDERS NEST - Migration for School Students & Adults Course Structure
USE `needers_nest`;

ALTER TABLE `courses`
  MODIFY COLUMN `level` ENUM('Beginner', 'Intermediate', 'Advanced') DEFAULT NULL,
  MODIFY COLUMN `course_type` ENUM('free', 'paid') DEFAULT NULL,
  MODIFY COLUMN `short_description` TEXT DEFAULT NULL;

DELETE FROM `course_categories`;
DELETE FROM `courses`;
ALTER TABLE `courses` AUTO_INCREMENT = 1;

INSERT INTO `courses` (`id`, `slug`, `title`, `topic`, `level`, `course_type`, `price`, `old_price`, `duration`, `badge_label`, `image_url`, `short_description`, `is_available`) VALUES
(1, 'tamil-alphabet-and-reading-basics', 'Tamil Alphabet and Reading Basics', 'Tamil', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/tamil-alphabet.png', NULL, 1),
(2, 'tamil-handwriting', 'Tamil Handwriting', 'Tamil', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/tamil-handwriting.jpg', NULL, 1),
(3, 'creative-writing-in-tamil', 'Creative Writing in Tamil', 'Tamil', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/tamil-creative-writing.jpg', NULL, 1),
(4, 'tamil-public-speaking', 'Tamil Public Speaking', 'Tamil', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/tamil-public-speaking.jpg', NULL, 1),
(5, 'phonics', 'Phonics', 'English', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/phonics.jpg', NULL, 1),
(6, 'spoken-english', 'Spoken English', 'English', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/spoken-english.jpg', NULL, 1),
(7, 'english-grammar', 'English Grammar', 'English', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/english-grammar.jpg', NULL, 1),
(8, 'paragraph-and-essay-writing', 'Paragraph and Essay Writing', 'English', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/paragraph-essay-writing.png', NULL, 1),
(9, 'story-telling', 'Story Telling', 'English', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/story-telling.jpg', NULL, 1),
(10, 'public-speaking-and-presentation', 'Public Speaking and Presentation', 'English', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/public-speaking-presentation.jpg', NULL, 1),
(11, 'number-ninjas', 'Number Ninjas', 'Mathematics', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/number-ninjas.jpg', NULL, 1),
(12, 'tables-and-operation-boot-camp', 'Tables and Operation Boot Camp', 'Mathematics', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/tables-operation-bootcamp.jpg', NULL, 1),
(13, 'basic-math', 'Basic Math', 'Mathematics', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/basic-math.png', NULL, 1),
(14, 'computer-basics', 'Computer Basics', 'Technology', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/computer-basics.png', NULL, 1),
(15, 'web-design-basics', 'Web Design Basics', 'Technology', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/web-design-basics.png', NULL, 1),
(16, 'presentation-pro', 'Presentation Pro', 'Technology', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/presentation-pro.jpg', NULL, 1),
(17, 'ms-office', 'MS Office', 'Technology', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/ms-office.png', NULL, 1),
(18, 'introduction-to-ai', 'Introduction to AI', 'Technology', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/introduction-to-ai.png', NULL, 1),
(19, 'canva', 'Canva', 'Technology', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/canva.png', NULL, 1),
(20, 'chess', 'Chess', 'Games', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/chess.jpg', NULL, 1),
(21, 'rubiks-cube', 'Rubik''s Cube', 'Games', NULL, NULL, 0.00, NULL, NULL, NULL, 'images/rubiks-cube.jpg', NULL, 1);

INSERT INTO `course_categories` (`course_id`, `category_slug`) VALUES
(1, 'school'), (2, 'school'), (3, 'school'), (4, 'school'),
(5, 'school'), (6, 'school'), (7, 'school'), (8, 'school'), (9, 'school'), (10, 'school'),
(11, 'school'), (12, 'school'), (13, 'school'),
(14, 'school'), (15, 'school'), (16, 'school'), (17, 'school'), (18, 'school'), (19, 'school'),
(20, 'school'), (21, 'school');
