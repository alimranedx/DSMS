-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: localhost    Database: advance_international_school
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `advance_international_school`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `advance_international_school` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `advance_international_school`;

--
-- Table structure for table `academic_holidays`
--

DROP TABLE IF EXISTS `academic_holidays`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `academic_holidays` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `titleEn` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `titleBn` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `holidayType` enum('GOVT','RELIGIOUS','VACATION','EVENT') COLLATE utf8mb4_unicode_ci NOT NULL,
  `startDate` date NOT NULL,
  `endDate` date NOT NULL,
  `note` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `academic_holidays_campusId_startDate_idx` (`campusId`,`startDate`),
  CONSTRAINT `academic_holidays_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `academic_holidays`
--

LOCK TABLES `academic_holidays` WRITE;
/*!40000 ALTER TABLE `academic_holidays` DISABLE KEYS */;
INSERT INTO `academic_holidays` VALUES ('cmybbrniz005qtqzgv9zphjys','cmyb5l33x0000tqvkaj0eke7z','Shaheed Day & International Mother Language Day','শহীদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস','GOVT','2027-02-21','2027-02-21',NULL,'2026-12-31 08:51:43.451'),('cmybbrniz005rtqzgvwachlrj','cmyb5l33x0000tqvkaj0eke7z','Eid-ul-Fitr Holidays','ঈদ-উল-ফিতর ছুটি','RELIGIOUS','2027-03-08','2027-03-14',NULL,'2026-12-31 08:51:43.451'),('cmybbrniz005stqzg0q55xnpd','cmyb5l33x0000tqvkaj0eke7z','Independence & National Day','স্বাধীনতা ও জাতীয় দিবস','GOVT','2027-03-26','2027-03-26',NULL,'2026-12-31 08:51:43.451'),('cmybbrniz005ttqzgugbkqjjw','cmyb5l33x0000tqvkaj0eke7z','Pahela Boishakh (Bengali New Year)','পহেলা বৈশাখ (বাংলা নববর্ষ)','EVENT','2027-04-14','2027-04-14',NULL,'2026-12-31 08:51:43.451'),('cmybbrniz005utqzgf7i444c3','cmyb5l33x0000tqvkaj0eke7z','May Day','মে দিবস','GOVT','2027-05-01','2027-05-01',NULL,'2026-12-31 08:51:43.451'),('cmybbrniz005vtqzg8v47r0t9','cmyb5l33x0000tqvkaj0eke7z','Eid-ul-Adha Holidays','ঈদ-উল-আযহা ছুটি','RELIGIOUS','2027-05-15','2027-05-22',NULL,'2026-12-31 08:51:43.451'),('cmybbrniz005wtqzg0yjx62kc','cmyb5l33x0000tqvkaj0eke7z','Durga Puja','দুর্গাপূজা','RELIGIOUS','2027-10-08','2027-10-10',NULL,'2026-12-31 08:51:43.451'),('cmybbrniz005xtqzgismhcf98','cmyb5l33x0000tqvkaj0eke7z','Victory Day','বিজয় দিবস','GOVT','2027-12-16','2027-12-16',NULL,'2026-12-31 08:51:43.451');
/*!40000 ALTER TABLE `academic_holidays` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `academic_versions`
--

DROP TABLE IF EXISTS `academic_versions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `academic_versions` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameEn` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameBn` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `academic_versions_code_key` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `academic_versions`
--

