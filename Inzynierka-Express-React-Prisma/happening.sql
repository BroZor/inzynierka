-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Lis 28, 2024 at 04:44 PM
-- Wersja serwera: 10.4.32-MariaDB
-- Wersja PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Schema mydb
-- -----------------------------------------------------

-- -----------------------------------------------------
-- Schema mydb
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS `mydb` DEFAULT CHARACTER SET utf8 ;
USE `mydb` ;
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `mydb`
--

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `category`
--

CREATE TABLE `category` (
  `id` int(11) NOT NULL,
  `name` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `category`
--

INSERT INTO `category` (`id`, `name`) VALUES
(8, 'Charity & Fundraising Events'),
(4, 'Concerts & Live Performances'),
(1, 'Conferences & Summits'),
(7, 'Exhibitions & Trade Shows'),
(3, 'Festivals & Fairs'),
(5, 'Networking & Social Events'),
(10, 'Parties & Celebrations'),
(6, 'Sports & Competitions'),
(9, 'Webinars & Online Meetups'),
(2, 'Workshops & Training Sessions');

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `city`
--

CREATE TABLE `city` (
  `id` int(11) NOT NULL,
  `name` varchar(60) NOT NULL,
  `State_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `city`
--

INSERT INTO `city` (`id`, `name`, `State_id`) VALUES
(1, 'Wrocław', 1),
(2, 'Legnica', 1),
(3, 'Jelenia Góra', 1),
(4, 'Bydgoszcz', 2),
(5, 'Toruń', 2),
(6, 'Włocławek', 2),
(7, 'Lublin', 3),
(8, 'Chełm', 3),
(9, 'Zamość', 3),
(10, 'Zielona Góra', 4),
(11, 'Gorzów Wielkopolski', 4),
(12, 'Łódź', 5),
(13, 'Piotrków Trybunalski', 5),
(14, 'Skierniewice', 5),
(15, 'Kraków', 6),
(16, 'Tarnów', 6),
(17, 'Nowy Sącz', 6),
(18, 'Warszawa', 7),
(19, 'Radom', 7),
(20, 'Płock', 7),
(21, 'Opole', 8),
(22, 'Rzeszów', 9),
(23, 'Przemyśl', 9),
(24, 'Stalowa Wola', 9),
(25, 'Białystok', 10),
(26, 'Suwałki', 10),
(27, 'Łomża', 10),
(28, 'Gdańsk', 11),
(29, 'Gdynia', 11),
(30, 'Sopot', 11),
(31, 'Katowice', 12),
(32, 'Częstochowa', 12),
(33, 'Sosnowiec', 12),
(34, 'Kielce', 13),
(35, 'Olsztyn', 14),
(36, 'Elbląg', 14),
(37, 'Poznań', 15),
(38, 'Kalisz', 15),
(39, 'Konin', 15),
(40, 'Szczecin', 16),
(41, 'Koszalin', 16),
(42, 'Świnoujście', 16),
(43, 'Stuttgart', 17),
(44, 'Karlsruhe', 17),
(45, 'Freiburg', 17),
(46, 'München', 18),
(47, 'Nürnberg', 18),
(48, 'Augsburg', 18),
(49, 'Berlin', 19),
(50, 'Potsdam', 20),
(51, 'Cottbus', 20),
(52, 'Brandenburg an der Havel', 20),
(53, 'Bremen', 21),
(54, 'Bremerhaven', 21),
(55, 'Hamburg', 22),
(56, 'Frankfurt am Main', 23),
(57, 'Wiesbaden', 23),
(58, 'Kassel', 23),
(59, 'Schwerin', 24),
(60, 'Rostock', 24),
(61, 'Neubrandenburg', 24),
(62, 'Hannover', 25),
(63, 'Braunschweig', 25),
(64, 'Osnabrück', 25),
(65, 'Köln', 26),
(66, 'Düsseldorf', 26),
(67, 'Dortmund', 26),
(68, 'Mainz', 27),
(69, 'Ludwigshafen', 27),
(70, 'Trier', 27),
(71, 'Saarbrücken', 28),
(72, 'Dresden', 29),
(73, 'Leipzig', 29),
(74, 'Chemnitz', 29),
(75, 'Magdeburg', 30),
(76, 'Halle', 30),
(77, 'Dessau', 30),
(78, 'Kiel', 31),
(79, 'Lübeck', 31),
(80, 'Flensburg', 31),
(81, 'Erfurt', 32),
(82, 'Jena', 32),
(83, 'Gera', 32),
(99, 'Paryż', 37),
(100, 'Boulogne-Billancourt', 37),
(101, 'Versailles', 37),
(102, 'Marsylia', 38),
(103, 'Nicea', 38),
(104, 'Toulon', 38),
(105, 'Lyon', 39),
(106, 'Grenoble', 39),
(107, 'Saint-Étienne', 39),
(108, 'Bordeaux', 40),
(109, 'Limoges', 40),
(110, 'Poitiers', 40),
(111, 'Tuluza', 41),
(112, 'Montpellier', 41),
(113, 'Nîmes', 41),
(114, 'Lille', 42),
(115, 'Amiens', 42),
(116, 'Roubaix', 42),
(117, 'Strasbourg', 43),
(118, 'Reims', 43),
(119, 'Metz', 43),
(120, 'Rennes', 44),
(121, 'Brest', 44),
(122, 'Quimper', 44),
(123, 'Rouen', 45),
(124, 'Caen', 45),
(125, 'Le Havre', 45),
(126, 'Nantes', 46),
(127, 'Angers', 46),
(128, 'Le Mans', 46),
(129, 'Orlean', 47),
(130, 'Tours', 47),
(131, 'Blois', 47),
(132, 'Dijon', 48),
(133, 'Besançon', 48),
(134, 'Chalon-sur-Saône', 48),
(135, 'Ajaccio', 49),
(136, 'Bastia', 49);

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `country`
--

CREATE TABLE `country` (
  `id` int(11) NOT NULL,
  `name` varchar(45) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `country`
--

INSERT INTO `country` (`id`, `name`) VALUES
(1, 'Polska'),
(2, 'Niemcy'),
(4, 'Francja');

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `credentials`
--

CREATE TABLE `credentials` (
  `id` int(11) NOT NULL,
  `login` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `refreshToken` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `credentials`
--

INSERT INTO `credentials` (`id`, `login`, `password`, `email`, `refreshToken`) VALUES
(1, 'admin12345', '$2b$10$Jj2lAkzlWWuLZ834FX/0keiXyyW49pexnuGnY.y.U9nY.jp39G6r6', 'admin@gmail.com', NULL),
(2, 'user12345', '$2b$10$gIURr8fFrm7OISZJOLjeJ.asBDBxGR2zn5oT2iU.yGUhLs6n3E1xK', 'user@gmail.com', NULL),
(3, 'konto123!', '$2b$10$XNyhaFZpbc28gGGeD27LI.xfTOkZgG/OcLoS.J7Qi7GY3q.FYhhVC', 'konto123@gmail.com', NULL);

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `event`
--

CREATE TABLE `event` (
  `id` int(11) NOT NULL,
  `User_id` int(11) NOT NULL,
  `name` varchar(120) NOT NULL,
  `description` text NOT NULL,
  `status` varchar(20) NOT NULL,
  `tags` varchar(255) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `ticket_cost` varchar(8) NOT NULL,
  `Country_id` int(11) NOT NULL,
  `State_id` int(11) NOT NULL,
  `City_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `event`
--

INSERT INTO `event` (`id`, `User_id`, `name`, `description`, `status`, `tags`, `website`, `ticket_cost`, `Country_id`, `State_id`, `City_id`) VALUES
(1, 2, 'School Sports Festival', 'The School Sports Festival is an annual event that promotes physical activity, healthy competition, and team spirit among students. It features a variety of sports, ranging from track and field events and team games to individual competitions such as long jump and ball throwing. The festival aims not only to enhance physical fitness but also to foster community integration, encourage healthy rivalry, and reinforce values like fair play, teamwork, and mutual support. It\'s a day full of excitement, joy, and sportsmanship!', 'active', '', '', '0', 1, 3, 7),
(2, 2, 'Cat yoga', 'Cat Yoga is a unique and playful yoga experience where participants practice traditional yoga poses in the company of friendly cats. The calming presence of cats enhances relaxation, reduces stress, and adds a fun, lighthearted element to the session. Whether they’re stretching alongside you, curling up on your mat, or playfully interacting, cats bring joy and tranquility to the practice. Cat yoga is perfect for animal lovers looking to combine mindfulness, movement, and the therapeutic benefits of feline companionship in a relaxed, welcoming environment.', 'active', '', 'https://example.com', '30', 4, 38, 103),
(3, 2, 'Charity for Kids! Winter time', 'Charity for Kids! Winter Time is a heartwarming initiative dedicated to supporting children in need during the winter season. This campaign focuses on providing essentials such as warm clothing, blankets, toys, and educational supplies to ensure every child stays warm, safe, and joyful throughout the colder months. Through donations, community events, and volunteer efforts, we aim to spread warmth, hope, and smiles. Join us in making this winter brighter for kids—because every child deserves comfort and happiness, no matter the weather!', 'active', '', '', '0', 1, 8, 21),
(4, 2, 'Bad inappropriate name Event', 'Bad inappropriate name Event description.', 'active', '', '', '700', 1, 14, 36);

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `event_category`
--

CREATE TABLE `event_category` (
  `Event_id` int(11) NOT NULL,
  `Category_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `event_category`
--

INSERT INTO `event_category` (`Event_id`, `Category_id`) VALUES
(1, 2),
(1, 5);

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `event_date`
--

CREATE TABLE `event_date` (
  `id` int(11) NOT NULL,
  `date` datetime(1) NOT NULL,
  `Event_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `event_date`
--

INSERT INTO `event_date` (`id`, `date`, `Event_id`) VALUES
(1, '2024-11-29 00:00:00.0', 1),
(2, '2024-11-29 00:00:00.0', 2),
(3, '2024-11-30 00:00:00.0', 2),
(4, '2024-12-11 00:00:00.0', 3),
(5, '2024-12-13 00:00:00.0', 3),
(6, '2024-12-12 00:00:00.0', 3),
(7, '2024-12-14 00:00:00.0', 3),
(8, '2024-12-15 00:00:00.0', 3),
(9, '2024-12-16 00:00:00.0', 3),
(10, '2024-11-29 00:00:00.0', 4);

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `event_image`
--

CREATE TABLE `event_image` (
  `id` int(11) NOT NULL,
  `image_path` varchar(255) NOT NULL,
  `Event_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `event_promotion`
--

CREATE TABLE `event_promotion` (
  `Event_id` int(11) NOT NULL,
  `Promotion_id` int(11) NOT NULL,
  `timespan` varchar(45) NOT NULL,
  `time_end` datetime(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `event_topic`
--

CREATE TABLE `event_topic` (
  `Event_id` int(11) NOT NULL,
  `Topic_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `event_topic`
--

INSERT INTO `event_topic` (`Event_id`, `Topic_id`) VALUES
(1, 4),
(1, 13),
(1, 14),
(1, 20),
(3, 2),
(3, 6),
(3, 14);

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `opinion`
--

CREATE TABLE `opinion` (
  `id` int(11) NOT NULL,
  `rating` int(11) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `Event_id` int(11) NOT NULL,
  `User_id` int(11) NOT NULL,
  `status` varchar(20) NOT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `opinion`
--

INSERT INTO `opinion` (`id`, `rating`, `description`, `Event_id`, `User_id`, `status`, `created_at`) VALUES
(1, 5, 'This is amazing!', 2, 3, 'active', '2024-11-28 15:42:16');

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `promotion`
--

CREATE TABLE `promotion` (
  `id` int(11) NOT NULL,
  `name` varchar(45) NOT NULL,
  `cost` varchar(45) NOT NULL,
  `description` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `report_event`
--

CREATE TABLE `report_event` (
  `id` int(11) NOT NULL,
  `Event_id` int(11) NOT NULL,
  `User_id` int(11) NOT NULL,
  `description` varchar(255) NOT NULL,
  `status` varchar(20) DEFAULT NULL,
  `Admin_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `report_event`
--

INSERT INTO `report_event` (`id`, `Event_id`, `User_id`, `description`, `status`, `Admin_id`) VALUES
(1, 2, 2, 'bad naming', 'active', NULL),
(2, 4, 2, 'inappropriate naming', 'active', NULL);

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `report_opinion`
--

CREATE TABLE `report_opinion` (
  `id` int(11) NOT NULL,
  `User_id` int(11) NOT NULL,
  `Opinion_id` int(11) NOT NULL,
  `status` varchar(20) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `Admin_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `report_opinion`
--

INSERT INTO `report_opinion` (`id`, `User_id`, `Opinion_id`, `status`, `description`, `Admin_id`) VALUES
(1, 3, 1, 'active', 'Content is not wanted here. Seems like a spam', NULL);

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `saved_event`
--

CREATE TABLE `saved_event` (
  `id` int(11) NOT NULL,
  `status` varchar(20) NOT NULL,
  `User_id` int(11) NOT NULL,
  `Event_Dates_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `saved_event`
--

INSERT INTO `saved_event` (`id`, `status`, `User_id`, `Event_Dates_id`) VALUES
(1, 'Not Interested', 3, 2),
(2, 'Attending', 3, 2);

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `state`
--

CREATE TABLE `state` (
  `id` int(11) NOT NULL,
  `name` varchar(80) NOT NULL,
  `Country_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `state`
--

INSERT INTO `state` (`id`, `name`, `Country_id`) VALUES
(1, 'Dolnośląskie', 1),
(2, 'Kujawsko-Pomorskie', 1),
(3, 'Lubelskie', 1),
(4, 'Lubuskie', 1),
(5, 'Łódzkie', 1),
(6, 'Małopolskie', 1),
(7, 'Mazowieckie', 1),
(8, 'Opolskie', 1),
(9, 'Podkarpackie', 1),
(10, 'Podlaskie', 1),
(11, 'Pomorskie', 1),
(12, 'Śląskie', 1),
(13, 'Świętokrzyskie', 1),
(14, 'Warmińsko-Mazurskie', 1),
(15, 'Wielkopolskie', 1),
(16, 'Zachodniopomorskie', 1),
(17, 'Baden-Württemberg', 2),
(18, 'Bayern', 2),
(19, 'Berlin', 2),
(20, 'Brandenburg', 2),
(21, 'Bremen', 2),
(22, 'Hamburg', 2),
(23, 'Hessen', 2),
(24, 'Mecklenburg-Vorpommern', 2),
(25, 'Niedersachsen', 2),
(26, 'Nordrhein-Westfalen', 2),
(27, 'Rheinland-Pfalz', 2),
(28, 'Saarland', 2),
(29, 'Sachsen', 2),
(30, 'Sachsen-Anhalt', 2),
(31, 'Schleswig-Holstein', 2),
(32, 'Thüringen', 2),
(37, 'Île-de-France', 4),
(38, 'Provence-Alpes-Côte dAzur', 4),
(39, 'Auvergne-Rhône-Alpes', 4),
(40, 'Nouvelle-Aquitaine', 4),
(41, 'Occitanie', 4),
(42, 'Hauts-de-France', 4),
(43, 'Grand Est', 4),
(44, 'Bretagne', 4),
(45, 'Normandie', 4),
(46, 'Pays de la Loire', 4),
(47, 'Centre-Val de Loire', 4),
(48, 'Bourgogne-Franche-Comté', 4),
(49, 'Corse', 4);

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `topic`
--

CREATE TABLE `topic` (
  `id` int(11) NOT NULL,
  `name` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `topic`
--

INSERT INTO `topic` (`id`, `name`) VALUES
(1, 'Art'),
(19, 'Astronomy'),
(18, 'Coding'),
(12, 'Comedy'),
(5, 'Cooking'),
(16, 'Crafts'),
(11, 'Dance'),
(7, 'Fashion'),
(8, 'Fitness'),
(3, 'Gaming'),
(9, 'Gardening'),
(15, 'Hiking'),
(20, 'Meditation'),
(2, 'Music'),
(14, 'Painting'),
(4, 'Photography'),
(17, 'Theater'),
(6, 'Travel'),
(10, 'Writing'),
(13, 'Yoga');

-- --------------------------------------------------------

--
-- Struktura tabeli dla tabeli `user`
--

CREATE TABLE `user` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `status` varchar(20) NOT NULL,
  `Credentials_id` int(11) NOT NULL,
  `admin` tinyint(4) NOT NULL,
  `firstname` varchar(100) NOT NULL,
  `surname` varchar(100) NOT NULL,
  `birthdate` date NOT NULL,
  `Country_id` int(11) DEFAULT NULL,
  `State_id` int(11) DEFAULT NULL,
  `City_id` int(11) DEFAULT NULL,
  `picture` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `status_changed_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_general_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`id`, `name`, `status`, `Credentials_id`, `admin`, `firstname`, `surname`, `birthdate`, `Country_id`, `State_id`, `City_id`, `picture`, `created_at`, `status_changed_at`) VALUES
(1, 'admin12345', 'active', 1, 1, 'admin', 'admin', '2004-03-11', 1, 7, 18, '/profile-picture-2.png', '2024-11-28 15:12:45', '2024-11-28 15:12:45'),
(2, 'user12345', 'active', 2, 0, 'user', 'user', '2005-07-28', 1, 3, 7, '/profile-picture-2.png', '2024-11-28 15:13:32', '2024-11-28 15:13:32'),
(3, 'konto123!', 'active', 3, 0, 'konto123', 'konto123', '2000-02-09', 1, 14, 35, '/profile-picture-2.png', '2024-11-28 15:39:30', '2024-11-28 15:39:30');

--
-- Indeksy dla zrzutów tabel
--

--
-- Indeksy dla tabeli `category`
--
ALTER TABLE `category`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name_UNIQUE` (`name`);

--
-- Indeksy dla tabeli `city`
--
ALTER TABLE `city`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_Cities_States1_idx` (`State_id`);

--
-- Indeksy dla tabeli `country`
--
ALTER TABLE `country`
  ADD PRIMARY KEY (`id`);

--
-- Indeksy dla tabeli `credentials`
--
ALTER TABLE `credentials`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `login_UNIQUE` (`login`),
  ADD UNIQUE KEY `email_UNIQUE` (`email`);

--
-- Indeksy dla tabeli `event`
--
ALTER TABLE `event`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_Event_User1_idx` (`User_id`),
  ADD KEY `fk_Event_Country1_idx` (`Country_id`),
  ADD KEY `fk_Event_State1_idx` (`State_id`),
  ADD KEY `fk_Event_City1_idx` (`City_id`);

--
-- Indeksy dla tabeli `event_category`
--
ALTER TABLE `event_category`
  ADD PRIMARY KEY (`Event_id`,`Category_id`),
  ADD KEY `fk_Event_has_Category_Category1_idx` (`Category_id`),
  ADD KEY `fk_Event_has_Category_Event1_idx` (`Event_id`);

--
-- Indeksy dla tabeli `event_date`
--
ALTER TABLE `event_date`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_Event_Dates_Event1_idx` (`Event_id`);

--
-- Indeksy dla tabeli `event_image`
--
ALTER TABLE `event_image`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_Gallery_Event1_idx` (`Event_id`);

--
-- Indeksy dla tabeli `event_promotion`
--
ALTER TABLE `event_promotion`
  ADD PRIMARY KEY (`Event_id`,`Promotion_id`),
  ADD KEY `fk_Event_has_Promotion_Promotion1_idx` (`Promotion_id`),
  ADD KEY `fk_Event_has_Promotion_Event1_idx` (`Event_id`);

--
-- Indeksy dla tabeli `event_topic`
--
ALTER TABLE `event_topic`
  ADD PRIMARY KEY (`Event_id`,`Topic_id`),
  ADD KEY `fk_Event_has_Topic_Topic1_idx` (`Topic_id`),
  ADD KEY `fk_Event_has_Topic_Event1_idx` (`Event_id`);

--
-- Indeksy dla tabeli `opinion`
--
ALTER TABLE `opinion`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_Opinion_Event1_idx` (`Event_id`),
  ADD KEY `fk_Opinion_User1_idx` (`User_id`);

--
-- Indeksy dla tabeli `promotion`
--
ALTER TABLE `promotion`
  ADD PRIMARY KEY (`id`);

--
-- Indeksy dla tabeli `report_event`
--
ALTER TABLE `report_event`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_Report_Event_Event1_idx` (`Event_id`),
  ADD KEY `fk_Report_Event_User1_idx` (`User_id`),
  ADD KEY `fk_Report_Event_User2_idx` (`Admin_id`);

--
-- Indeksy dla tabeli `report_opinion`
--
ALTER TABLE `report_opinion`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_Report_User1_idx` (`User_id`),
  ADD KEY `fk_Report_Opinion1_idx` (`Opinion_id`),
  ADD KEY `fk_Report_Opinion_User1_idx` (`Admin_id`);

--
-- Indeksy dla tabeli `saved_event`
--
ALTER TABLE `saved_event`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_Saved_Event_User1_idx` (`User_id`),
  ADD KEY `fk_Saved_Event_Event_Dates1_idx` (`Event_Dates_id`);

--
-- Indeksy dla tabeli `state`
--
ALTER TABLE `state`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_States_Countries1_idx` (`Country_id`);

--
-- Indeksy dla tabeli `topic`
--
ALTER TABLE `topic`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name_UNIQUE` (`name`);

--
-- Indeksy dla tabeli `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name_UNIQUE` (`name`),
  ADD KEY `fk_User_Credentials_idx` (`Credentials_id`),
  ADD KEY `fk_User_Country1_idx` (`Country_id`),
  ADD KEY `fk_User_State1_idx` (`State_id`),
  ADD KEY `fk_User_City1_idx` (`City_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `category`
--
ALTER TABLE `category`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `city`
--
ALTER TABLE `city`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=137;

--
-- AUTO_INCREMENT for table `country`
--
ALTER TABLE `country`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `credentials`
--
ALTER TABLE `credentials`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `event`
--
ALTER TABLE `event`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `event_category`
--
ALTER TABLE `event_category`
  MODIFY `Event_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `event_date`
--
ALTER TABLE `event_date`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `event_image`
--
ALTER TABLE `event_image`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `event_promotion`
--
ALTER TABLE `event_promotion`
  MODIFY `Event_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `event_topic`
--
ALTER TABLE `event_topic`
  MODIFY `Event_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `opinion`
--
ALTER TABLE `opinion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `promotion`
--
ALTER TABLE `promotion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `report_event`
--
ALTER TABLE `report_event`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `report_opinion`
--
ALTER TABLE `report_opinion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `saved_event`
--
ALTER TABLE `saved_event`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `state`
--
ALTER TABLE `state`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=50;

--
-- AUTO_INCREMENT for table `topic`
--
ALTER TABLE `topic`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `city`
--
ALTER TABLE `city`
  ADD CONSTRAINT `fk_Cities_States1` FOREIGN KEY (`State_id`) REFERENCES `state` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `event`
--
ALTER TABLE `event`
  ADD CONSTRAINT `fk_Event_City1` FOREIGN KEY (`City_id`) REFERENCES `city` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Event_Country1` FOREIGN KEY (`Country_id`) REFERENCES `country` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Event_State1` FOREIGN KEY (`State_id`) REFERENCES `state` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Event_User1` FOREIGN KEY (`User_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `event_category`
--
ALTER TABLE `event_category`
  ADD CONSTRAINT `fk_Event_has_Category_Category1` FOREIGN KEY (`Category_id`) REFERENCES `category` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Event_has_Category_Event1` FOREIGN KEY (`Event_id`) REFERENCES `event` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `event_date`
--
ALTER TABLE `event_date`
  ADD CONSTRAINT `fk_Event_Dates_Event1` FOREIGN KEY (`Event_id`) REFERENCES `event` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `event_image`
--
ALTER TABLE `event_image`
  ADD CONSTRAINT `fk_Gallery_Event1` FOREIGN KEY (`Event_id`) REFERENCES `event` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `event_promotion`
--
ALTER TABLE `event_promotion`
  ADD CONSTRAINT `fk_Event_has_Promotion_Event1` FOREIGN KEY (`Event_id`) REFERENCES `event` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Event_has_Promotion_Promotion1` FOREIGN KEY (`Promotion_id`) REFERENCES `promotion` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `event_topic`
--
ALTER TABLE `event_topic`
  ADD CONSTRAINT `fk_Event_has_Topic_Event1` FOREIGN KEY (`Event_id`) REFERENCES `event` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Event_has_Topic_Topic1` FOREIGN KEY (`Topic_id`) REFERENCES `topic` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `opinion`
--
ALTER TABLE `opinion`
  ADD CONSTRAINT `fk_Opinion_Event1` FOREIGN KEY (`Event_id`) REFERENCES `event` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Opinion_User1` FOREIGN KEY (`User_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `report_event`
--
ALTER TABLE `report_event`
  ADD CONSTRAINT `fk_Report_Event_Event1` FOREIGN KEY (`Event_id`) REFERENCES `event` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Report_Event_User1` FOREIGN KEY (`User_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Report_Event_User2` FOREIGN KEY (`Admin_id`) REFERENCES `user` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Constraints for table `report_opinion`
--
ALTER TABLE `report_opinion`
  ADD CONSTRAINT `fk_Report_Opinion1` FOREIGN KEY (`Opinion_id`) REFERENCES `opinion` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Report_Opinion_User1` FOREIGN KEY (`Admin_id`) REFERENCES `user` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Report_User1` FOREIGN KEY (`User_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `saved_event`
--
ALTER TABLE `saved_event`
  ADD CONSTRAINT `fk_Saved_Event_Event_Dates1` FOREIGN KEY (`Event_Dates_id`) REFERENCES `event_date` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Saved_Event_User1` FOREIGN KEY (`User_id`) REFERENCES `user` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `state`
--
ALTER TABLE `state`
  ADD CONSTRAINT `fk_States_Countries1` FOREIGN KEY (`Country_id`) REFERENCES `country` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `user`
--
ALTER TABLE `user`
  ADD CONSTRAINT `fk_User_City1` FOREIGN KEY (`City_id`) REFERENCES `city` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_User_Country1` FOREIGN KEY (`Country_id`) REFERENCES `country` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_User_Credentials` FOREIGN KEY (`Credentials_id`) REFERENCES `credentials` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_User_State1` FOREIGN KEY (`State_id`) REFERENCES `state` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