LOCK TABLES `academic_versions` WRITE;
/*!40000 ALTER TABLE `academic_versions` DISABLE KEYS */;
INSERT INTO `academic_versions` VALUES ('cmyb5l34n0003tqvkmvgssgqc','BANGLA','Bangla Version','বাংলা ভার্সন',1,'2026-12-31 05:58:39.383'),('cmyb5l34w0004tqvk3a0fp4e9','ENGLISH','English Version','ইংরেজি ভার্সন',1,'2026-12-31 05:58:39.392');
/*!40000 ALTER TABLE `academic_versions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `academic_years`
--

DROP TABLE IF EXISTS `academic_years`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `academic_years` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `year` int NOT NULL,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `startDate` date NOT NULL,
  `endDate` date NOT NULL,
  `isCurrent` tinyint(1) NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `academic_years_campusId_year_key` (`campusId`,`year`),
  CONSTRAINT `academic_years_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `academic_years`
--

LOCK TABLES `academic_years` WRITE;
/*!40000 ALTER TABLE `academic_years` DISABLE KEYS */;
INSERT INTO `academic_years` VALUES ('cmyb5l34d0002tqvktz3oscsz','cmyb5l33x0000tqvkaj0eke7z',2027,'2027','2027-01-01','2027-12-31',1,'2026-12-31 05:58:39.373','2026-12-31 05:58:39.373');
/*!40000 ALTER TABLE `academic_years` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admission_fee_items`
--

DROP TABLE IF EXISTS `admission_fee_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admission_fee_items` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `versionCode` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ALL',
  `classLevelId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category` enum('ADMISSION','SESSION','MONTHLY_TUITION','BOOKS_STATIONERY','UNIFORM_ID','EXAM_FEE','OPTIONAL_SERVICE','OTHER') COLLATE utf8mb4_unicode_ci NOT NULL,
  `labelEn` varchar(140) COLLATE utf8mb4_unicode_ci NOT NULL,
  `labelBn` varchar(140) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `billingCycle` enum('ONE_TIME','YEARLY','MONTHLY','PER_TERM','OPTIONAL') COLLATE utf8mb4_unicode_ci NOT NULL,
  `noteEn` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `noteBn` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sortOrder` int NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `admission_fee_items_campusId_versionCode_category_sortOrder_idx` (`campusId`,`versionCode`,`category`,`sortOrder`),
  KEY `admission_fee_items_classLevelId_fkey` (`classLevelId`),
  CONSTRAINT `admission_fee_items_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `admission_fee_items_classLevelId_fkey` FOREIGN KEY (`classLevelId`) REFERENCES `class_levels` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admission_fee_items`
--

LOCK TABLES `admission_fee_items` WRITE;
/*!40000 ALTER TABLE `admission_fee_items` DISABLE KEYS */;
INSERT INTO `admission_fee_items` VALUES ('cmyb89g9m004atqb4q46b4u38','cmyb5l33x0000tqvkaj0eke7z','BANGLA',NULL,'ADMISSION','Admission Fee (New Student)','ভর্তি ফি (নতুন শিক্ষার্থী)',8000.00,'ONE_TIME','One-time fee at initial enrollment','নতুন ভর্তির সময় এককালীন প্রদেয়',1,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9m004btqb4v7skqbzx','cmyb5l33x0000tqvkaj0eke7z','ENGLISH',NULL,'ADMISSION','Admission Fee (New Student)','ভর্তি ফি (নতুন শিক্ষার্থী)',10000.00,'ONE_TIME','One-time fee at initial enrollment','নতুন ভর্তির সময় এককালীন প্রদেয়',1,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9m004ctqb456zmiq3q','cmyb5l33x0000tqvkaj0eke7z','ALL',NULL,'SESSION','Annual Session / Re-admission Charge','বার্ষিক সেশন / পুনঃভর্তি চার্জ',4500.00,'YEARLY','Covers annual development, calendar & activities','বার্ষিক উন্নয়ন, ক্যালেন্ডার ও সহশিক্ষা কার্যক্রম অন্তর্ভুক্ত',2,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9m004dtqb4s2vdssqp','cmyb5l33x0000tqvkaj0eke7z','BANGLA',NULL,'MONTHLY_TUITION','Monthly Tuition Fee','মাসিক বেতন (টিউশন ফি)',2200.00,'MONTHLY','Bangla Version standard monthly fee (due by 10th)','বাংলা ভার্সনের মাসিক বেতন (প্রতি মাসের ১০ তারিখের মধ্যে)',3,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9m004etqb4foosag5r','cmyb5l33x0000tqvkaj0eke7z','ENGLISH',NULL,'MONTHLY_TUITION','Monthly Tuition Fee','মাসিক বেতন (টিউশন ফি)',3200.00,'MONTHLY','English Version standard monthly fee (due by 10th)','ইংরেজি ভার্সনের মাসিক বেতন (প্রতি মাসের ১০ তারিখের মধ্যে)',3,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9n004ftqb47as3k3cy','cmyb5l33x0000tqvkaj0eke7z','ALL',NULL,'BOOKS_STATIONERY','Textbook Set (NCTB + Supplementary)','পাঠ্যবই সেট (এনসিটিবি ও সহায়ক বই)',2400.00,'YEARLY','Estimated bundle; varies slightly by class','আনুমানিক মূল্য; শ্রেণিভেদে সামান্য পরিবর্তিত হতে পারে',4,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9n004gtqb4l13rbfhf','cmyb5l33x0000tqvkaj0eke7z','ALL',NULL,'BOOKS_STATIONERY','Exercise Notebooks (Khata) & Stationery','খাতা ও স্টেশনারি প্যাকেজ',1200.00,'YEARLY','School-branded Bangla, English, Math & Drawing notebooks','স্কুল লোগোযুক্ত বাংলা, ইংরেজি, গণিত ও ড্রয়িং খাতা',5,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9n004htqb4tmujwvq6','cmyb5l33x0000tqvkaj0eke7z','ALL',NULL,'UNIFORM_ID','School Uniform (1 Complete Set)','স্কুল ইউনিফর্ম (১ সেট)',1600.00,'ONE_TIME','Shirt, pant/skirt, tie & shoulder badge','শার্ট, প্যান্ট/স্কার্ট, টাই ও শোল্ডার ব্যাজ',6,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9n004itqb49emmlivd','cmyb5l33x0000tqvkaj0eke7z','ALL',NULL,'UNIFORM_ID','Student ID Card, Ribbon & School Diary','আইডি কার্ড, রিবন ও স্কুল ডায়েরি',450.00,'YEARLY','Includes PVC QR ID card + Guardian pickup pass','QR যুক্ত PVC আইডি কার্ড ও অভিভাবক পিকআপ কার্ডসহ',7,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9n004jtqb40lhujntz','cmyb5l33x0000tqvkaj0eke7z','ALL',NULL,'EXAM_FEE','Term Examination Fee','সাময়িক পরীক্ষার ফি',600.00,'PER_TERM','3 terms per year (1st Term, Half-Yearly, Final)','বছরে ৩টি পরীক্ষা (১ম সাময়িক, অর্ধ-বার্ষিক, বার্ষিক)',8,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9n004ktqb4qiza4cz2','cmyb5l33x0000tqvkaj0eke7z','ALL',NULL,'OPTIONAL_SERVICE','Annual Class Party & Cultural Celebration','বার্ষিক ক্লাস পার্টি ও সাংস্কৃতিক উৎসব',800.00,'OPTIONAL','Includes refreshments, gifts & stage activities','খাবার, উপহার ও সাংস্কৃতিক আয়োজন অন্তর্ভুক্ত',9,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9n004ltqb4ehn4uzdq','cmyb5l33x0000tqvkaj0eke7z','ALL',NULL,'OPTIONAL_SERVICE','Annual Study Tour / Picnic','বার্ষিক শিক্ষা সফর / পিকনিক',1500.00,'OPTIONAL','Safe AC transport, meals & guided excursion','নিরাপদ পরিবহন, খাবার ও গাইডেড ভ্রমণসহ',10,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9n004mtqb446pyoalc','cmyb5l33x0000tqvkaj0eke7z','ALL',NULL,'OPTIONAL_SERVICE','School Van / Transport Service','স্কুল ভ্যান / পরিবহন সেবা',1500.00,'MONTHLY','Varies by distance/route within coverage area','দূরত্ব ও রুট অনুযায়ী ভাড়া নির্ধারিত হবে',11,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387'),('cmyb89g9n004ntqb4vrhkbq3u','cmyb5l33x0000tqvkaj0eke7z','ALL',NULL,'OPTIONAL_SERVICE','After-School Daycare & Guided Study','ডে-কেয়ার ও গাইডেড স্টাডি (ঐচ্ছিক)',2000.00,'MONTHLY','Caring supervision after morning shift till 3:00 PM','প্রভাতি শিফটের পর দুপুর ৩টা পর্যন্ত যত্নশীল তত্ত্বাবধান',12,1,'2026-12-31 07:13:35.387','2026-12-31 07:13:35.387');
/*!40000 ALTER TABLE `admission_fee_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admission_info_sections`
--

DROP TABLE IF EXISTS `admission_info_sections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admission_info_sections` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sectionType` enum('DOCUMENT','SCHOLARSHIP_DISCOUNT','NOTE','ADDITIONAL_INFO') COLLATE utf8mb4_unicode_ci NOT NULL,
  `titleEn` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `titleBn` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `bodyEn` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `bodyBn` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `sortOrder` int NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `admission_info_sections_campusId_sectionType_sortOrder_idx` (`campusId`,`sectionType`,`sortOrder`),
  CONSTRAINT `admission_info_sections_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admission_info_sections`
--

LOCK TABLES `admission_info_sections` WRITE;
/*!40000 ALTER TABLE `admission_info_sections` DISABLE KEYS */;
INSERT INTO `admission_info_sections` VALUES ('cmyb89ga9004xtqb4vhb0306q','cmyb5l33x0000tqvkaj0eke7z','DOCUMENT','Required Admission Documents','ভর্তির প্রয়োজনীয় কাগজপত্র','• Copy of 17-digit Birth Registration Certificate (BRN)\n• Copy of Father & Mother National ID (NID)\n• 3 passport-size color photos of the student\n• Photos & mobile numbers of authorized pickup person\n• Transfer Certificate (TC) from previous school (for Classes 1–5)','• শিক্ষার্থীর ১৭ ডিজিটের জন্ম নিবন্ধন সনদের (BRN) ফটোকপি\n• বাবা ও মায়ের জাতীয় পরিচয়পত্রের (NID) ফটোকপি\n• শিক্ষার্থীর পাসপোর্ট সাইজের ৩ কপি রঙিন ছবি\n• অনুমোদিত অভিভাবকের (Pickup Person) ছবি ও মোবাইল নম্বর\n• পূর্ববর্তী স্কুলের ছাড়পত্র (TC) — ১ম থেকে ৫ম শ্রেণির জন্য',1,1,'2026-12-31 07:13:35.410','2026-12-31 07:13:35.410'),('cmyb89gaa004ytqb4223mqhsk','cmyb5l33x0000tqvkaj0eke7z','SCHOLARSHIP_DISCOUNT','Sibling Discount & Fee Waivers','ভাই-বোন ছাড় ও ফি ওয়েভার','• 15% monthly tuition discount for the 2nd sibling enrolled at AIS.\n• Merit scholarships available for top term performers (Class 1–5).\n• Staff-child fee waiver applicable per school policy.','• একই স্কুলের ২য় সন্তানের মাসিক বেতনে ১৫% ছাড়।\n• ১ম থেকে ৫ম শ্রেণির মেধাবী শিক্ষার্থীদের জন্য বিশেষ বৃত্তি।\n• স্কুলের নীতিমালা অনুযায়ী শিক্ষক/স্টাফ সন্তানের জন্য বিশেষ ওয়েভার।',2,1,'2026-12-31 07:13:35.410','2026-12-31 07:13:35.410'),('cmyb89gaa004ztqb4h769p0eh','cmyb5l33x0000tqvkaj0eke7z','NOTE','Payment & Office Schedule Note','ফি পরিশোধ ও অফিস সময়সূচি','Monthly tuition fee is due by the 10th of each month. Cash and manual bKash/Nagad payments are accepted at the school office Sunday–Thursday (8:00 AM–4:00 PM). Closed Friday & Saturday. Online payment integration coming soon.','প্রতি মাসের ১০ তারিখের মধ্যে মাসিক বেতন পরিশোধ করতে হবে। রবি–বৃহঃ সকাল ৮:০০ থেকে বিকাল ৪:০০ পর্যন্ত অফিসে নগদ অথবা bKash/Nagad-এ ফি জমা দেওয়া যাবে। শুক্র–শনি বন্ধ।',3,1,'2026-12-31 07:13:35.410','2026-12-31 07:13:35.410');
/*!40000 ALTER TABLE `admission_info_sections` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admission_inquiries`
--

DROP TABLE IF EXISTS `admission_inquiries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admission_inquiries` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `classLevelId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `studentNameEn` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `studentNameBn` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gender` enum('MALE','FEMALE','OTHER') COLLATE utf8mb4_unicode_ci NOT NULL,
  `dateOfBirth` date NOT NULL,
  `versionCode` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `guardianName` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `guardianPhone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `guardianEmail` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `note` text COLLATE utf8mb4_unicode_ci,
  `officeNote` text COLLATE utf8mb4_unicode_ci,
  `status` enum('NEW','CONTACTED','INTERVIEW','APPROVED','ENROLLED','REJECTED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NEW',
  `convertedStudentId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `admission_inquiries_status_createdAt_idx` (`status`,`createdAt`),
  KEY `admission_inquiries_campusId_fkey` (`campusId`),
  KEY `admission_inquiries_classLevelId_fkey` (`classLevelId`),
  CONSTRAINT `admission_inquiries_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `admission_inquiries_classLevelId_fkey` FOREIGN KEY (`classLevelId`) REFERENCES `class_levels` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admission_inquiries`
--

LOCK TABLES `admission_inquiries` WRITE;
/*!40000 ALTER TABLE `admission_inquiries` DISABLE KEYS */;
INSERT INTO `admission_inquiries` VALUES ('cmybbrnj90064tqzgoxf8s12h','cmyb5l33x0000tqvkaj0eke7z','cmyb5l361000atqvkkvva00kb','Farhan Chowdhury','ফারহান চৌধুরী','MALE','2020-08-10','ENGLISH','Salma Chowdhury','01755000011',NULL,'Uttara, Dhaka','Interested in Morning Shift + School Van.',NULL,'NEW',NULL,'2026-12-31 08:51:43.462','2026-12-31 08:51:43.462');
/*!40000 ALTER TABLE `admission_inquiries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `actorUserId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `action` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `targetType` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `targetId` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `beforeJson` json DEFAULT NULL,
  `afterJson` json DEFAULT NULL,
  `ipAddress` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `audit_logs_targetType_targetId_idx` (`targetType`,`targetId`),
  KEY `audit_logs_actorUserId_createdAt_idx` (`actorUserId`,`createdAt`),
  CONSTRAINT `audit_logs_actorUserId_fkey` FOREIGN KEY (`actorUserId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES ('cmyb8b54a0007tqqor89mlxfd','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_CREATED','AdmissionFeeItem','cmyb8b5420005tqqou0n61fln','null','{\"amount\": 250, \"labelEn\": \"Smoke Test Charge\", \"versionCode\": \"ALL\"}',NULL,'2026-12-31 07:14:54.250'),('cmyb8b5520009tqqoeumeggph','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_UPDATED','AdmissionFeeItem','cmyb8b5420005tqqou0n61fln','{\"amount\": 250, \"labelEn\": \"Smoke Test Charge\"}','{\"amount\": 350, \"labelEn\": \"Smoke Test Updated\"}',NULL,'2026-12-31 07:14:54.279'),('cmyb8b55s000btqqooyj24ima','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_DELETED','AdmissionFeeItem','cmyb8b5420005tqqou0n61fln','{\"amount\": 350, \"labelEn\": \"Smoke Test Updated\"}','null',NULL,'2026-12-31 07:14:54.304');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `authorized_pickups`
--

DROP TABLE IF EXISTS `authorized_pickups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `authorized_pickups` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `studentId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fullName` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `relation` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nid` varchar(25) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `photoUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `qrToken` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `authorized_pickups_qrToken_key` (`qrToken`),
  KEY `authorized_pickups_studentId_idx` (`studentId`),
  CONSTRAINT `authorized_pickups_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `authorized_pickups`
--

LOCK TABLES `authorized_pickups` WRITE;
/*!40000 ALTER TABLE `authorized_pickups` DISABLE KEYS */;
INSERT INTO `authorized_pickups` VALUES ('cmyb9t9yh0057tq6w4wmgd9z1','cmyb5l4w5003jtqvkqtanw6rv','Md. Karim Rahman','Father','01711000001',NULL,NULL,'AIS-PICKUP-DEMO-001',1,'2026-12-31 07:56:59.946');
/*!40000 ALTER TABLE `authorized_pickups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `campuses`
--

DROP TABLE IF EXISTS `campuses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `campuses` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameEn` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameBn` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `addressEn` text COLLATE utf8mb4_unicode_ci,
  `addressBn` text COLLATE utf8mb4_unicode_ci,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `weekendDays` json NOT NULL,
  `timezone` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Asia/Dhaka',
  `isDefault` tinyint(1) NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `campuses_code_key` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `campuses`
--

LOCK TABLES `campuses` WRITE;
/*!40000 ALTER TABLE `campuses` DISABLE KEYS */;
INSERT INTO `campuses` VALUES ('cmyb5l33x0000tqvkaj0eke7z','AIS-MAIN','Advance International School','অ্যাডভান্স ইন্টারন্যাশনাল স্কুল','Dhaka, Bangladesh','ঢাকা, বাংলাদেশ','01700000000','info@ais.edu.bd','[\"FRI\", \"SAT\"]','Asia/Dhaka',1,1,'2026-12-31 05:58:39.357','2026-12-31 05:58:39.357');
/*!40000 ALTER TABLE `campuses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cashbook_entries`
--

DROP TABLE IF EXISTS `cashbook_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cashbook_entries` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('INCOME','EXPENSE') COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `method` enum('CASH','BKASH','NAGAD','ROCKET','BANK') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CASH',
  `entryDate` date NOT NULL,
  `note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `recordedById` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `cashbook_entries_type_entryDate_idx` (`type`,`entryDate`),
  KEY `cashbook_entries_campusId_fkey` (`campusId`),
  KEY `cashbook_entries_recordedById_fkey` (`recordedById`),
  CONSTRAINT `cashbook_entries_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `cashbook_entries_recordedById_fkey` FOREIGN KEY (`recordedById`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cashbook_entries`
--

LOCK TABLES `cashbook_entries` WRITE;
/*!40000 ALTER TABLE `cashbook_entries` DISABLE KEYS */;
INSERT INTO `cashbook_entries` VALUES ('cmyb8jsmo005atqqo249w5i5n','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Ayaan Rahman (AIS-RCP-2027-0001)',3200.00,'BKASH','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 07:21:37.968'),('cmyb8jsmo005btqqoph02ck9i','cmyb5l33x0000tqvkaj0eke7z','EXPENSE','Utilities','Classroom Electricity & Internet Bill',4500.00,'BANK','2026-12-28',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 07:21:37.968');
/*!40000 ALTER TABLE `cashbook_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `class_levels`
--

DROP TABLE IF EXISTS `class_levels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `class_levels` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameEn` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameBn` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sortOrder` int NOT NULL,
  `isEarlyYears` tinyint(1) NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `class_levels_code_key` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `class_levels`
--

LOCK TABLES `class_levels` WRITE;
/*!40000 ALTER TABLE `class_levels` DISABLE KEYS */;
INSERT INTO `class_levels` VALUES ('cmyb5l35g0007tqvk6q8qijc4','PLAY','Play','প্লে',1,1,1,'2026-12-31 05:58:39.412'),('cmyb5l35n0008tqvkudu5yg6m','NURSERY','Nursery','নার্সারি',2,1,1,'2026-12-31 05:58:39.419'),('cmyb5l35u0009tqvkotauchy3','KG','KG','কেজি',3,1,1,'2026-12-31 05:58:39.427'),('cmyb5l361000atqvkkvva00kb','CLASS_1','Class 1','১ম শ্রেণি',4,0,1,'2026-12-31 05:58:39.433'),('cmyb5l367000btqvk97f6f534','CLASS_2','Class 2','২য় শ্রেণি',5,0,1,'2026-12-31 05:58:39.439'),('cmyb5l36e000ctqvk7ahf8084','CLASS_3','Class 3','৩য় শ্রেণি',6,0,1,'2026-12-31 05:58:39.446'),('cmyb5l36k000dtqvka2wa79h2','CLASS_4','Class 4','৪র্থ শ্রেণি',7,0,1,'2026-12-31 05:58:39.452'),('cmyb5l36p000etqvk6e5p6wfs','CLASS_5','Class 5','৫ম শ্রেণি',8,0,1,'2026-12-31 05:58:39.457');
/*!40000 ALTER TABLE `class_levels` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `class_routine_slots`
--

DROP TABLE IF EXISTS `class_routine_slots`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `class_routine_slots` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sectionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subjectId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `teacherUserId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dayOfWeek` enum('SUN','MON','TUE','WED','THU') COLLATE utf8mb4_unicode_ci NOT NULL,
  `startTime` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `endTime` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `roomNumber` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `class_routine_slots_sectionId_dayOfWeek_startTime_idx` (`sectionId`,`dayOfWeek`,`startTime`),
  KEY `class_routine_slots_teacherUserId_dayOfWeek_startTime_idx` (`teacherUserId`,`dayOfWeek`,`startTime`),
  KEY `class_routine_slots_subjectId_fkey` (`subjectId`),
  CONSTRAINT `class_routine_slots_sectionId_fkey` FOREIGN KEY (`sectionId`) REFERENCES `sections` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `class_routine_slots_subjectId_fkey` FOREIGN KEY (`subjectId`) REFERENCES `subjects` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `class_routine_slots_teacherUserId_fkey` FOREIGN KEY (`teacherUserId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `class_routine_slots`
--

LOCK TABLES `class_routine_slots` WRITE;
/*!40000 ALTER TABLE `class_routine_slots` DISABLE KEYS */;
INSERT INTO `class_routine_slots` VALUES ('cmybbrnj5005ytqzg7oj5jr8y','cmyb5l37b000itqvktxpg1f3j','cmyb8jsl8004wtqqobncjwxby','cmyb5wp4c003ftq94mzc8oank','SUN','08:00','08:40','204','2026-12-31 08:51:43.457'),('cmybbrnj5005ztqzgeqgrynrz','cmyb5l37b000itqvktxpg1f3j','cmyb8jslf004xtqqoik7deixi','cmyb5wp4c003ftq94mzc8oank','SUN','08:45','09:25','204','2026-12-31 08:51:43.457'),('cmybbrnj50060tqzgw7s5puab','cmyb5l37b000itqvktxpg1f3j','cmyb8jslj004ytqqorzl7cbuq','cmyb5wp4c003ftq94mzc8oank','MON','08:00','08:40','204','2026-12-31 08:51:43.457'),('cmybbrnj50061tqzg13oqu4r6','cmyb5l37b000itqvktxpg1f3j','cmyb8jslo004ztqqoy8zk02m7','cmyb5wp4c003ftq94mzc8oank','TUE','08:00','08:40','204','2026-12-31 08:51:43.457'),('cmybbrnj50062tqzg9ab6l64h','cmyb5l37b000itqvktxpg1f3j','cmyb8jslx0051tqqonrbt43qv','cmyb5wp4c003ftq94mzc8oank','WED','09:30','10:10','204','2026-12-31 08:51:43.457');
/*!40000 ALTER TABLE `class_routine_slots` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `class_subjects`
--

DROP TABLE IF EXISTS `class_subjects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `class_subjects` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `classLevelId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `versionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subjectId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fullMarks` decimal(6,2) NOT NULL DEFAULT '100.00',
  `passMarks` decimal(6,2) NOT NULL DEFAULT '33.00',
  `sortOrder` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `class_subjects_classLevelId_versionId_subjectId_key` (`classLevelId`,`versionId`,`subjectId`),
  KEY `class_subjects_versionId_fkey` (`versionId`),
  KEY `class_subjects_subjectId_fkey` (`subjectId`),
  CONSTRAINT `class_subjects_classLevelId_fkey` FOREIGN KEY (`classLevelId`) REFERENCES `class_levels` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `class_subjects_subjectId_fkey` FOREIGN KEY (`subjectId`) REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `class_subjects_versionId_fkey` FOREIGN KEY (`versionId`) REFERENCES `academic_versions` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `class_subjects`
--

LOCK TABLES `class_subjects` WRITE;
/*!40000 ALTER TABLE `class_subjects` DISABLE KEYS */;
/*!40000 ALTER TABLE `class_subjects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exam_marks`
--

DROP TABLE IF EXISTS `exam_marks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exam_marks` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `examId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `studentId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sectionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subjectId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `writtenMarks` decimal(6,2) NOT NULL DEFAULT '0.00',
  `oralMarks` decimal(6,2) NOT NULL DEFAULT '0.00',
  `ctMarks` decimal(6,2) NOT NULL DEFAULT '0.00',
  `totalMarks` decimal(6,2) NOT NULL,
  `fullMarks` decimal(6,2) NOT NULL DEFAULT '100.00',
  `grade` varchar(5) COLLATE utf8mb4_unicode_ci NOT NULL,
  `gpa` decimal(3,2) NOT NULL,
  `remark` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `exam_marks_examId_studentId_subjectId_key` (`examId`,`studentId`,`subjectId`),
  KEY `exam_marks_examId_sectionId_idx` (`examId`,`sectionId`),
  KEY `exam_marks_studentId_fkey` (`studentId`),
  KEY `exam_marks_sectionId_fkey` (`sectionId`),
  KEY `exam_marks_subjectId_fkey` (`subjectId`),
  CONSTRAINT `exam_marks_examId_fkey` FOREIGN KEY (`examId`) REFERENCES `exams` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `exam_marks_sectionId_fkey` FOREIGN KEY (`sectionId`) REFERENCES `sections` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `exam_marks_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `exam_marks_subjectId_fkey` FOREIGN KEY (`subjectId`) REFERENCES `subjects` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exam_marks`
--

LOCK TABLES `exam_marks` WRITE;
/*!40000 ALTER TABLE `exam_marks` DISABLE KEYS */;
INSERT INTO `exam_marks` VALUES ('cmyb8jsmy005etqqobd8drhxc','cmyb8jsmu005dtqqocat6en3b','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','cmyb8jsl8004wtqqobncjwxby',68.00,10.00,10.00,88.00,100.00,'A+',5.00,NULL,'2026-12-31 07:21:37.978','2026-12-31 07:21:37.978'),('cmyb8jsmy005ftqqo3syll8nc','cmyb8jsmu005dtqqocat6en3b','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','cmyb8jslf004xtqqoik7deixi',62.00,9.00,11.00,82.00,100.00,'A+',5.00,NULL,'2026-12-31 07:21:37.978','2026-12-31 07:21:37.978'),('cmyb8jsmy005gtqqoynh65dgi','cmyb8jsmu005dtqqocat6en3b','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','cmyb8jslj004ytqqorzl7cbuq',70.00,8.00,12.00,90.00,100.00,'A+',5.00,NULL,'2026-12-31 07:21:37.978','2026-12-31 07:21:37.978');
/*!40000 ALTER TABLE `exam_marks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exams`
--

DROP TABLE IF EXISTS `exams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exams` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `academicYearId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameEn` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameBn` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `termCode` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `startDate` date DEFAULT NULL,
  `endDate` date DEFAULT NULL,
  `isPublished` tinyint(1) NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `exams_academicYearId_isPublished_idx` (`academicYearId`,`isPublished`),
  KEY `exams_campusId_fkey` (`campusId`),
  CONSTRAINT `exams_academicYearId_fkey` FOREIGN KEY (`academicYearId`) REFERENCES `academic_years` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `exams_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exams`
--

LOCK TABLES `exams` WRITE;
/*!40000 ALTER TABLE `exams` DISABLE KEYS */;
INSERT INTO `exams` VALUES ('cmyb8jsmu005dtqqocat6en3b','cmyb5l33x0000tqvkaj0eke7z','cmyb5l34d0002tqvktz3oscsz','1st Term Examination 2027','১ম সাময়িক পরীক্ষা ২০২৭','TERM_1','2027-04-05',NULL,1,'2026-12-31 07:21:37.974','2026-12-31 07:21:37.974');
/*!40000 ALTER TABLE `exams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fee_invoices`
--

DROP TABLE IF EXISTS `fee_invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `fee_invoices` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `studentId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `invoiceNo` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `billingPeriod` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amountDue` decimal(12,2) NOT NULL,
  `discount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `amountPaid` decimal(12,2) NOT NULL DEFAULT '0.00',
  `status` enum('UNPAID','PARTIAL','PAID','VOID') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UNPAID',
  `dueDate` date DEFAULT NULL,
  `note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `fee_invoices_invoiceNo_key` (`invoiceNo`),
  UNIQUE KEY `fee_invoices_studentId_billingPeriod_title_key` (`studentId`,`billingPeriod`,`title`),
  KEY `fee_invoices_status_billingPeriod_idx` (`status`,`billingPeriod`),
  KEY `fee_invoices_campusId_fkey` (`campusId`),
  CONSTRAINT `fee_invoices_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fee_invoices_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fee_invoices`
--

LOCK TABLES `fee_invoices` WRITE;
/*!40000 ALTER TABLE `fee_invoices` DISABLE KEYS */;
INSERT INTO `fee_invoices` VALUES ('cmyb8jsm70055tqqoihl8d6m2','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4w5003jtqvkqtanw6rv','AIS-INV-202701-001','Tuition Fee — January 2027','2027-01',3200.00,0.00,3200.00,'PAID','2027-01-10',NULL,'2026-12-31 07:21:37.952','2026-12-31 07:21:37.952'),('cmyb8jsmi0059tqqog75k8txk','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4wv003ntqvkz42nykzn','AIS-INV-202701-002','Tuition Fee — January 2027','2027-01',2200.00,330.00,0.00,'UNPAID','2027-01-10','15% sibling discount applied','2026-12-31 07:21:37.962','2026-12-31 07:21:37.962');
/*!40000 ALTER TABLE `fee_invoices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fee_payments`
--

DROP TABLE IF EXISTS `fee_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `fee_payments` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `invoiceId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `receiptNo` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `method` enum('CASH','BKASH','NAGAD','ROCKET','BANK') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CASH',
  `txReference` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `collectedById` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `paidAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `voidReason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `voidedAt` datetime(3) DEFAULT NULL,
  `voidedById` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `fee_payments_receiptNo_key` (`receiptNo`),
  KEY `fee_payments_paidAt_idx` (`paidAt`),
  KEY `fee_payments_invoiceId_fkey` (`invoiceId`),
  KEY `fee_payments_collectedById_fkey` (`collectedById`),
  KEY `fee_payments_voidedAt_idx` (`voidedAt`),
  CONSTRAINT `fee_payments_collectedById_fkey` FOREIGN KEY (`collectedById`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fee_payments_invoiceId_fkey` FOREIGN KEY (`invoiceId`) REFERENCES `fee_invoices` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fee_payments`
--

LOCK TABLES `fee_payments` WRITE;
/*!40000 ALTER TABLE `fee_payments` DISABLE KEYS */;
INSERT INTO `fee_payments` VALUES ('cmyb8jsmd0057tqqo4pk2qovd','cmyb8jsm70055tqqoihl8d6m2','AIS-RCP-2027-0001',3200.00,'BKASH','BK7X92DEMO',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 07:21:37.957',NULL,NULL,NULL);
/*!40000 ALTER TABLE `fee_payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `guardians`
--

DROP TABLE IF EXISTS `guardians`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `guardians` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fullName` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nid` varchar(25) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `occupation` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `guardians_userId_key` (`userId`),
  KEY `guardians_phone_idx` (`phone`),
  CONSTRAINT `guardians_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `guardians`
--

LOCK TABLES `guardians` WRITE;
/*!40000 ALTER TABLE `guardians` DISABLE KEYS */;
INSERT INTO `guardians` VALUES ('cmyb5l4vu003htqvk2k8coqij','cmyb5l4vk003dtqvku7qtijpv','Md. Karim Rahman','01711000001','parent@ais.edu.bd',NULL,NULL,NULL,'2026-12-31 05:58:41.658','2026-12-31 05:58:41.658');
/*!40000 ALTER TABLE `guardians` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `homeworks`
--

DROP TABLE IF EXISTS `homeworks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `homeworks` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sectionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subjectId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `authorId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `titleEn` varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  `titleBn` varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  `bodyEn` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `bodyBn` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `dueDate` date DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `homeworks_sectionId_createdAt_idx` (`sectionId`,`createdAt`),
  KEY `homeworks_subjectId_fkey` (`subjectId`),
  KEY `homeworks_authorId_fkey` (`authorId`),
  CONSTRAINT `homeworks_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `homeworks_sectionId_fkey` FOREIGN KEY (`sectionId`) REFERENCES `sections` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `homeworks_subjectId_fkey` FOREIGN KEY (`subjectId`) REFERENCES `subjects` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `homeworks`
--

LOCK TABLES `homeworks` WRITE;
/*!40000 ALTER TABLE `homeworks` DISABLE KEYS */;
INSERT INTO `homeworks` VALUES ('cmyb8jsm20052tqqo2utjuqui','cmyb5l37b000itqvktxpg1f3j','cmyb8jslj004ytqqorzl7cbuq','cmyb5wp4c003ftq94mzc8oank','Multiplication Table Practice (6 to 9)','নামতা অনুশীলন (৬ থেকে ৯)','Write tables of 6, 7, 8, and 9 neatly in the math exercise book.','গণিত খাতায় ৬, ৭, ৮ এবং ৯-এর নামতা সুন্দর করে লিখে আনতে হবে।','2027-01-04','2026-12-31 07:21:37.946','2026-12-31 07:21:37.946'),('cmyb8jsm20053tqqo3e1w64s0','cmyb5l36v000gtqvk8j0hbcnq','cmyb8jslf004xtqqoik7deixi','cmyb5wp4c003ftq94mzc8oank','Color the Apple & Practice Letter A','আপেল রঙ করো ও A অক্ষর লেখা','Complete worksheet page 5 with red crayon and read the rhyme aloud.','ওয়ার্কশিট পৃষ্ঠা ৫ রঙ করে ছড়াটি পড়ে আসতে হবে।','2027-01-04','2026-12-31 07:21:37.946','2026-12-31 07:21:37.946');
/*!40000 ALTER TABLE `homeworks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kg_rubric_entries`
--

DROP TABLE IF EXISTS `kg_rubric_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `kg_rubric_entries` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `examId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `studentId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sectionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `handwriting` enum('EXCELLENT','VERY_GOOD','GOOD','NEEDS_PRACTICE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'GOOD',
  `rhymes` enum('EXCELLENT','VERY_GOOD','GOOD','NEEDS_PRACTICE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'GOOD',
  `speaking` enum('EXCELLENT','VERY_GOOD','GOOD','NEEDS_PRACTICE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'GOOD',
  `manners` enum('EXCELLENT','VERY_GOOD','GOOD','NEEDS_PRACTICE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'VERY_GOOD',
  `hygiene` enum('EXCELLENT','VERY_GOOD','GOOD','NEEDS_PRACTICE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'VERY_GOOD',
  `art` enum('EXCELLENT','VERY_GOOD','GOOD','NEEDS_PRACTICE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'GOOD',
  `participation` enum('EXCELLENT','VERY_GOOD','GOOD','NEEDS_PRACTICE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'VERY_GOOD',
  `teacherNote` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `kg_rubric_entries_examId_studentId_key` (`examId`,`studentId`),
  KEY `kg_rubric_entries_examId_sectionId_idx` (`examId`,`sectionId`),
  KEY `kg_rubric_entries_studentId_fkey` (`studentId`),
  KEY `kg_rubric_entries_sectionId_fkey` (`sectionId`),
  CONSTRAINT `kg_rubric_entries_examId_fkey` FOREIGN KEY (`examId`) REFERENCES `exams` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `kg_rubric_entries_sectionId_fkey` FOREIGN KEY (`sectionId`) REFERENCES `sections` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `kg_rubric_entries_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kg_rubric_entries`
--

LOCK TABLES `kg_rubric_entries` WRITE;
/*!40000 ALTER TABLE `kg_rubric_entries` DISABLE KEYS */;
INSERT INTO `kg_rubric_entries` VALUES ('cmybbrnjh0066tqzg53uk36pd','cmyb8jsmu005dtqqocat6en3b','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l36v000gtqvk8j0hbcnq','VERY_GOOD','EXCELLENT','VERY_GOOD','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','Cheerful, curious learner who loves rhymes and painting!','2026-12-31 08:51:43.469');
/*!40000 ALTER TABLE `kg_rubric_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menus`
--

DROP TABLE IF EXISTS `menus`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menus` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `parentId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `code` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `labelEn` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `labelBn` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `route` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `icon` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sortOrder` int NOT NULL DEFAULT '0',
  `requiredPermission` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `menus_code_key` (`code`),
  KEY `menus_parentId_sortOrder_idx` (`parentId`,`sortOrder`),
  CONSTRAINT `menus_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `menus` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menus`
--

LOCK TABLES `menus` WRITE;
/*!40000 ALTER TABLE `menus` DISABLE KEYS */;
INSERT INTO `menus` VALUES ('cmyb5l4mm002stqvkgyhraw0b',NULL,'DASH_ADMIN','Executive Dashboard','প্রধান ড্যাশবোর্ড','/portal/admin','LayoutDashboard',1,'dashboard.executive.view',1,'2026-12-31 05:58:41.326'),('cmyb5l4mu002utqvkziyfylib',NULL,'DASH_PARENT','Parent Dashboard','অভিভাবক ড্যাশবোর্ড','/portal/parent','Users',2,'dashboard.parent.view',1,'2026-12-31 05:58:41.334'),('cmyb5l4n0002wtqvkb35hijjm',NULL,'PARENT_CONTROL','Student Portal Control','প্যারেন্ট কন্ট্রোল','/portal/parent/controls','ShieldCheck',3,'student_portal.control.manage',1,'2026-12-31 05:58:41.340'),('cmyb5l4n6002ytqvkjkp1sgt1',NULL,'DASH_STUDENT','My Learning Corner','আমার পড়াশোনার জগৎ','/portal/student','Sparkles',4,'dashboard.student.view',1,'2026-12-31 05:58:41.347'),('cmyb5l4nb0030tqvkobs4usei',NULL,'GRP_STUDENTS','Students & Safety','শিক্ষার্থী ও নিরাপত্তা',NULL,'GraduationCap',10,'students.profile.view',1,'2026-12-31 05:58:41.352'),('cmyb5l4nh0032tqvkq4ypxmwy','cmyb5l4nb0030tqvkobs4usei','SUB_LINK_QUEUE','Parent Verification Queue','অভিভাবক ভেরিফিকেশন কিউ','/portal/admin/parent-requests','UserCheck',11,'parents.link_request.view',1,'2026-12-31 05:58:41.357'),('cmyb5l4nm0034tqvk0q1stdu1',NULL,'GRP_SECURITY','RBAC & Security','রোল ও নিরাপত্তা',NULL,'Lock',90,'rbac.role.view',1,'2026-12-31 05:58:41.362'),('cmyb5l4ns0036tqvkp4salsn9','cmyb5l4nm0034tqvk0q1stdu1','SUB_ROLES','Roles & Permissions','রোল ও পারমিশন ম্যাট্রিক্স','/portal/admin/roles','KeyRound',91,'rbac.role.view',1,'2026-12-31 05:58:41.368'),('cmyb5wouw0030tq9446wney2i',NULL,'DASH_TEACHER','Teacher Dashboard','শিক্ষক ড্যাশবোর্ড','/portal/teacher','BookOpen',5,'dashboard.teacher.view',1,'2026-12-31 06:07:40.760'),('cmyb89fwf003ctqb4nm8h3832',NULL,'CMS_ADMISSIONS','Admissions & Fees CMS','ভর্তি ও ফি পরিচালনা','/portal/admin/admissions','ClipboardList',15,'cms.admission.view',1,'2026-12-31 07:13:34.911'),('cmyb8js8n003etqqox5scx1xw',NULL,'ERP_ACADEMICS','Academics Setup','একাডেমিক সেটআপ','/portal/admin/academics','BookOpen',6,'academic.structure.view',1,'2026-12-31 07:21:37.463'),('cmyb8js8r003gtqqoqpue56rz','cmyb5l4nb0030tqvkobs4usei','ERP_STUDENTS','Student Directory & Admit','শিক্ষার্থী ও ভর্তি','/portal/admin/students','Users',10,'students.profile.view',1,'2026-12-31 07:21:37.467'),('cmyb8js8x003itqqokrorpkji',NULL,'ERP_ATTENDANCE','Daily Attendance','দৈনিক হাজিরা','/portal/attendance','CalendarCheck',20,'attendance.student.mark',1,'2026-12-31 07:21:37.473'),('cmyb8js94003ktqqogm86hwvl',NULL,'ERP_DIARY','Digital Diary / Homework','ডিজিটাল ডায়েরি','/portal/diary','NotebookPen',25,'diary.homework.view',1,'2026-12-31 07:21:37.480'),('cmyb8js9a003mtqqotdizxgt9',NULL,'ERP_EXAMS','Exams & GPA Results','পরীক্ষা ও রেজাল্ট','/portal/exams','Award',30,'exams.setup.view',1,'2026-12-31 07:21:37.486'),('cmyb8js9g003otqqopn1lt5jw',NULL,'ERP_FEES','Fees & Receipts','ফি ও মানি রসিদ','/portal/fees','Wallet',40,'fees.invoice.view',1,'2026-12-31 07:21:37.492'),('cmyb8js9m003qtqqoogpcqhl5',NULL,'ERP_ACCOUNTS','Accounts Cashbook','আয়-ব্যয় ক্যাশবুক','/portal/accounts','Landmark',45,'accounts.ledger.view',1,'2026-12-31 07:21:37.498'),('cmyb8js9s003stqqoi7cwnzzy',NULL,'ERP_NOTICES','Notice Board CMS','নোটিশ বোর্ড','/portal/notices','Bell',50,'comms.notice.manage',1,'2026-12-31 07:21:37.505'),('cmyb8jsa1003utqqosj9s0umj',NULL,'ERP_HR','Staff & HR Directory','শিক্ষক ও স্টাফ','/portal/hr','UserCog',60,'hr.staff.view',1,'2026-12-31 07:21:37.513'),('cmyb9t9lw003ctq6wf7epplmi','cmyb5l4nm0034tqvk0q1stdu1','SUB_AUDIT_LOGS','Audit Logs','অডিট লগ','/portal/admin/audit-logs','ClipboardList',92,'audit.log.view',1,'2026-12-31 07:56:59.493'),('cmyb9t9m1003etq6w96ioacfv',NULL,'GATE_VERIFY','Gate Pickup Verify','গেট পিকআপ যাচাই','/portal/gate','ShieldCheck',55,'students.pickup.verify',1,'2026-12-31 07:56:59.497'),('cmybbrn13003gtqzgq5a12ibp',NULL,'B2_INQUIRIES','Admission Inquiries CRM','ভর্তি আবেদন CRM','/portal/admin/inquiries','UserCheck',16,'cms.inquiry.manage',1,'2026-12-31 08:51:42.807'),('cmybbrn17003itqzgum1xa9w9',NULL,'B2_ROUTINE','Class Routine','ক্লাস রুটিন','/portal/routine','CalendarCheck',18,'academic.routine.view',1,'2026-12-31 08:51:42.812'),('cmybbrn1c003ktqzgo6l9bpiv',NULL,'B2_HOLIDAYS','Holiday Calendar','ছুটির ক্যালেন্ডার','/portal/calendar','CalendarCheck',19,'comms.notice.view',1,'2026-12-31 08:51:42.816'),('cmybbrn1h003mtqzgybbblk1x',NULL,'B2_RUBRICS','Play–KG Rubrics','প্লে–কেজি রুব্রিক','/portal/exams/rubrics','Sparkles',32,'exams.setup.view',1,'2026-12-31 08:51:42.821'),('cmybbrn1m003otqzgb9tfsia9',NULL,'B2_PROMOTION','Annual Promotion','বার্ষিক প্রমোশন','/portal/admin/promotion','GraduationCap',34,'exams.promotion.run',1,'2026-12-31 08:51:42.826'),('cmybbrn1r003qtqzg4q959d87',NULL,'B2_PAYROLL','Leave & Payroll','ছুটি ও বেতন (ঈদ বোনাস)','/portal/hr/payroll','Wallet',62,'hr.payroll.prepare',1,'2026-12-31 08:51:42.831'),('cmybbrn1w003stqzgdvxe47e1',NULL,'B2_DOCS','ID / Admit / TC Print','আইডি / অ্যাডমিট / টিসি','/portal/admin/documents','ClipboardList',36,'students.profile.view',1,'2026-12-31 08:51:42.837');
/*!40000 ALTER TABLE `menus` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notices`
--

DROP TABLE IF EXISTS `notices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notices` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `authorId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `slug` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `titleEn` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `titleBn` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `bodyEn` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `bodyBn` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `audience` enum('PUBLIC','ALL_PORTAL','VERSION','CLASS','SECTION','STAFF') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ALL_PORTAL',
  `isPinned` tinyint(1) NOT NULL DEFAULT '0',
  `isPublished` tinyint(1) NOT NULL DEFAULT '0',
  `publishedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `notices_slug_key` (`slug`),
  KEY `notices_audience_isPublished_publishedAt_idx` (`audience`,`isPublished`,`publishedAt`),
  KEY `notices_campusId_fkey` (`campusId`),
  KEY `notices_authorId_fkey` (`authorId`),
  CONSTRAINT `notices_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `notices_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notices`
--

LOCK TABLES `notices` WRITE;
/*!40000 ALTER TABLE `notices` DISABLE KEYS */;
INSERT INTO `notices` VALUES ('cmyb5l4xt003xtqvkmw600zi4','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4v00038tqvkqgdhrexl','admission-open-2027','Admissions Open for Academic Year 2027 (Play to Class 5)','২০২৭ শিক্ষাবর্ষে ভর্তি চলছে (প্লে থেকে ৫ম শ্রেণি)','Advance International School welcomes applications for both Bangla Version and English Version across Play, Nursery, KG, and Classes 1 to 5.','অ্যাডভান্স ইন্টারন্যাশনাল স্কুলে বাংলা ও ইংরেজি উভয় ভার্সনে প্লে, নার্সারি, কেজি এবং ১ম থেকে ৫ম শ্রেণিতে ভর্তি আবেদন চলছে।','PUBLIC',1,1,'2026-12-01 00:00:00.000','2026-12-31 05:58:41.729','2026-12-31 05:58:41.729'),('cmyb7wfp30045tql42qadbrg4','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4v00038tqvkqgdhrexl','parent-portal-claim-code-guide-2027','Activate Your Parent & Kids Portal with Your Claim Code','Claim Code ব্যবহার করে অভিভাবক ও স্টুডেন্ট পোর্টাল চালু করুন','New and existing guardians can register securely using their email or Bangladesh phone number along with the one-time Claim Code printed on the admission receipt.','ভর্তির রসিদে প্রিন্ট করা One-Time Claim Code এবং ইমেইল অথবা মোবাইল নম্বর ব্যবহার করে অভিভাবকরা নিরাপদে পোর্টাল অ্যাকাউন্ট চালু করতে পারবেন।','PUBLIC',0,1,'2026-12-15 00:00:00.000','2026-12-31 07:03:28.119','2026-12-31 07:03:28.119');
/*!40000 ALTER TABLE `notices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `parent_claim_codes`
--

DROP TABLE IF EXISTS `parent_claim_codes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `parent_claim_codes` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `studentId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `codeHash` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `hint` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiresAt` datetime(3) NOT NULL,
  `usedAt` datetime(3) DEFAULT NULL,
  `createdBy` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `parent_claim_codes_codeHash_key` (`codeHash`),
  KEY `parent_claim_codes_studentId_idx` (`studentId`),
  KEY `parent_claim_codes_createdBy_fkey` (`createdBy`),
  CONSTRAINT `parent_claim_codes_createdBy_fkey` FOREIGN KEY (`createdBy`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `parent_claim_codes_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parent_claim_codes`
--

LOCK TABLES `parent_claim_codes` WRITE;
/*!40000 ALTER TABLE `parent_claim_codes` DISABLE KEYS */;
INSERT INTO `parent_claim_codes` VALUES ('cmyb5l4xn003vtqvkg11q4kgc','cmyb5l4w5003jtqvkqtanw6rv','10aa144886b36c5930e50bd26497f2c8700534323120cd8a53488f85073962ab','AIS-****-27','2028-01-01 00:00:00.000',NULL,'cmyb5l4v00038tqvkqgdhrexl','2026-12-31 05:58:41.723');
/*!40000 ALTER TABLE `parent_claim_codes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `parent_link_requests`
--

DROP TABLE IF EXISTS `parent_link_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `parent_link_requests` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `guardianId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `studentId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `submittedStudentCode` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `submittedDob` date NOT NULL,
  `submittedBrnLast4` varchar(4) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `relation` enum('FATHER','MOTHER','LOCAL_GUARDIAN') COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('PENDING','APPROVED','REJECTED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `autoMatched` tinyint(1) NOT NULL DEFAULT '0',
  `reviewNote` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reviewedBy` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reviewedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `parent_link_requests_status_createdAt_idx` (`status`,`createdAt`),
  KEY `parent_link_requests_guardianId_fkey` (`guardianId`),
  KEY `parent_link_requests_studentId_fkey` (`studentId`),
  KEY `parent_link_requests_reviewedBy_fkey` (`reviewedBy`),
  CONSTRAINT `parent_link_requests_guardianId_fkey` FOREIGN KEY (`guardianId`) REFERENCES `guardians` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `parent_link_requests_reviewedBy_fkey` FOREIGN KEY (`reviewedBy`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `parent_link_requests_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `parent_link_requests`
--

LOCK TABLES `parent_link_requests` WRITE;
/*!40000 ALTER TABLE `parent_link_requests` DISABLE KEYS */;
/*!40000 ALTER TABLE `parent_link_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payroll_records`
--

DROP TABLE IF EXISTS `payroll_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payroll_records` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `staffUserId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `monthPeriod` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `basicSalary` decimal(12,2) NOT NULL,
  `allowance` decimal(12,2) NOT NULL DEFAULT '0.00',
  `festivalBonus` decimal(12,2) NOT NULL DEFAULT '0.00',
  `deduction` decimal(12,2) NOT NULL DEFAULT '0.00',
  `netPay` decimal(12,2) NOT NULL,
  `status` enum('DRAFT','PAID') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DRAFT',
  `paidMethod` enum('CASH','BKASH','NAGAD','ROCKET','BANK') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `paidAt` datetime(3) DEFAULT NULL,
  `note` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `payroll_records_staffUserId_monthPeriod_key` (`staffUserId`,`monthPeriod`),
  KEY `payroll_records_monthPeriod_status_idx` (`monthPeriod`,`status`),
  KEY `payroll_records_campusId_fkey` (`campusId`),
  CONSTRAINT `payroll_records_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `payroll_records_staffUserId_fkey` FOREIGN KEY (`staffUserId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payroll_records`
--

LOCK TABLES `payroll_records` WRITE;
/*!40000 ALTER TABLE `payroll_records` DISABLE KEYS */;
INSERT INTO `payroll_records` VALUES ('cmybbrnjm0068tqzgof14bzkl','cmyb5l33x0000tqvkaj0eke7z','cmyb5wp4c003ftq94mzc8oank','2027-01',18000.00,2000.00,0.00,0.00,20000.00,'DRAFT',NULL,NULL,'January 2027 regular salary draft','2026-12-31 08:51:43.474');
/*!40000 ALTER TABLE `payroll_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permissions` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `module` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `action` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `permissions_code_key` (`code`),
  KEY `permissions_module_idx` (`module`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES ('cmyb5l37q000jtqvkcshu8sno','dashboard.executive.view','dashboard','executive','view','dashboard - executive (view)','2026-12-31 05:58:39.495'),('cmyb5l37y000ktqvkty534b6c','dashboard.academic.view','dashboard','academic','view','dashboard - academic (view)','2026-12-31 05:58:39.502'),('cmyb5l384000ltqvk0cjlmiu2','dashboard.finance.view','dashboard','finance','view','dashboard - finance (view)','2026-12-31 05:58:39.508'),('cmyb5l38a000mtqvkl1bisjio','dashboard.teacher.view','dashboard','teacher','view','dashboard - teacher (view)','2026-12-31 05:58:39.514'),('cmyb5l38g000ntqvkaa0r1698','dashboard.gate.view','dashboard','gate','view','dashboard - gate (view)','2026-12-31 05:58:39.520'),('cmyb5l38l000otqvkgc8q66tv','dashboard.parent.view','dashboard','parent','view','dashboard - parent (view)','2026-12-31 05:58:39.526'),('cmyb5l38r000ptqvkn7bt50d9','dashboard.student.view','dashboard','student','view','dashboard - student (view)','2026-12-31 05:58:39.531'),('cmyb5l38w000qtqvkyi2z4byb','academic.structure.view','academic','structure','view','academic - structure (view)','2026-12-31 05:58:39.536'),('cmyb5l391000rtqvkbe0o6mdo','academic.structure.manage','academic','structure','manage','academic - structure (manage)','2026-12-31 05:58:39.541'),('cmyb5l396000stqvkttovnrdb','academic.routine.view','academic','routine','view','academic - routine (view)','2026-12-31 05:58:39.547'),('cmyb5l39b000ttqvkb79ksyo7','academic.routine.manage','academic','routine','manage','academic - routine (manage)','2026-12-31 05:58:39.551'),('cmyb5l39g000utqvkb8drpuhk','students.profile.view','students','profile','view','students - profile (view)','2026-12-31 05:58:39.556'),('cmyb5l39l000vtqvkcgqy391n','students.profile.create','students','profile','create','students - profile (create)','2026-12-31 05:58:39.561'),('cmyb5l39r000wtqvk3hztz0xp','students.profile.edit','students','profile','edit','students - profile (edit)','2026-12-31 05:58:39.567'),('cmyb5l39w000xtqvkcj68nzii','students.profile.delete','students','profile','delete','students - profile (delete)','2026-12-31 05:58:39.572'),('cmyb5l3a1000ytqvkxs4ph8gw','students.profile.export','students','profile','export','students - profile (export)','2026-12-31 05:58:39.578'),('cmyb5l3a6000ztqvk6kwigvh2','students.doc.print','students','doc','print','students - doc (print)','2026-12-31 05:58:39.582'),('cmyb5l3ac0010tqvkbnykuowa','students.pickup.view','students','pickup','view','students - pickup (view)','2026-12-31 05:58:39.588'),('cmyb5l3ai0011tqvkzp7gcddo','students.pickup.manage','students','pickup','manage','students - pickup (manage)','2026-12-31 05:58:39.594'),('cmyb5l3an0012tqvk6oatojx0','students.pickup.verify','students','pickup','verify','students - pickup (verify)','2026-12-31 05:58:39.600'),('cmyb5l3au0013tqvkc47kkctk','parents.claim_code.generate','parents','claim_code','generate','parents - claim_code (generate)','2026-12-31 05:58:39.606'),('cmyb5l3az0014tqvkxxsx5i89','parents.link_request.view','parents','link_request','view','parents - link_request (view)','2026-12-31 05:58:39.611'),('cmyb5l3b80015tqvkaccmqfmp','parents.link_request.approve','parents','link_request','approve','parents - link_request (approve)','2026-12-31 05:58:39.620'),('cmyb5l3be0016tqvktzl68q3o','student_portal.control.manage','student_portal','control','manage','student_portal - control (manage)','2026-12-31 05:58:39.626'),('cmyb5l3bk0017tqvk7u9wp1x6','student_portal.control.override','student_portal','control','override','student_portal - control (override)','2026-12-31 05:58:39.633'),('cmyb5l3bq0018tqvk2olrkqvk','attendance.student.mark','attendance','student','mark','attendance - student (mark)','2026-12-31 05:58:39.639'),('cmyb5l3bw0019tqvkb9dwhmfg','attendance.student.view','attendance','student','view','attendance - student (view)','2026-12-31 05:58:39.644'),('cmyb5l3c2001atqvksp5t9vge','attendance.student.edit_past','attendance','student','edit_past','attendance - student (edit_past)','2026-12-31 05:58:39.650'),('cmyb5l3c7001btqvk0p2mzl6x','attendance.care_log.manage','attendance','care_log','manage','attendance - care_log (manage)','2026-12-31 05:58:39.656'),('cmyb5l3cg001ctqvk67qxzqkn','diary.homework.view','diary','homework','view','diary - homework (view)','2026-12-31 05:58:39.665'),('cmyb5l3cn001dtqvk670qoqk4','diary.homework.manage','diary','homework','manage','diary - homework (manage)','2026-12-31 05:58:39.671'),('cmyb5l3ct001etqvkx0cvui6x','diary.materials.view','diary','materials','view','diary - materials (view)','2026-12-31 05:58:39.677'),('cmyb5l3cz001ftqvktovw5whz','diary.materials.manage','diary','materials','manage','diary - materials (manage)','2026-12-31 05:58:39.683'),('cmyb5l3d7001gtqvk2rvgs6ig','exams.setup.view','exams','setup','view','exams - setup (view)','2026-12-31 05:58:39.691'),('cmyb5l3df001htqvkfkmxnk3r','exams.setup.manage','exams','setup','manage','exams - setup (manage)','2026-12-31 05:58:39.699'),('cmyb5l3dk001itqvkm68hebt6','exams.marks.enter','exams','marks','enter','exams - marks (enter)','2026-12-31 05:58:39.704'),('cmyb5l3dp001jtqvk8v9ttsk3','exams.marks.edit_after_publish','exams','marks','edit_after_publish','exams - marks (edit_after_publish)','2026-12-31 05:58:39.709'),('cmyb5l3du001ktqvk9vrbnds8','exams.result.view','exams','result','view','exams - result (view)','2026-12-31 05:58:39.714'),('cmyb5l3dz001ltqvkae6cb2eh','exams.result.publish','exams','result','publish','exams - result (publish)','2026-12-31 05:58:39.719'),('cmyb5l3e3001mtqvkfea3gomj','exams.promotion.run','exams','promotion','run','exams - promotion (run)','2026-12-31 05:58:39.723'),('cmyb5l3e8001ntqvka3bk24aw','fees.structure.manage','fees','structure','manage','fees - structure (manage)','2026-12-31 05:58:39.729'),('cmyb5l3et001otqvkl6ffdmhm','fees.invoice.view','fees','invoice','view','fees - invoice (view)','2026-12-31 05:58:39.749'),('cmyb5l3ez001ptqvklrj65sym','fees.invoice.generate','fees','invoice','generate','fees - invoice (generate)','2026-12-31 05:58:39.755'),('cmyb5l3f5001qtqvkpnoydri3','fees.payment.collect','fees','payment','collect','fees - payment (collect)','2026-12-31 05:58:39.762'),('cmyb5l3fd001rtqvkw9aw7sfu','fees.payment.void','fees','payment','void','fees - payment (void)','2026-12-31 05:58:39.769'),('cmyb5l3fj001stqvkxfgxdqh2','fees.waiver.request','fees','waiver','request','fees - waiver (request)','2026-12-31 05:58:39.775'),('cmyb5l3fo001ttqvkjowsbjz6','fees.waiver.approve','fees','waiver','approve','fees - waiver (approve)','2026-12-31 05:58:39.781'),('cmyb5l3fv001utqvkobmrxsad','accounts.ledger.view','accounts','ledger','view','accounts - ledger (view)','2026-12-31 05:58:39.787'),('cmyb5l3g1001vtqvkrgfdicf2','accounts.ledger.manage','accounts','ledger','manage','accounts - ledger (manage)','2026-12-31 05:58:39.793'),('cmyb5l3g7001wtqvkt52rqz3s','hr.staff.view','hr','staff','view','hr - staff (view)','2026-12-31 05:58:39.799'),('cmyb5l3ge001xtqvk9o35nmfv','hr.staff.manage','hr','staff','manage','hr - staff (manage)','2026-12-31 05:58:39.806'),('cmyb5l3gk001ytqvksqxlxzed','hr.leave.approve','hr','leave','approve','hr - leave (approve)','2026-12-31 05:58:39.812'),('cmyb5l3gq001ztqvkgrmtdwpr','hr.payroll.prepare','hr','payroll','prepare','hr - payroll (prepare)','2026-12-31 05:58:39.819'),('cmyb5l3gw0020tqvkmu4kza7r','hr.payroll.approve','hr','payroll','approve','hr - payroll (approve)','2026-12-31 05:58:39.824'),('cmyb5l3h00021tqvkxxf1ql9c','hr.self.view','hr','self','view','hr - self (view)','2026-12-31 05:58:39.828'),('cmyb5l3h50022tqvkxgadzo37','comms.notice.view','comms','notice','view','comms - notice (view)','2026-12-31 05:58:39.833'),('cmyb5l3ha0023tqvki67ob4qd','comms.notice.manage','comms','notice','manage','comms - notice (manage)','2026-12-31 05:58:39.838'),('cmyb5l3hf0024tqvkylq9jz7p','comms.gallery.view','comms','gallery','view','comms - gallery (view)','2026-12-31 05:58:39.843'),('cmyb5l3hk0025tqvkpd9i7gki','comms.gallery.manage','comms','gallery','manage','comms - gallery (manage)','2026-12-31 05:58:39.848'),('cmyb5l3hp0026tqvkw2rszups','comms.leave.submit','comms','leave','submit','comms - leave (submit)','2026-12-31 05:58:39.853'),('cmyb5l3hu0027tqvkwvwtz7v7','comms.leave.approve','comms','leave','approve','comms - leave (approve)','2026-12-31 05:58:39.858'),('cmyb5l3hz0028tqvkk9hrx80y','cms.website.manage','cms','website','manage','cms - website (manage)','2026-12-31 05:58:39.863'),('cmyb5l3i40029tqvk20jz2b8a','cms.inquiry.manage','cms','inquiry','manage','cms - inquiry (manage)','2026-12-31 05:58:39.868'),('cmyb5l3i8002atqvkyr4hkvfw','rbac.role.view','rbac','role','view','rbac - role (view)','2026-12-31 05:58:39.872'),('cmyb5l3ic002btqvknty87ih8','rbac.role.manage','rbac','role','manage','rbac - role (manage)','2026-12-31 05:58:39.876'),('cmyb5l3ih002ctqvkm7a38xjh','rbac.user.manage','rbac','user','manage','rbac - user (manage)','2026-12-31 05:58:39.881'),('cmyb5l3im002dtqvk9eh3jjtv','audit.log.view','audit','log','view','audit - log (view)','2026-12-31 05:58:39.886'),('cmyb89ffj002atqb4kg3mdmdx','cms.admission.view','cms','admission','view','cms - admission (view)','2026-12-31 07:13:34.303'),('cmyb89ffo002btqb4p3cqcv6x','cms.admission.manage','cms','admission','manage','cms - admission (manage)','2026-12-31 07:13:34.309');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refresh_tokens`
--

DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenHash` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activeRoleCode` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `userAgent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ipAddress` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `expiresAt` datetime(3) NOT NULL,
  `revokedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `refresh_tokens_tokenHash_key` (`tokenHash`),
  KEY `refresh_tokens_userId_idx` (`userId`),
  CONSTRAINT `refresh_tokens_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refresh_tokens`
--

LOCK TABLES `refresh_tokens` WRITE;
/*!40000 ALTER TABLE `refresh_tokens` DISABLE KEYS */;
INSERT INTO `refresh_tokens` VALUES ('cmyb5lf1a0001tqhgcnxq4me6','cmyb5l4v00038tqvkqgdhrexl','b3166f18bfce23558634bac978f2637769c50d17a31099b015754ec056f6fdac','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 05:58:54.813',NULL,'2026-12-31 05:58:54.814'),('cmyb5lf430003tqhgebdo0z9c','cmyb5l4vk003dtqvku7qtijpv','259cee0369339c26125eddb0de7937e6da2794cd7c714c53ba8598202b27760f','PARENT','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 05:58:54.914',NULL,'2026-12-31 05:58:54.915'),('cmyb5lf7f000btqhg246f5e6p','cmyb5lf6g0005tqhg09yabnul','c06a5c7937acbebe12c2ac00a6920d1bcb8a6a4e7bb73abbfc7d1fc531a5d144','STUDENT','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 05:58:55.035',NULL,'2026-12-31 05:58:55.036'),('cmyb5wrdb0001tqt0k7adawos','cmyb5wp4c003ftq94mzc8oank','79d630629b3484230cab37e507913bd5d68e0542504dc2044afb962bc86871cc','CLASS_TEACHER','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 06:07:44.014',NULL,'2026-12-31 06:07:44.015'),('cmyb7mav50001tqrwdbrl15mi','cmyb5l4v00038tqvkqgdhrexl','5f5b43cc4deea486a0733bc6b84fee20b43aeeec7c3e7015407640985c872ff9','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-14 06:55:35.296',NULL,'2026-12-31 06:55:35.297'),('cmyb7rkx10001tqhwfa747kno','cmyb5l4v00038tqvkqgdhrexl','045f6aa2fac5359dd3de3d9871f6f09b44d1820fa273aa71f75f5458b7cf118a','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 06:59:41.604',NULL,'2026-12-31 06:59:41.605'),('cmyb8b4z30001tqqo6f6bouwg','cmyb5wp4c003ftq94mzc8oank','bd2f8699a7ac8df33cbd016ef840d54e43269922a86b029f098d3dc31e970492','CLASS_TEACHER','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:14:54.063',NULL,'2026-12-31 07:14:54.064'),('cmyb8b53c0003tqqo7wik8y8h','cmyb5l4v00038tqvkqgdhrexl','2c8c58d6ae6865547e352b3376d43305b5e047f449b08a23fa5bfa14b539e8ce','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:14:54.216',NULL,'2026-12-31 07:14:54.217'),('cmyb8kbfm0001tqcsw29o8yfo','cmyb5l4v00038tqvkqgdhrexl','f49251b4aa77e7ea551fa2e5a68bacaaa01a44d0f4471c26efce0520127e4da6','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:22:02.337',NULL,'2026-12-31 07:22:02.339'),('cmyb8kbo90003tqcsfwt54g3y','cmyb8jskw004ttqqorp3bdh6o','52df4f3f9c14b4c125b261fc3cf1012df1450cd9eee48cc97b3c652e1d79020b','ACCOUNTANT','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:22:02.648',NULL,'2026-12-31 07:22:02.650'),('cmyb9tvxf0001tqaszuj5zf8b','cmyb5l4v00038tqvkqgdhrexl','318b6d453df848d1181b332696b95fb304edaf03b878f294257d0e6ecbc066a0','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:57:28.418',NULL,'2026-12-31 07:57:28.419'),('cmyb9tw3y0003tqasswzo6ngo','cmyb5l4vk003dtqvku7qtijpv','c82493af31b43cd31c35c0332fae1b0ca8de1007f41bfd1fdfe301f08070baa7','PARENT','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:57:28.652',NULL,'2026-12-31 07:57:28.654'),('cmyb9tw980005tqasainynt78','cmyb5wp4c003ftq94mzc8oank','15f43b2786fa877c3244d6821d45749db92cc78ca3aef32ef76c53289c07314d','CLASS_TEACHER','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:57:28.843',NULL,'2026-12-31 07:57:28.845'),('cmyb9twji0007tqasbo1x08ze','cmyb5lf6g0005tqhg09yabnul','d7dd97c9fc1e237d57ab460ada9b98d3bf7323f40703c5b05571a103a50fb5a8','STUDENT','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:57:29.212',NULL,'2026-12-31 07:57:29.214'),('cmybbs9yq0001tqpotqfp3f8b','cmyb5l4v00038tqvkqgdhrexl','a1ff594485b3f66dfcdec191aae58beea96201e4a48de118c9a43e6191f3ccba','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 08:52:12.528',NULL,'2026-12-31 08:52:12.530'),('cmybc1uet0001tqjcmlmtewm1','cmyb5l4v00038tqvkqgdhrexl','fbd7d941eae018aa31fa0ea2b28a1c6cb4abb88a1a35f7c9e3784c50b5f88941','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-14 08:59:38.932','2026-12-31 09:01:51.463','2026-12-31 08:59:38.933'),('cmybc4qxw0003tqjcz3uk6k0f','cmyb5l4vk003dtqvku7qtijpv','9ec4806ff4008d57e7939ac9e5da74f78eeb2a2ade7546ccfbf46d6b50338b07','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:01:54.403',NULL,'2026-12-31 09:01:54.404'),('cmybc536x0005tqjc9kgmktv1','cmyb5lf6g0005tqhg09yabnul','9c9f8bfb97bed054aba9ec0e0891c2721dadf0f0f59d668f3cf67df5047e78c9','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:02:10.281',NULL,'2026-12-31 09:02:10.281'),('cmybcfwck0007tqjcd29lsf2h','cmyb5l4v00038tqvkqgdhrexl','13b8bca20652effee9f6b08c4ad3e07da190d6d9fc97a4a8c1d91c5c0d0fb321','SUPER_ADMIN','node','::1','2027-01-14 09:10:34.627',NULL,'2026-12-31 09:10:34.629'),('cmybcfwg80009tqjcqvgnhpm8','cmyb5wp4c003ftq94mzc8oank','76a0c54c44e6cbc414a50a22ce5f3f8e280d8d69cf8ec1ae89be3aa3c3e2cd03','CLASS_TEACHER','node','::1','2027-01-14 09:10:34.759',NULL,'2026-12-31 09:10:34.760'),('cmybcfwjl000btqjcy2ok1mvp','cmyb8jskw004ttqqorp3bdh6o','f1fa48f89510e2b14c21c5a3f8e4e1613bf63a078433a4ca1296cdbe42efa554','ACCOUNTANT','node','::1','2027-01-14 09:10:34.880',NULL,'2026-12-31 09:10:34.881'),('cmybcfwnw000dtqjca9a8ln1b','cmyb5l4vk003dtqvku7qtijpv','3f18ee2015756edab0dbf9e438d22624f9b165f59b8ddc6dd7bdd97b9fe8b3bb','PARENT','node','::1','2027-01-14 09:10:35.035',NULL,'2026-12-31 09:10:35.037'),('cmybcfwqy000ftqjcce59shhd','cmyb5lf6g0005tqhg09yabnul','a8fd93851ed0afd1e495d1d0690e1aa0830a7eaef393c5dd13f50345c801f6dd','STUDENT','node','::1','2027-01-14 09:10:35.145',NULL,'2026-12-31 09:10:35.146'),('cmybcgv0e000htqjc58rxtrlr','cmyb5l4v00038tqvkqgdhrexl','537ad05606651bf139e318abddd423ee4832dc201e641f5ee3a481fb33de0bb4','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:11:19.549',NULL,'2026-12-31 09:11:19.550'),('cmybciuw6000jtqjc7iads0ce','cmyb5wp4c003ftq94mzc8oank','15009621cbae07b853cd8ff260fc5038070d0625b89dfc7c1ffdc3db5df63b34','CLASS_TEACHER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:12:52.709',NULL,'2026-12-31 09:12:52.710'),('cmybcjg0x000ltqjciaet1leh','cmyb8jskw004ttqqorp3bdh6o','1c46fc289970f28067d5ebd313b310df694a22f833e919a324adbebeb9bab2f9','ACCOUNTANT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:13:20.096',NULL,'2026-12-31 09:13:20.097'),('cmybcjpfv000ntqjcrz12v0i3','cmyb5l4vk003dtqvku7qtijpv','ff65d597460419f7ec2896d38f7eede27a425e85b366082e5725c0070869af9f','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:13:32.299',NULL,'2026-12-31 09:13:32.300'),('cmybck2dx000ptqjc60pbzvbb','cmyb5lf6g0005tqhg09yabnul','48ae2aef107cb396b45b9f9eb4b798619733315264687e125544a269d1ac208b','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:13:49.077',NULL,'2026-12-31 09:13:49.078'),('cmybcpu5s0001tqqovf742xpf','cmyb5l4v00038tqvkqgdhrexl','747721c140410848ff53b4f44471de97933de3f938cbcbefdb93f8b42b298466','SUPER_ADMIN','node','::1','2027-01-14 09:18:18.351',NULL,'2026-12-31 09:18:18.352'),('cmybcpu8m0003tqqojnfcauor','cmybcp5kg005rtqlcji76d3dv','578df307548b44e52edc1416e289ca57df5b49aa74398734b6c79e41bdb7b4e7','PRINCIPAL','node','::1','2027-01-14 09:18:18.454',NULL,'2026-12-31 09:18:18.455'),('cmybcpub70005tqqoohxdkb3q','cmyb5wp4c003ftq94mzc8oank','6e380d173e1f426b6fd5bda74c3a57fb0a85da5a888b1bdf335c4de251e9266e','CLASS_TEACHER','node','::1','2027-01-14 09:18:18.547',NULL,'2026-12-31 09:18:18.548'),('cmybcpudp0007tqqo20st0wqg','cmyb8jskw004ttqqorp3bdh6o','1dc523f077bfeeb124eef0a38a47529631a6d3b3ce922a1f7671bf5d64b68514','ACCOUNTANT','node','::1','2027-01-14 09:18:18.636',NULL,'2026-12-31 09:18:18.638'),('cmybcpug80009tqqohh2zez4x','cmybcp5mh005vtqlcaekqfw48','fcf8fd39ca09ae13c03bd1359bf2ecaee4a7fa26d32c1626575165f2e06f3b03','OFFICE_CLERK','node','::1','2027-01-14 09:18:18.727',NULL,'2026-12-31 09:18:18.728'),('cmybcpujd000btqqoei5agqjz','cmybcp5ol005ztqlco39o6c5o','7d06611dd1f507e533b744a8f9e76d9483b64575b0a90050d284feef96dfb645','GATE_SUPPORT_STAFF','node','::1','2027-01-14 09:18:18.840',NULL,'2026-12-31 09:18:18.841'),('cmybcpumm000dtqqodlzqxzhp','cmyb5l4vk003dtqvku7qtijpv','2591f23f15b3f86c6a43316740162a5437fb7b220ca2c3e0564550f2f37b7fea','PARENT','node','::1','2027-01-14 09:18:18.957',NULL,'2026-12-31 09:18:18.958'),('cmybcpuqg000ftqqodqkstwa5','cmyb5lf6g0005tqhg09yabnul','3a0f60e95b648d4bc303148d9168ebaf67ffb05f6a171f1c68f9713987422444','STUDENT','node','::1','2027-01-14 09:18:19.095',NULL,'2026-12-31 09:18:19.096'),('cmybcqkco000htqqo0e3z2wlc','cmyb5l4v00038tqvkqgdhrexl','ce5856befefccb551649a8fe4afef9d439751583f9508f0c8df63b87179e9e45','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:18:52.295',NULL,'2026-12-31 09:18:52.297'),('cmybcs92i000jtqqoe75kek8c','cmyb5wp4c003ftq94mzc8oank','8eb6f9e8cdb05ccb9a0e8aff7b837d1de6e64bf144076869a424616ba5db2331','CLASS_TEACHER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:20:10.985',NULL,'2026-12-31 09:20:10.987'),('cmybcsr66000ltqqot3igplqk','cmyb8jskw004ttqqorp3bdh6o','c8b561ca4c717a0cc1f5bc21d76c3dc708784f5ac55f9abfc6e98f0d726530b8','ACCOUNTANT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:20:34.445',NULL,'2026-12-31 09:20:34.446'),('cmybct1ax000ntqqoq9n8qw5d','cmyb5l4vk003dtqvku7qtijpv','a5460061f526b49ea0c1e951a15c6c7e6a9d895d791c76c474a518d093f0e442','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:20:47.577',NULL,'2026-12-31 09:20:47.578'),('cmybctexj000ptqqor0r6zfv3','cmyb5lf6g0005tqhg09yabnul','89fddc74ca8c89a889b789a1ce23cdd38776ea94e57570214f0a00c44f231d41','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:21:05.238',NULL,'2026-12-31 09:21:05.239'),('cmybdn5kh000rtqqo84vem7lq','cmyb5l4v00038tqvkqgdhrexl','5dc630a89201b76f0cac94359e42f5c338656aa9ec20d18f5afa149f33e0c5d4','SUPER_ADMIN','node','::1','2027-01-14 09:44:12.784',NULL,'2026-12-31 09:44:12.785'),('cmybdn5on000ttqqog1letztr','cmybcp5kg005rtqlcji76d3dv','b2af987c36d5dcf0b4e14a28e21a72c9110b23bb8c7d7bbc67df04ae543e4a82','PRINCIPAL','node','::1','2027-01-14 09:44:12.933',NULL,'2026-12-31 09:44:12.935'),('cmybdn5sn000vtqqomlzd5n8c','cmyb5wp4c003ftq94mzc8oank','55104b293e38198d9c0b3b23dc46b8ff0152750dfeb958bfff3747d47c4dd9f3','CLASS_TEACHER','node','::1','2027-01-14 09:44:13.078',NULL,'2026-12-31 09:44:13.080'),('cmybdn5w7000xtqqoj60355dv','cmyb8jskw004ttqqorp3bdh6o','4de5955dc3637b28b406c1dae3de6da24cdac1c1e27b4fb4aa8c468f7cb6fc0a','ACCOUNTANT','node','::1','2027-01-14 09:44:13.205',NULL,'2026-12-31 09:44:13.207'),('cmybdn5zz000ztqqoz7il3gx6','cmybcp5mh005vtqlcaekqfw48','e39489a32de2aac07c9464f24c96bfe8af5d75331bbd2c621e796160012905d9','OFFICE_CLERK','node','::1','2027-01-14 09:44:13.341',NULL,'2026-12-31 09:44:13.343'),('cmybdn63e0011tqqoqchamn7p','cmybcp5ol005ztqlco39o6c5o','07b1c3b8e56dc559be3bbc59710c20b40582489d82c8432aabf4eed783ac73c1','GATE_SUPPORT_STAFF','node','::1','2027-01-14 09:44:13.464',NULL,'2026-12-31 09:44:13.466'),('cmybdn6700013tqqoljy45gdv','cmyb5l4vk003dtqvku7qtijpv','15fb9a9089bc0a00436c1e6917e7e03baf4b8bb97895ecaa409a2a1738c38555','PARENT','node','::1','2027-01-14 09:44:13.595',NULL,'2026-12-31 09:44:13.596'),('cmybdn6a50015tqqo62k44yap','cmyb5lf6g0005tqhg09yabnul','b1b7415eb725e60b09c170af5e0803fc39176beb68e671cf4fa7a0b777b5bb1c','STUDENT','node','::1','2027-01-14 09:44:13.707',NULL,'2026-12-31 09:44:13.709'),('cmybdn8p50017tqqoz4ksw3sn','cmyb5l4v00038tqvkqgdhrexl','a7fe5cde4bdcf30a3f554ac5a2386f05853427ae573090cfe2dcf69740b56222','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:44:16.839',NULL,'2026-12-31 09:44:16.841'),('cmybdo0ke0019tqqoicqlr9al','cmybcp5kg005rtqlcji76d3dv','bf7ee81b738576861c5455d5dc6a0d7735340b4ec72d6df1da9ee8f525ac721e','PRINCIPAL','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:44:52.957',NULL,'2026-12-31 09:44:52.958'),('cmybdo6k3001btqqoer5i26j8','cmybcp5mh005vtqlcaekqfw48','2d8cc2bf2fe9f46560e3272902d698070cfc446a2af20859842cbd695a362209','OFFICE_CLERK','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:00.721',NULL,'2026-12-31 09:45:00.723'),('cmybdoix7001dtqqooe2zl5p3','cmybcp5ol005ztqlco39o6c5o','9e71d7b7ab0c41798f4e8ab592cb8d4b4aa68ac4ff6f3cfa14c7172692c6c627','GATE_SUPPORT_STAFF','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:16.746',NULL,'2026-12-31 09:45:16.748'),('cmybdopam001ftqqoibs4hgk1','cmyb5wp4c003ftq94mzc8oank','f361aa48ae024ba1a2d66e4c9d32f48dc5ef751a38460e56bb21c2370784c5d3','CLASS_TEACHER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:25.005',NULL,'2026-12-31 09:45:25.006'),('cmybdp3ff001htqqoohkcqgse','cmyb8jskw004ttqqorp3bdh6o','f82a50f64857c4986622a28fb3e701100260ac1301638b7fb52ec7a6008a93a5','ACCOUNTANT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:43.322',NULL,'2026-12-31 09:45:43.324'),('cmybdp8s3001jtqqowbksgobf','cmyb5l4vk003dtqvku7qtijpv','2eb2a8872de06ba31aee612df8c365dfaad6fe0a649b79ec76e5cdd425eb9a2c','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:50.257',NULL,'2026-12-31 09:45:50.260'),('cmybdpex6001ltqqo6s9mcaxs','cmyb5lf6g0005tqhg09yabnul','fe1ccf7062d3f8dd86947b5925efc7525665af29c73c59b570b966437bfd9640','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:58.217',NULL,'2026-12-31 09:45:58.219'),('cmybdr23n001ntqqo4boazipp','cmyb5l4v00038tqvkqgdhrexl','3512166b0185549ba7beeadde776200115311aa7dfa91b15a01d1acd1662ce09','SUPER_ADMIN','node','::1','2027-01-14 09:47:14.915',NULL,'2026-12-31 09:47:14.916'),('cmybdr26a001ptqqo4jgufdbd','cmybcp5kg005rtqlcji76d3dv','4038f89c7c2b476097b3609b16ad7721f869e366d287c8b75d4d93792f4aeab7','PRINCIPAL','node','::1','2027-01-14 09:47:15.010',NULL,'2026-12-31 09:47:15.011'),('cmybdr28q001rtqqo87drkmsq','cmyb5wp4c003ftq94mzc8oank','5a3b2cb5b44cfc0410facc605b3e1c7e360736e8326fbd802676078ce560eab8','CLASS_TEACHER','node','::1','2027-01-14 09:47:15.097',NULL,'2026-12-31 09:47:15.099'),('cmybdr2b6001ttqqorld9kc66','cmyb8jskw004ttqqorp3bdh6o','07d3febed59faa477d8b97117dcabeea7d17b31b5cdd577c318e9de256de73a0','ACCOUNTANT','node','::1','2027-01-14 09:47:15.185',NULL,'2026-12-31 09:47:15.187'),('cmybdr2en001vtqqo9cnjzj9k','cmybcp5mh005vtqlcaekqfw48','6ef993a70dc7ba55b7a1aa2c051d574a0cc5d65c61b1da71b72b63f229c04f54','OFFICE_CLERK','node','::1','2027-01-14 09:47:15.310',NULL,'2026-12-31 09:47:15.312'),('cmybdr2i0001xtqqo0w520goc','cmybcp5ol005ztqlco39o6c5o','44a7391456a5439ad4cfeb8c8fe0a874fd991baa486c77b58a714c0377bf402c','GATE_SUPPORT_STAFF','node','::1','2027-01-14 09:47:15.431',NULL,'2026-12-31 09:47:15.432'),('cmybdr2mb001ztqqoedya61ih','cmyb5l4vk003dtqvku7qtijpv','f52b0acc153d8cf294bd4ab135b1c5ba5f76dbd13afee67abaaab9d1fdbc29ae','PARENT','node','::1','2027-01-14 09:47:15.586',NULL,'2026-12-31 09:47:15.587'),('cmybdr2p90021tqqo5b5sc35g','cmyb5lf6g0005tqhg09yabnul','900fd35bce391b56da42b4305570fd60e39971efca400012a6542addf489fcfd','STUDENT','node','::1','2027-01-14 09:47:15.692',NULL,'2026-12-31 09:47:15.693'),('cmybdr4vc0023tqqoqoigk5p9','cmyb5l4v00038tqvkqgdhrexl','a99d39d8d889cce62f918439ab8368962d8f35df6d2f9dc15ce397a2432241f4','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:47:18.503',NULL,'2026-12-31 09:47:18.504'),('cmybdro240025tqqolk763rl0','cmybcp5kg005rtqlcji76d3dv','95fca22db6f2a8cd6e4d82c0eef91e42fb166d46fc8888c2751749c72d675079','PRINCIPAL','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:47:43.370',NULL,'2026-12-31 09:47:43.372'),('cmybdrtjp0027tqqoc6brp711','cmybcp5mh005vtqlcaekqfw48','49f7ce6edb6020dd2e7559ff1533c9b63d00faa854ad42b6da363bb9264e69c0','OFFICE_CLERK','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:47:50.484',NULL,'2026-12-31 09:47:50.486'),('cmybds2jl0029tqqot3raingv','cmybcp5ol005ztqlco39o6c5o','4b01627190867db99e100e496dadd365d07929e9878380254d229f597d69c539','GATE_SUPPORT_STAFF','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:48:02.144',NULL,'2026-12-31 09:48:02.146'),('cmybds7y2002btqqotpc1yhxd','cmyb5wp4c003ftq94mzc8oank','ff23950f928ae7e573e9cb71c853a3f020be9abc7486085db1eff8e57f72f9fe','CLASS_TEACHER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:48:09.145',NULL,'2026-12-31 09:48:09.146'),('cmybdsliv002dtqqoyzqkku9b','cmyb8jskw004ttqqorp3bdh6o','5272fc102595f4f14e8ec18fc4656bd89068c151183778725d20c5e6cd038260','ACCOUNTANT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:48:26.742',NULL,'2026-12-31 09:48:26.744'),('cmybdsrfv002ftqqob2lczj7z','cmyb5l4vk003dtqvku7qtijpv','e2928d770099a47bea8910c2eea8ec49fe5d014e442476fc2bb4ef011892b276','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:48:34.410',NULL,'2026-12-31 09:48:34.412'),('cmybdsx69002htqqo85dw6g9m','cmyb5lf6g0005tqhg09yabnul','15eac1ce79c76c8403ff145e20417d9fe2d167ae9d8f9425acfc70f1d53d0616','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:48:41.840',NULL,'2026-12-31 09:48:41.841');
/*!40000 ALTER TABLE `refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_permissions` (
  `roleId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `permissionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`roleId`,`permissionId`),
  KEY `role_permissions_permissionId_fkey` (`permissionId`),
  CONSTRAINT `role_permissions_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `role_permissions_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_permissions`
--

LOCK TABLES `role_permissions` WRITE;
/*!40000 ALTER TABLE `role_permissions` DISABLE KEYS */;
INSERT INTO `role_permissions` VALUES ('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l37q000jtqvkcshu8sno'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l37q000jtqvkcshu8sno'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l37y000ktqvkty534b6c'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l37y000ktqvkty534b6c'),('cmyb5l44p002htqvkwg7kzzc6','cmyb5l37y000ktqvkty534b6c'),('cmyb5l461002itqvk49a74k9s','cmyb5l37y000ktqvkty534b6c'),('cmyb5l48g002jtqvkmy435wb4','cmyb5l37y000ktqvkty534b6c'),('cmyb5l4co002ltqvk06ij9dy4','cmyb5l37y000ktqvkty534b6c'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l384000ltqvk0cjlmiu2'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l384000ltqvk0cjlmiu2'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l38a000mtqvkl1bisjio'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l38a000mtqvkl1bisjio'),('cmyb5l4gv002ntqvk7zvp8ney','cmyb5l38a000mtqvkl1bisjio'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l38g000ntqvkaa0r1698'),('cmyb5l4il002otqvka84gzazf','cmyb5l38g000ntqvkaa0r1698'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l38l000otqvkgc8q66tv'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l38l000otqvkgc8q66tv'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l38r000ptqvkn7bt50d9'),('cmyb5l4l8002qtqvklrbpizbi','cmyb5l38r000ptqvkn7bt50d9'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l38w000qtqvkyi2z4byb'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l38w000qtqvkyi2z4byb'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l38w000qtqvkyi2z4byb'),('cmyb5l44p002htqvkwg7kzzc6','cmyb5l38w000qtqvkyi2z4byb'),('cmyb5l461002itqvk49a74k9s','cmyb5l38w000qtqvkyi2z4byb'),('cmyb5l48g002jtqvkmy435wb4','cmyb5l38w000qtqvkyi2z4byb'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l391000rtqvkbe0o6mdo'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l391000rtqvkbe0o6mdo'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l396000stqvkttovnrdb'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l396000stqvkttovnrdb'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l396000stqvkttovnrdb'),('cmyb5l44p002htqvkwg7kzzc6','cmyb5l396000stqvkttovnrdb'),('cmyb5l461002itqvk49a74k9s','cmyb5l396000stqvkttovnrdb'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l396000stqvkttovnrdb'),('cmyb5l4gv002ntqvk7zvp8ney','cmyb5l396000stqvkttovnrdb'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l396000stqvkttovnrdb'),('cmyb5l4l8002qtqvklrbpizbi','cmyb5l396000stqvkttovnrdb'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l39b000ttqvkb79ksyo7'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l39b000ttqvkb79ksyo7'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l39b000ttqvkb79ksyo7'),('cmyb5l461002itqvk49a74k9s','cmyb5l39b000ttqvkb79ksyo7'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l39g000utqvkb8drpuhk'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l39g000utqvkb8drpuhk'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l39g000utqvkb8drpuhk'),('cmyb5l44p002htqvkwg7kzzc6','cmyb5l39g000utqvkb8drpuhk'),('cmyb5l461002itqvk49a74k9s','cmyb5l39g000utqvkb8drpuhk'),('cmyb5l48g002jtqvkmy435wb4','cmyb5l39g000utqvkb8drpuhk'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l39g000utqvkb8drpuhk'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l39g000utqvkb8drpuhk'),('cmyb5l4gv002ntqvk7zvp8ney','cmyb5l39g000utqvkb8drpuhk'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l39g000utqvkb8drpuhk'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l39l000vtqvkcgqy391n'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l39l000vtqvkcgqy391n'),('cmyb5l461002itqvk49a74k9s','cmyb5l39l000vtqvkcgqy391n'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l39r000wtqvk3hztz0xp'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l39r000wtqvk3hztz0xp'),('cmyb5l461002itqvk49a74k9s','cmyb5l39r000wtqvk3hztz0xp'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l39w000xtqvkcj68nzii'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3a1000ytqvkxs4ph8gw'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3a1000ytqvkxs4ph8gw'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3a6000ztqvk6kwigvh2'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3a6000ztqvk6kwigvh2'),('cmyb5l461002itqvk49a74k9s','cmyb5l3a6000ztqvk6kwigvh2'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3ac0010tqvkbnykuowa'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3ac0010tqvkbnykuowa'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3ac0010tqvkbnykuowa'),('cmyb5l461002itqvk49a74k9s','cmyb5l3ac0010tqvkbnykuowa'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3ac0010tqvkbnykuowa'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l3ac0010tqvkbnykuowa'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3ai0011tqvkzp7gcddo'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3ai0011tqvkzp7gcddo'),('cmyb5l461002itqvk49a74k9s','cmyb5l3ai0011tqvkzp7gcddo'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3an0012tqvk6oatojx0'),('cmyb5l4il002otqvka84gzazf','cmyb5l3an0012tqvk6oatojx0'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3au0013tqvkc47kkctk'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3au0013tqvkc47kkctk'),('cmyb5l461002itqvk49a74k9s','cmyb5l3au0013tqvkc47kkctk'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3az0014tqvkxxsx5i89'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3az0014tqvkxxsx5i89'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3az0014tqvkxxsx5i89'),('cmyb5l461002itqvk49a74k9s','cmyb5l3az0014tqvkxxsx5i89'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3b80015tqvkaccmqfmp'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3b80015tqvkaccmqfmp'),('cmyb5l461002itqvk49a74k9s','cmyb5l3b80015tqvkaccmqfmp'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3be0016tqvktzl68q3o'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l3be0016tqvktzl68q3o'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3bk0017tqvk7u9wp1x6'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3bk0017tqvk7u9wp1x6'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3bq0018tqvk2olrkqvk'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3bq0018tqvk2olrkqvk'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3bw0019tqvkb9dwhmfg'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3bw0019tqvkb9dwhmfg'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3bw0019tqvkb9dwhmfg'),('cmyb5l44p002htqvkwg7kzzc6','cmyb5l3bw0019tqvkb9dwhmfg'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3bw0019tqvkb9dwhmfg'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l3bw0019tqvkb9dwhmfg'),('cmyb5l4l8002qtqvklrbpizbi','cmyb5l3bw0019tqvkb9dwhmfg'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3c2001atqvksp5t9vge'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3c2001atqvksp5t9vge'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3c7001btqvk0p2mzl6x'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3c7001btqvk0p2mzl6x'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3cg001ctqvk67qxzqkn'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3cg001ctqvk67qxzqkn'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3cg001ctqvk67qxzqkn'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3cg001ctqvk67qxzqkn'),('cmyb5l4gv002ntqvk7zvp8ney','cmyb5l3cg001ctqvk67qxzqkn'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l3cg001ctqvk67qxzqkn'),('cmyb5l4l8002qtqvklrbpizbi','cmyb5l3cg001ctqvk67qxzqkn'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3cn001dtqvk670qoqk4'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3cn001dtqvk670qoqk4'),('cmyb5l4gv002ntqvk7zvp8ney','cmyb5l3cn001dtqvk670qoqk4'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3ct001etqvkx0cvui6x'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3ct001etqvkx0cvui6x'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3ct001etqvkx0cvui6x'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3ct001etqvkx0cvui6x'),('cmyb5l4gv002ntqvk7zvp8ney','cmyb5l3ct001etqvkx0cvui6x'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l3ct001etqvkx0cvui6x'),('cmyb5l4l8002qtqvklrbpizbi','cmyb5l3ct001etqvkx0cvui6x'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3cz001ftqvktovw5whz'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3cz001ftqvktovw5whz'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3cz001ftqvktovw5whz'),('cmyb5l4gv002ntqvk7zvp8ney','cmyb5l3cz001ftqvktovw5whz'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3d7001gtqvk2rvgs6ig'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3d7001gtqvk2rvgs6ig'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3d7001gtqvk2rvgs6ig'),('cmyb5l48g002jtqvkmy435wb4','cmyb5l3d7001gtqvk2rvgs6ig'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3d7001gtqvk2rvgs6ig'),('cmyb5l4gv002ntqvk7zvp8ney','cmyb5l3d7001gtqvk2rvgs6ig'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3df001htqvkfkmxnk3r'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3df001htqvkfkmxnk3r'),('cmyb5l48g002jtqvkmy435wb4','cmyb5l3df001htqvkfkmxnk3r'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3dk001itqvkm68hebt6'),('cmyb5l48g002jtqvkmy435wb4','cmyb5l3dk001itqvkm68hebt6'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3dk001itqvkm68hebt6'),('cmyb5l4gv002ntqvk7zvp8ney','cmyb5l3dk001itqvkm68hebt6'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3dp001jtqvk8v9ttsk3'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3du001ktqvk9vrbnds8'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3du001ktqvk9vrbnds8'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3du001ktqvk9vrbnds8'),('cmyb5l48g002jtqvkmy435wb4','cmyb5l3du001ktqvk9vrbnds8'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3du001ktqvk9vrbnds8'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l3du001ktqvk9vrbnds8'),('cmyb5l4l8002qtqvklrbpizbi','cmyb5l3du001ktqvk9vrbnds8'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3dz001ltqvkae6cb2eh'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3dz001ltqvkae6cb2eh'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3e3001mtqvkfea3gomj'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3e3001mtqvkfea3gomj'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3e8001ntqvka3bk24aw'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l3e8001ntqvka3bk24aw'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3et001otqvkl6ffdmhm'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3et001otqvkl6ffdmhm'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l3et001otqvkl6ffdmhm'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l3et001otqvkl6ffdmhm'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3ez001ptqvklrj65sym'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l3ez001ptqvklrj65sym'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3f5001qtqvkpnoydri3'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l3f5001qtqvkpnoydri3'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3fd001rtqvkw9aw7sfu'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3fd001rtqvkw9aw7sfu'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3fj001stqvkxfgxdqh2'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l3fj001stqvkxfgxdqh2'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3fo001ttqvkjowsbjz6'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3fo001ttqvkjowsbjz6'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3fv001utqvkobmrxsad'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3fv001utqvkobmrxsad'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l3fv001utqvkobmrxsad'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3g1001vtqvkrgfdicf2'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l3g1001vtqvkrgfdicf2'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3g7001wtqvkt52rqz3s'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3g7001wtqvkt52rqz3s'),('cmyb5l4co002ltqvk06ij9dy4','cmyb5l3g7001wtqvkt52rqz3s'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3ge001xtqvk9o35nmfv'),('cmyb5l4co002ltqvk06ij9dy4','cmyb5l3ge001xtqvk9o35nmfv'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3gk001ytqvksqxlxzed'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3gk001ytqvksqxlxzed'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3gq001ztqvkgrmtdwpr'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l3gq001ztqvkgrmtdwpr'),('cmyb5l4co002ltqvk06ij9dy4','cmyb5l3gq001ztqvkgrmtdwpr'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3gw0020tqvkmu4kza7r'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3gw0020tqvkmu4kza7r'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3h00021tqvkxxf1ql9c'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3h00021tqvkxxf1ql9c'),('cmyb5l44p002htqvkwg7kzzc6','cmyb5l3h00021tqvkxxf1ql9c'),('cmyb5l461002itqvk49a74k9s','cmyb5l3h00021tqvkxxf1ql9c'),('cmyb5l48g002jtqvkmy435wb4','cmyb5l3h00021tqvkxxf1ql9c'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l3h00021tqvkxxf1ql9c'),('cmyb5l4co002ltqvk06ij9dy4','cmyb5l3h00021tqvkxxf1ql9c'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3h00021tqvkxxf1ql9c'),('cmyb5l4gv002ntqvk7zvp8ney','cmyb5l3h00021tqvkxxf1ql9c'),('cmyb5l4il002otqvka84gzazf','cmyb5l3h00021tqvkxxf1ql9c'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l44p002htqvkwg7kzzc6','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l461002itqvk49a74k9s','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l48g002jtqvkmy435wb4','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l4ab002ktqvk15qfpumv','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l4co002ltqvk06ij9dy4','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l4gv002ntqvk7zvp8ney','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l4il002otqvka84gzazf','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l4l8002qtqvklrbpizbi','cmyb5l3h50022tqvkxgadzo37'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3ha0023tqvki67ob4qd'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3ha0023tqvki67ob4qd'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3ha0023tqvki67ob4qd'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3hf0024tqvkylq9jz7p'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3hf0024tqvkylq9jz7p'),('cmyb5l41o002gtqvkyn07c17z','cmyb5l3hf0024tqvkylq9jz7p'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3hf0024tqvkylq9jz7p'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l3hf0024tqvkylq9jz7p'),('cmyb5l4l8002qtqvklrbpizbi','cmyb5l3hf0024tqvkylq9jz7p'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3hk0025tqvkpd9i7gki'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3hk0025tqvkpd9i7gki'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3hp0026tqvkw2rszups'),('cmyb5l4j7002ptqvkkabz5y87','cmyb5l3hp0026tqvkw2rszups'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3hu0027tqvkwvwtz7v7'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3hu0027tqvkwvwtz7v7'),('cmyb5l4du002mtqvkg0d9oomw','cmyb5l3hu0027tqvkwvwtz7v7'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3hz0028tqvkk9hrx80y'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3hz0028tqvkk9hrx80y'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3i40029tqvk20jz2b8a'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3i40029tqvk20jz2b8a'),('cmyb5l461002itqvk49a74k9s','cmyb5l3i40029tqvk20jz2b8a'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3i8002atqvkyr4hkvfw'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3ic002btqvknty87ih8'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3ih002ctqvkm7a38xjh'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb5l3im002dtqvk9eh3jjtv'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb5l3im002dtqvk9eh3jjtv'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb89ffj002atqb4kg3mdmdx'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb89ffj002atqb4kg3mdmdx'),('cmyb5l461002itqvk49a74k9s','cmyb89ffj002atqb4kg3mdmdx'),('cmyb5l3ir002etqvk6ze3aqp0','cmyb89ffo002btqb4p3cqcv6x'),('cmyb5l3tt002ftqvk1n96sxkj','cmyb89ffo002btqb4p3cqcv6x'),('cmyb5l461002itqvk49a74k9s','cmyb89ffo002btqb4p3cqcv6x');
/*!40000 ALTER TABLE `role_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameEn` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameBn` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `defaultDashboard` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '/portal',
  `isSystem` tinyint(1) NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `roles_code_key` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES ('cmyb5l3ir002etqvk6ze3aqp0','SUPER_ADMIN','Super Admin / Owner','সুপার অ্যাডমিন / মালিক','Full control over school system, RBAC, finance, and audit logs.','/portal/admin',1,1,'2026-12-31 05:58:39.891','2026-12-31 09:46:58.630'),('cmyb5l3tt002ftqvk1n96sxkj','PRINCIPAL','Principal / Head Teacher','অধ্যক্ষ / প্রধান শিক্ষক','Academic oversight, exam publishing, leave/waiver/TC approvals.','/portal/admin',1,1,'2026-12-31 05:58:40.289','2026-12-31 09:46:58.751'),('cmyb5l41o002gtqvkyn07c17z','VERSION_COORDINATOR','Version Coordinator','ভার্সন কো-অর্ডিনেটর','Manages assigned version (Bangla or English).','/portal/admin/academics',1,1,'2026-12-31 05:58:40.573','2026-12-31 09:46:58.826'),('cmyb5l44p002htqvkwg7kzzc6','SHIFT_IN_CHARGE','Shift In-Charge','শিফট ইন-চার্জ','Monitors routine and attendance of assigned shift.','/portal/admin/academics',1,1,'2026-12-31 05:58:40.681','2026-12-31 09:46:58.860'),('cmyb5l461002itqvk49a74k9s','OFFICE_CLERK','Admin / Admission Officer','অফিস ও ভর্তি কর্মকর্তা','Admissions, student profiles, parent link approvals, ID cards.','/portal/admin/students',1,1,'2026-12-31 05:58:40.729','2026-12-31 09:46:58.878'),('cmyb5l48g002jtqvkmy435wb4','EXAM_CONTROLLER','Exam Controller','পরীক্ষা নিয়ন্ত্রক','Exam setup, seat plan, admit cards, marks verification, tabulation.','/portal/exams',1,1,'2026-12-31 05:58:40.816','2026-12-31 09:46:58.925'),('cmyb5l4ab002ktqvk15qfpumv','ACCOUNTANT','Accountant / Cashier','হিসাবরক্ষক / ক্যাশিয়ার','Fee structures, billing, cash/MFS collection, receipts, cashbook.','/portal/fees',1,1,'2026-12-31 05:58:40.883','2026-12-31 09:46:58.944'),('cmyb5l4co002ltqvk06ij9dy4','HR_OFFICER','HR & Payroll Officer','এইচআর ও পেরোল কর্মকর্তা','Staff records, attendance, leave, salary and festival bonus drafts.','/portal/hr',1,1,'2026-12-31 05:58:40.968','2026-12-31 09:46:58.968'),('cmyb5l4du002mtqvkg0d9oomw','CLASS_TEACHER','Class Teacher','শ্রেণি শিক্ষক','Daily attendance, diary, remarks for assigned class/section.','/portal/teacher',1,1,'2026-12-31 05:58:41.011','2026-12-31 09:46:58.983'),('cmyb5l4gv002ntqvk7zvp8ney','SUBJECT_TEACHER','Subject Teacher','বিষয় শিক্ষক','Homework, study materials, and marks entry for assigned subjects.','/portal/teacher',1,1,'2026-12-31 05:58:41.119','2026-12-31 09:46:59.024'),('cmyb5l4il002otqvka84gzazf','GATE_SUPPORT_STAFF','Gate / Support Staff','গেট / সাপোর্ট স্টাফ','Read-only authorized pickup QR verification.','/portal/gate',1,1,'2026-12-31 05:58:41.182','2026-12-31 09:46:59.048'),('cmyb5l4j7002ptqvkkabz5y87','PARENT','Parent / Guardian','অভিভাবক','Access to verified children and student portal controls.','/portal/parent',1,1,'2026-12-31 05:58:41.203','2026-12-31 09:46:59.059'),('cmyb5l4l8002qtqvklrbpizbi','STUDENT','Student','শিক্ষার্থী','Age-appropriate, parent-controlled learning corner (Play–Class 5).','/portal/student',1,1,'2026-12-31 05:58:41.277','2026-12-31 09:46:59.084');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `school_facilities`
--

DROP TABLE IF EXISTS `school_facilities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `school_facilities` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` enum('EVENTS','CO_CURRICULAR','ACADEMIC','SAFETY','CARE') COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Sparkles',
  `titleEn` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `titleBn` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descriptionEn` varchar(400) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descriptionBn` varchar(400) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sortOrder` int NOT NULL DEFAULT '0',
  `isFeatured` tinyint(1) NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `school_facilities_campusId_category_sortOrder_idx` (`campusId`,`category`,`sortOrder`),
  CONSTRAINT `school_facilities_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `school_facilities`
--

LOCK TABLES `school_facilities` WRITE;
/*!40000 ALTER TABLE `school_facilities` DISABLE KEYS */;
INSERT INTO `school_facilities` VALUES ('cmyb89ga1004otqb4yiw80l1n','cmyb5l33x0000tqvkaj0eke7z','EVENTS','Bus','Annual Study Tour & Picnic','বার্ষিক শিক্ষা সফর ও পিকনিক','Safe, teacher-guided excursions every year to spark curiosity and friendship.','শিক্ষকদের তত্ত্বাবধানে নিরাপদ ও আনন্দময় বার্ষিক শিক্ষা সফর।',1,1,1,'2026-12-31 07:13:35.401','2026-12-31 07:13:35.401'),('cmyb89ga1004ptqb4c1utodtk','cmyb5l33x0000tqvkaj0eke7z','EVENTS','PartyPopper','Class Parties & Celebrations','ক্লাস পার্টি ও উৎসব উদযাপন','Joyful term-end class parties, Pahela Boishakh, Eid & festival mornings.','প্রতি টার্মে ক্লাস পার্টি, পহেলা বৈশাখ ও জাতীয় দিবস উদযাপন।',2,1,1,'2026-12-31 07:13:35.401','2026-12-31 07:13:35.401'),('cmyb89ga1004qtqb4qay6zltc','cmyb5l33x0000tqvkaj0eke7z','SAFETY','ShieldCheck','CCTV & Authorized Pickup Safety','সিসিটিভি ও নিরাপদ পিকআপ ব্যবস্থা','Verified QR guardian pickup passes and monitored campus entry/exit.','ভেরিফায়েড অভিভাবক ছাড়া কোনো শিশুকে ছুটি দেওয়া হয় না।',3,1,1,'2026-12-31 07:13:35.401','2026-12-31 07:13:35.401'),('cmyb89ga1004rtqb42sz4a6sa','cmyb5l33x0000tqvkaj0eke7z','ACADEMIC','MonitorPlay','Bright Multimedia Classrooms','মাল্টিমিডিয়া ও আলোকিত শ্রেণিকক্ষ','Clean, airy rooms with visual learning aids for rhymes, phonics & science.','ছবি ও ভিডিওর মাধ্যমে সহজ ও আনন্দময় পাঠদানের আধুনিক কক্ষ।',4,1,1,'2026-12-31 07:13:35.401','2026-12-31 07:13:35.401'),('cmyb89ga1004stqb4qjqko2p1','cmyb5l33x0000tqvkaj0eke7z','CO_CURRICULAR','Palette','Art, Drawing & Recitation Clubs','আর্ট, ড্রয়িং ও আবৃত্তি ক্লাব','Weekly painting, handwriting, storytelling & English speaking sessions.','সাপ্তাহিক ছবি আঁকা, হাতের লেখা ও সুন্দর উচ্চারণ চর্চা।',5,0,1,'2026-12-31 07:13:35.401','2026-12-31 07:13:35.401'),('cmyb89ga1004ttqb4dczkfnzz','cmyb5l33x0000tqvkaj0eke7z','EVENTS','Trophy','Annual Sports Day & Prize Giving','বার্ষিক ক্রীড়া প্রতিযোগিতা ও পুরস্কার','Fun athletic games, medals & recognition celebrating every child.','সব শিশুদের অংশগ্রহণে ক্রীড়া উৎসব, পদক ও পুরস্কার বিতরণ।',6,0,1,'2026-12-31 07:13:35.401','2026-12-31 07:13:35.401'),('cmyb89ga1004utqb4nj125mep','cmyb5l33x0000tqvkaj0eke7z','ACADEMIC','BookOpen','Kids Library & Story Hour','শিশুতোষ লাইব্রেরি ও গল্পের আসর','Illustrated Bangla and English storybooks nurturing an early reading habit.','বাংলা ও ইংরেজি রঙিন গল্পের বইয়ের মাধ্যমে পড়ার অভ্যাস গঠন।',7,0,1,'2026-12-31 07:13:35.401','2026-12-31 07:13:35.401'),('cmyb89ga1004vtqb4l9c9zwnv','cmyb5l33x0000tqvkaj0eke7z','CARE','HeartPulse','First Aid & Health Awareness','প্রাথমিক চিকিৎসা ও স্বাস্থ্য সচেতনতা','Dedicated first-aid kit, clean RO drinking water & hygienic washrooms.','বিশুদ্ধ পানীয় জল, পরিচ্ছন্ন ওয়াশরুম ও প্রাথমিক চিকিৎসা ব্যবস্থা।',8,0,1,'2026-12-31 07:13:35.401','2026-12-31 07:13:35.401'),('cmyb89ga1004wtqb4nsxq3ms2','cmyb5l33x0000tqvkaj0eke7z','SAFETY','Smartphone','Digital Diary & Kids Portal','ডিজিটাল ডায়েরি ও কিডস পোর্টাল','Live homework, notices, results & parent-controlled safe student portal.','হোমওয়ার্ক, নোটিশ ও অভিভাবক-নিয়ন্ত্রিত নিরাপদ পোর্টাল সুবিধা।',9,0,1,'2026-12-31 07:13:35.401','2026-12-31 07:13:35.401');
/*!40000 ALTER TABLE `school_facilities` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sections`
--

DROP TABLE IF EXISTS `sections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sections` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `versionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `shiftId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `classLevelId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `capacity` int NOT NULL DEFAULT '35',
  `roomNumber` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `sections_campusId_versionId_shiftId_classLevelId_name_key` (`campusId`,`versionId`,`shiftId`,`classLevelId`,`name`),
  KEY `sections_versionId_fkey` (`versionId`),
  KEY `sections_shiftId_fkey` (`shiftId`),
  KEY `sections_classLevelId_fkey` (`classLevelId`),
  CONSTRAINT `sections_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `sections_classLevelId_fkey` FOREIGN KEY (`classLevelId`) REFERENCES `class_levels` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `sections_shiftId_fkey` FOREIGN KEY (`shiftId`) REFERENCES `shifts` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `sections_versionId_fkey` FOREIGN KEY (`versionId`) REFERENCES `academic_versions` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sections`
--

LOCK TABLES `sections` WRITE;
/*!40000 ALTER TABLE `sections` DISABLE KEYS */;
INSERT INTO `sections` VALUES ('cmyb5l36v000gtqvk8j0hbcnq','cmyb5l33x0000tqvkaj0eke7z','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35g0007tqvk6q8qijc4','Rose',25,'101',1,'2026-12-31 05:58:39.463'),('cmyb5l37b000itqvktxpg1f3j','cmyb5l33x0000tqvkaj0eke7z','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l36e000ctqvk7ahf8084','Shapla',35,'204',1,'2026-12-31 05:58:39.479');
/*!40000 ALTER TABLE `sections` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shifts`
--

DROP TABLE IF EXISTS `shifts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shifts` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameEn` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameBn` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `startTime` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `endTime` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `shifts_code_key` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shifts`
--

LOCK TABLES `shifts` WRITE;
/*!40000 ALTER TABLE `shifts` DISABLE KEYS */;
INSERT INTO `shifts` VALUES ('cmyb5l3520005tqvkwm5fxbe5','MORNING','Morning Shift','প্রভাতি শিফট','08:00','11:30',1,'2026-12-31 05:58:39.398'),('cmyb5l35a0006tqvkksxg0z18','DAY','Day Shift','দিবা শিফট','12:00','16:00',1,'2026-12-31 05:58:39.406');
/*!40000 ALTER TABLE `shifts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `staff_leave_requests`
--

DROP TABLE IF EXISTS `staff_leave_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `staff_leave_requests` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `staffUserId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `leaveType` enum('CASUAL','SICK','MATERNITY','FESTIVAL') COLLATE utf8mb4_unicode_ci NOT NULL,
  `startDate` date NOT NULL,
  `endDate` date NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('PENDING','APPROVED','REJECTED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `reviewNote` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reviewedById` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reviewedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `staff_leave_requests_status_createdAt_idx` (`status`,`createdAt`),
  KEY `staff_leave_requests_staffUserId_fkey` (`staffUserId`),
  KEY `staff_leave_requests_reviewedById_fkey` (`reviewedById`),
  CONSTRAINT `staff_leave_requests_reviewedById_fkey` FOREIGN KEY (`reviewedById`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `staff_leave_requests_staffUserId_fkey` FOREIGN KEY (`staffUserId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `staff_leave_requests`
--

LOCK TABLES `staff_leave_requests` WRITE;
/*!40000 ALTER TABLE `staff_leave_requests` DISABLE KEYS */;
/*!40000 ALTER TABLE `staff_leave_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_attendances`
--

DROP TABLE IF EXISTS `student_attendances`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `student_attendances` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `studentId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sectionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date` date NOT NULL,
  `status` enum('PRESENT','ABSENT','LATE','LEAVE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PRESENT',
  `remark` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `markedById` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `student_attendances_studentId_date_key` (`studentId`,`date`),
  KEY `student_attendances_sectionId_date_idx` (`sectionId`,`date`),
  KEY `student_attendances_markedById_fkey` (`markedById`),
  CONSTRAINT `student_attendances_markedById_fkey` FOREIGN KEY (`markedById`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `student_attendances_sectionId_fkey` FOREIGN KEY (`sectionId`) REFERENCES `sections` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `student_attendances_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_attendances`
--

LOCK TABLES `student_attendances` WRITE;
/*!40000 ALTER TABLE `student_attendances` DISABLE KEYS */;
INSERT INTO `student_attendances` VALUES ('cmyb9t9ym0059tq6w95kglmv2','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 07:56:59.950','2026-12-31 07:56:59.950'),('cmyb9t9ys005btq6w83pnof8o','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l36v000gtqvk8j0hbcnq','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 07:56:59.956','2026-12-31 07:56:59.956');
/*!40000 ALTER TABLE `student_attendances` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_enrollments`
--

DROP TABLE IF EXISTS `student_enrollments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `student_enrollments` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `studentId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `academicYearId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `versionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `shiftId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `classLevelId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sectionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rollNumber` int DEFAULT NULL,
  `status` enum('ACTIVE','PROMOTED','REPEATED','TRANSFERRED','DROPPED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `enrolledAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `student_enrollments_studentId_academicYearId_key` (`studentId`,`academicYearId`),
  KEY `student_enrollments_academicYearId_sectionId_idx` (`academicYearId`,`sectionId`),
  KEY `student_enrollments_versionId_fkey` (`versionId`),
  KEY `student_enrollments_shiftId_fkey` (`shiftId`),
  KEY `student_enrollments_classLevelId_fkey` (`classLevelId`),
  KEY `student_enrollments_sectionId_fkey` (`sectionId`),
  CONSTRAINT `student_enrollments_academicYearId_fkey` FOREIGN KEY (`academicYearId`) REFERENCES `academic_years` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `student_enrollments_classLevelId_fkey` FOREIGN KEY (`classLevelId`) REFERENCES `class_levels` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `student_enrollments_sectionId_fkey` FOREIGN KEY (`sectionId`) REFERENCES `sections` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `student_enrollments_shiftId_fkey` FOREIGN KEY (`shiftId`) REFERENCES `shifts` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `student_enrollments_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `student_enrollments_versionId_fkey` FOREIGN KEY (`versionId`) REFERENCES `academic_versions` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_enrollments`
--

LOCK TABLES `student_enrollments` WRITE;
/*!40000 ALTER TABLE `student_enrollments` DISABLE KEYS */;
INSERT INTO `student_enrollments` VALUES ('cmyb5l4wf003ltqvkgxq7qfqj','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l34d0002tqvktz3oscsz','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35g0007tqvk6q8qijc4','cmyb5l36v000gtqvk8j0hbcnq',1,'ACTIVE','2026-12-31 05:58:41.679','2026-12-31 05:58:41.679'),('cmyb5l4x1003ptqvko9l3f4vl','cmyb5l4wv003ntqvkz42nykzn','cmyb5l34d0002tqvktz3oscsz','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l36e000ctqvk7ahf8084','cmyb5l37b000itqvktxpg1f3j',5,'ACTIVE','2026-12-31 05:58:41.701','2026-12-31 05:58:41.701');
/*!40000 ALTER TABLE `student_enrollments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_guardians`
--

DROP TABLE IF EXISTS `student_guardians`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `student_guardians` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `studentId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `guardianId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `relation` enum('FATHER','MOTHER','LOCAL_GUARDIAN') COLLATE utf8mb4_unicode_ci NOT NULL,
  `isPrimary` tinyint(1) NOT NULL DEFAULT '0',
  `isAuthorizedPickup` tinyint(1) NOT NULL DEFAULT '1',
  `canViewResults` tinyint(1) NOT NULL DEFAULT '1',
  `canPayFees` tinyint(1) NOT NULL DEFAULT '1',
  `canApplyLeave` tinyint(1) NOT NULL DEFAULT '1',
  `canManageStudentLogin` tinyint(1) NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `student_guardians_studentId_guardianId_key` (`studentId`,`guardianId`),
  KEY `student_guardians_guardianId_fkey` (`guardianId`),
  CONSTRAINT `student_guardians_guardianId_fkey` FOREIGN KEY (`guardianId`) REFERENCES `guardians` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `student_guardians_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_guardians`
--

LOCK TABLES `student_guardians` WRITE;
/*!40000 ALTER TABLE `student_guardians` DISABLE KEYS */;
INSERT INTO `student_guardians` VALUES ('cmyb5l4xc003rtqvkfhsccizf','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l4vu003htqvk2k8coqij','FATHER',1,1,1,1,1,1,'2026-12-31 05:58:41.712'),('cmyb5l4xi003ttqvk9i6qv7mf','cmyb5l4wv003ntqvkz42nykzn','cmyb5l4vu003htqvk2k8coqij','FATHER',1,1,1,1,1,1,'2026-12-31 05:58:41.718');
/*!40000 ALTER TABLE `student_guardians` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_portal_controls`
--

DROP TABLE IF EXISTS `student_portal_controls`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `student_portal_controls` (
  `studentId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `isLoginEnabled` tinyint(1) NOT NULL DEFAULT '0',
  `pinHash` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `allowedModulesJson` json NOT NULL,
  `failedAttempts` int NOT NULL DEFAULT '0',
  `lockedUntil` datetime(3) DEFAULT NULL,
  `lastLoginAt` datetime(3) DEFAULT NULL,
  `updatedByGuardianId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`studentId`),
  KEY `student_portal_controls_updatedByGuardianId_fkey` (`updatedByGuardianId`),
  CONSTRAINT `student_portal_controls_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `student_portal_controls_updatedByGuardianId_fkey` FOREIGN KEY (`updatedByGuardianId`) REFERENCES `guardians` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_portal_controls`
--

LOCK TABLES `student_portal_controls` WRITE;
/*!40000 ALTER TABLE `student_portal_controls` DISABLE KEYS */;
INSERT INTO `student_portal_controls` VALUES ('cmyb5l4w5003jtqvkqtanw6rv',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"ATTENDANCE_BADGES\"]',0,NULL,NULL,'cmyb5l4vu003htqvk2k8coqij','2026-12-31 05:58:41.688'),('cmyb5l4wv003ntqvkz42nykzn',1,'$2a$10$Ef30XQIyrNP8nCjZch4nBO6peQmku8l1KHBOr1/ti5sFKXRUaK8SK','[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,'2026-12-31 09:48:41.805','cmyb5l4vu003htqvk2k8coqij','2026-12-31 09:48:41.806');
/*!40000 ALTER TABLE `student_portal_controls` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `students`
--

DROP TABLE IF EXISTS `students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `students` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `studentCode` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameEn` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameBn` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `gender` enum('MALE','FEMALE','OTHER') COLLATE utf8mb4_unicode_ci NOT NULL,
  `dateOfBirth` date NOT NULL,
  `brn` varchar(17) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bloodGroup` varchar(5) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `religion` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `photoUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `medicalNotes` text COLLATE utf8mb4_unicode_ci,
  `presentAddress` text COLLATE utf8mb4_unicode_ci,
  `permanentAddress` text COLLATE utf8mb4_unicode_ci,
  `admissionDate` date NOT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `deletedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `students_studentCode_key` (`studentCode`),
  UNIQUE KEY `students_userId_key` (`userId`),
  KEY `students_studentCode_idx` (`studentCode`),
  KEY `students_brn_idx` (`brn`),
  KEY `students_campusId_fkey` (`campusId`),
  CONSTRAINT `students_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `students_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `students`
--

LOCK TABLES `students` WRITE;
/*!40000 ALTER TABLE `students` DISABLE KEYS */;
INSERT INTO `students` VALUES ('cmyb5l4w5003jtqvkqtanw6rv','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-EV-001','Ayaan Rahman','আয়ান রহমান','MALE','2022-05-12','20222612345678901','O+','Islam',NULL,NULL,NULL,NULL,'2027-01-01',1,NULL,'2026-12-31 05:58:41.669','2026-12-31 05:58:41.669'),('cmyb5l4wv003ntqvkz42nykzn','cmyb5l33x0000tqvkaj0eke7z','cmyb5lf6g0005tqhg09yabnul','AIS-2027-BV-301','Tasnim Rahman','তাসনিম রহমান','FEMALE','2018-03-18','20182698765432109','B+','Islam',NULL,NULL,NULL,NULL,'2025-01-01',1,NULL,'2026-12-31 05:58:41.695','2026-12-31 05:58:55.006');
/*!40000 ALTER TABLE `students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subjects`
--

DROP TABLE IF EXISTS `subjects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `subjects` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameEn` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nameBn` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `isOptional` tinyint(1) NOT NULL DEFAULT '0',
  `religion` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `subjects_code_key` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subjects`
--

LOCK TABLES `subjects` WRITE;
/*!40000 ALTER TABLE `subjects` DISABLE KEYS */;
INSERT INTO `subjects` VALUES ('cmyb8jsl8004wtqqobncjwxby','BAN','Bangla','বাংলা',0,NULL,1,'2026-12-31 07:21:37.916'),('cmyb8jslf004xtqqoik7deixi','ENG','English','ইংরেজি',0,NULL,1,'2026-12-31 07:21:37.923'),('cmyb8jslj004ytqqorzl7cbuq','MATH','Mathematics','গণিত',0,NULL,1,'2026-12-31 07:21:37.928'),('cmyb8jslo004ztqqoy8zk02m7','SCI','General Science','প্রাথমিক বিজ্ঞান',0,NULL,1,'2026-12-31 07:21:37.932'),('cmyb8jsls0050tqqo5tdwu87v','REL_ISLAM','Islam & Moral Education','ইসলাম ও নৈতিক শিক্ষা',0,'Islam',1,'2026-12-31 07:21:37.936'),('cmyb8jslx0051tqqonrbt43qv','ART','Drawing & Art','চারু ও কারুকলা',0,NULL,1,'2026-12-31 07:21:37.941');
/*!40000 ALTER TABLE `subjects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `teacher_assignments`
--

DROP TABLE IF EXISTS `teacher_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `teacher_assignments` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `academicYearId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `teacherUserId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sectionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subjectId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `isClassTeacher` tinyint(1) NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `teacher_assignments_teacherUserId_academicYearId_idx` (`teacherUserId`,`academicYearId`),
  KEY `teacher_assignments_academicYearId_fkey` (`academicYearId`),
  KEY `teacher_assignments_sectionId_fkey` (`sectionId`),
  KEY `teacher_assignments_subjectId_fkey` (`subjectId`),
  CONSTRAINT `teacher_assignments_academicYearId_fkey` FOREIGN KEY (`academicYearId`) REFERENCES `academic_years` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `teacher_assignments_sectionId_fkey` FOREIGN KEY (`sectionId`) REFERENCES `sections` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `teacher_assignments_subjectId_fkey` FOREIGN KEY (`subjectId`) REFERENCES `subjects` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `teacher_assignments_teacherUserId_fkey` FOREIGN KEY (`teacherUserId`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `teacher_assignments`
--

LOCK TABLES `teacher_assignments` WRITE;
/*!40000 ALTER TABLE `teacher_assignments` DISABLE KEYS */;
INSERT INTO `teacher_assignments` VALUES ('cmyb5wp4s003ltq94su16qeb8','cmyb5l34d0002tqvktz3oscsz','cmyb5wp4c003ftq94mzc8oank','cmyb5l37b000itqvktxpg1f3j',NULL,1,'2026-12-31 06:07:41.117');
/*!40000 ALTER TABLE `teacher_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_permission_overrides`
--

DROP TABLE IF EXISTS `user_permission_overrides`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_permission_overrides` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `permissionId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `effect` enum('ALLOW','DENY') COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `expiresAt` datetime(3) DEFAULT NULL,
  `createdBy` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_permission_overrides_userId_permissionId_key` (`userId`,`permissionId`),
  KEY `user_permission_overrides_permissionId_fkey` (`permissionId`),
  CONSTRAINT `user_permission_overrides_permissionId_fkey` FOREIGN KEY (`permissionId`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_permission_overrides_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_permission_overrides`
--

LOCK TABLES `user_permission_overrides` WRITE;
/*!40000 ALTER TABLE `user_permission_overrides` DISABLE KEYS */;
/*!40000 ALTER TABLE `user_permission_overrides` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_roles`
--

DROP TABLE IF EXISTS `user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_roles` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `roleId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `isDefault` tinyint(1) NOT NULL DEFAULT '0',
  `assignedBy` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_roles_userId_roleId_key` (`userId`,`roleId`),
  KEY `user_roles_roleId_fkey` (`roleId`),
  CONSTRAINT `user_roles_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_roles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_roles`
--

LOCK TABLES `user_roles` WRITE;
/*!40000 ALTER TABLE `user_roles` DISABLE KEYS */;
INSERT INTO `user_roles` VALUES ('cmyb5l4va003atqvkdul8mk7h','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0',1,NULL,'2026-12-31 05:58:41.638'),('cmyb5l4vp003ftqvkrnd7rdlu','cmyb5l4vk003dtqvku7qtijpv','cmyb5l4j7002ptqvkkabz5y87',1,NULL,'2026-12-31 05:58:41.654'),('cmyb5lf6i0007tqhgbrrsaeur','cmyb5lf6g0005tqhg09yabnul','cmyb5l4l8002qtqvklrbpizbi',1,NULL,'2026-12-31 05:58:55.002'),('cmyb5wp4h003htq94l521j3cb','cmyb5wp4c003ftq94mzc8oank','cmyb5l4du002mtqvkg0d9oomw',1,NULL,'2026-12-31 06:07:41.105'),('cmyb8jsl2004vtqqot3hbzjyo','cmyb8jskw004ttqqorp3bdh6o','cmyb5l4ab002ktqvk15qfpumv',1,NULL,'2026-12-31 07:21:37.911'),('cmybcp5kl005ttqlca341f5cy','cmybcp5kg005rtqlcji76d3dv','cmyb5l3tt002ftqvk1n96sxkj',1,NULL,'2026-12-31 09:17:46.486'),('cmybcp5mn005xtqlcnthfs603','cmybcp5mh005vtqlcaekqfw48','cmyb5l461002itqvk49a74k9s',1,NULL,'2026-12-31 09:17:46.559'),('cmybcp5oq0061tqlceo8qzkzl','cmybcp5ol005ztqlco39o6c5o','cmyb5l4il002otqvka84gzazf',1,NULL,'2026-12-31 09:17:46.635');
/*!40000 ALTER TABLE `user_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_scopes`
--

DROP TABLE IF EXISTS `user_scopes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_scopes` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `roleId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `scopeType` enum('ALL','CAMPUS','VERSION','SHIFT','ASSIGNED_SECTIONS','ASSIGNED_SUBJECTS','LINKED_CHILDREN','SELF') COLLATE utf8mb4_unicode_ci NOT NULL,
  `scopeRefId` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `user_scopes_userId_roleId_idx` (`userId`,`roleId`),
  KEY `user_scopes_roleId_fkey` (`roleId`),
  CONSTRAINT `user_scopes_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_scopes_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_scopes`
--

LOCK TABLES `user_scopes` WRITE;
/*!40000 ALTER TABLE `user_scopes` DISABLE KEYS */;
INSERT INTO `user_scopes` VALUES ('cmyb5l4vg003btqvk03hn34vw','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 05:58:41.644'),('cmyb5lf6k0009tqhgg2y7teph','cmyb5lf6g0005tqhg09yabnul','cmyb5l4l8002qtqvklrbpizbi','SELF','cmyb5l4wv003ntqvkz42nykzn','2026-12-31 05:58:55.004'),('cmyb5wp47003dtq94hpf0cv9x','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 06:07:41.096'),('cmyb5wp4n003jtq94ynsfis6i','cmyb5wp4c003ftq94mzc8oank','cmyb5l4du002mtqvkg0d9oomw','ASSIGNED_SECTIONS','cmyb5l37b000itqvktxpg1f3j','2026-12-31 06:07:41.112'),('cmyb7wfnq003dtql43qjz577m','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 07:03:28.071'),('cmyb89g7m003htqb45a8u34yb','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 07:13:35.314'),('cmyb8jshv003ztqqom1yybzle','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 07:21:37.795'),('cmyb9t9ur0043tq6wr95t9789','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 07:56:59.812'),('cmybbrndo004htqzgkybpn2db','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 08:51:43.261'),('cmybcp5en004htqlc7t9x2j4s','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 09:17:46.272'),('cmybdqq8k004htqjk6vqrb8wh','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 09:46:59.541');
/*!40000 ALTER TABLE `user_scopes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `campusId` varchar(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `accountType` enum('STAFF','PARENT','STUDENT') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'STAFF',
  `fullName` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `passwordHash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `preferredLocale` enum('en','bn') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'en',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `permissionVersion` int NOT NULL DEFAULT '1',
  `lastLoginAt` datetime(3) DEFAULT NULL,
  `deletedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_key` (`email`),
  UNIQUE KEY `users_phone_key` (`phone`),
  KEY `users_campusId_fkey` (`campusId`),
  CONSTRAINT `users_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('cmyb5l4v00038tqvkqgdhrexl','cmyb5l33x0000tqvkaj0eke7z','STAFF','AIS Super Admin','admin@ais.edu.bd','01700000001','$2a$10$JAQISDIuYU4KUvTY/fyyLeLI6bA84xMlsSpdAv9GVlPuYvgJFfJNG','en',1,1,'2026-12-31 09:47:18.473',NULL,'2026-12-31 05:58:41.628','2026-12-31 09:47:18.475'),('cmyb5l4vk003dtqvku7qtijpv','cmyb5l33x0000tqvkaj0eke7z','PARENT','Md. Karim Rahman','parent@ais.edu.bd','01711000001','$2a$10$0QHlNDFnfH2iyxg.U8iu3ex8D/687kCq5TKfj95UDJ.GWmrpExjSG','bn',1,1,'2026-12-31 09:48:34.362',NULL,'2026-12-31 05:58:41.648','2026-12-31 09:48:34.363'),('cmyb5lf6g0005tqhg09yabnul','cmyb5l33x0000tqvkaj0eke7z','STUDENT','Tasnim Rahman',NULL,NULL,'$2a$10$Ef30XQIyrNP8nCjZch4nBO6peQmku8l1KHBOr1/ti5sFKXRUaK8SK','en',1,1,NULL,NULL,'2026-12-31 05:58:55.000','2026-12-31 05:58:55.000'),('cmyb5wp4c003ftq94mzc8oank','cmyb5l33x0000tqvkaj0eke7z','STAFF','Ms. Nusrat Jahan','teacher@ais.edu.bd','01722000001','$2a$10$lc/8Qg8U5SOEm5pG.llqn.attjWe1LFoFMtZgy0hykkQ5QIYgAbtK','bn',1,1,'2026-12-31 09:48:09.113',NULL,'2026-12-31 06:07:41.100','2026-12-31 09:48:09.114'),('cmyb8jskw004ttqqorp3bdh6o','cmyb5l33x0000tqvkaj0eke7z','STAFF','Mr. Rafiqul Islam','accountant@ais.edu.bd','01733000001','$2a$10$VAtA/gDbiWvas58pFy4poOaX7SO56nThWSS4hOtJ6fqnrEhxqzTWC','en',1,1,'2026-12-31 09:48:26.715',NULL,'2026-12-31 07:21:37.904','2026-12-31 09:48:26.717'),('cmybcp5kg005rtqlcji76d3dv','cmyb5l33x0000tqvkaj0eke7z','STAFF','Dr. Farzana Hossain (Principal)','principal@ais.edu.bd','01744000001','$2a$10$YcDmlD.ck2axjZZHx5943u8DoLm.jJbxd.Xn6muuX0ZaqHLQmPvP.','en',1,1,'2026-12-31 09:47:43.339',NULL,'2026-12-31 09:17:46.480','2026-12-31 09:47:43.341'),('cmybcp5mh005vtqlcaekqfw48','cmyb5l33x0000tqvkaj0eke7z','STAFF','Md. Tanvir Alam (Office)','office@ais.edu.bd','01755000001','$2a$10$FYBE3K.pqQcRIMwq1pHUqevNUk5qtYj.xPRDR9QFXBkkvBt0mO7vS','en',1,1,'2026-12-31 09:47:50.452',NULL,'2026-12-31 09:17:46.553','2026-12-31 09:47:50.453'),('cmybcp5ol005ztqlco39o6c5o','cmyb5l33x0000tqvkaj0eke7z','STAFF','Md. Jalal Uddin (Gate)','gate@ais.edu.bd','01766000001','$2a$10$yXBZWFMESE1LbSvo0oJBNOIxN8Qoz67znQd66bE2qUSTxEZpPVbUW','en',1,1,'2026-12-31 09:48:02.113',NULL,'2026-12-31 09:17:46.628','2026-12-31 09:48:02.115');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'advance_international_school'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-31 15:48:53
