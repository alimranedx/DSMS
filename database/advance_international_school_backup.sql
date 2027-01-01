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
  KEY `admission_inquiries_classLevelId_fkey` (`classLevelId`),
  KEY `admission_inquiries_campusId_status_createdAt_idx` (`campusId`,`status`,`createdAt`),
  CONSTRAINT `admission_inquiries_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `admission_inquiries_classLevelId_fkey` FOREIGN KEY (`classLevelId`) REFERENCES `class_levels` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admission_inquiries`
--

LOCK TABLES `admission_inquiries` WRITE;
/*!40000 ALTER TABLE `admission_inquiries` DISABLE KEYS */;
INSERT INTO `admission_inquiries` VALUES ('cmybbrnj90064tqzgoxf8s12h','cmyb5l33x0000tqvkaj0eke7z','cmyb5l361000atqvkkvva00kb','Farhan Chowdhury','ফারহান চৌধুরী','MALE','2020-08-10','ENGLISH','Salma Chowdhury','01755000011',NULL,'Uttara, Dhaka','Interested in Morning Shift + School Van.',NULL,'NEW',NULL,'2026-12-31 08:51:43.462','2026-12-31 08:51:43.462'),('cmybf9ihi00o4tqg094klzqj1','cmyb5l33x0000tqvkaj0eke7z','cmyb5l35n0008tqvkudu5yg6m','Aisha Noor','আয়েশা নূর','FEMALE','2021-04-12','BANGLA','Kamrul Hasan','01755000012',NULL,'Sector 6, Uttara, Dhaka',NULL,'Called parent; campus tour scheduled.','CONTACTED',NULL,'2026-12-31 10:29:35.574','2026-12-31 10:29:35.574'),('cmybf9ihi00o5tqg0akq4uwyo','cmyb5l33x0000tqvkaj0eke7z','cmyb5l35u0009tqvkotauchy3','Tarek Aziz','তারেক আজিজ','MALE','2020-02-20','ENGLISH','Roksana Begum','01755000013',NULL,'Sector 9, Uttara, Dhaka',NULL,'Oral readiness assessment on Sunday 10 AM.','INTERVIEW',NULL,'2026-12-31 10:29:35.574','2026-12-31 10:29:35.574'),('cmybf9ihi00o6tqg067epiex7','cmyb5l33x0000tqvkaj0eke7z','cmyb5l367000btqvk97f6f534','Marium Akter','মরিয়ম আক্তার','FEMALE','2018-07-07','BANGLA','Nazrul Islam','01755000014',NULL,'Ashkona, Dhaka',NULL,'Ready for 1-click admission & Claim Code.','ENROLLED','cmycrrol30009tqnol5xw87hb','2026-12-31 10:29:35.574','2027-01-01 09:07:24.898'),('cmycrikef0005tqeke9vpwtkc','cmyb5l33x0000tqvkaj0eke7z','cmyb5l35n0008tqvkudu5yg6m','Ahanf Al Mueen','আহনাফ আল মুঈন','MALE','2021-10-25','ENGLISH','Md. Al Imran','01744547855','ais@gmail.com','Mirpur, Dhaka','Nothing goes there now',NULL,'NEW',NULL,'2027-01-01 09:00:19.527','2027-01-01 09:00:19.527');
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
  KEY `audit_logs_createdAt_idx` (`createdAt`),
  CONSTRAINT `audit_logs_actorUserId_fkey` FOREIGN KEY (`actorUserId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES ('cmyb8b54a0007tqqor89mlxfd','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_CREATED','AdmissionFeeItem','cmyb8b5420005tqqou0n61fln','null','{\"amount\": 250, \"labelEn\": \"Smoke Test Charge\", \"versionCode\": \"ALL\"}',NULL,'2026-12-31 07:14:54.250'),('cmyb8b5520009tqqoeumeggph','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_UPDATED','AdmissionFeeItem','cmyb8b5420005tqqou0n61fln','{\"amount\": 250, \"labelEn\": \"Smoke Test Charge\"}','{\"amount\": 350, \"labelEn\": \"Smoke Test Updated\"}',NULL,'2026-12-31 07:14:54.279'),('cmyb8b55s000btqqooyj24ima','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_DELETED','AdmissionFeeItem','cmyb8b5420005tqqou0n61fln','{\"amount\": 350, \"labelEn\": \"Smoke Test Updated\"}','null',NULL,'2026-12-31 07:14:54.304'),('cmybf3ksg002vtqqookryh69q',NULL,'USER_SELF_REGISTERED','User','cmybf3krz002ntqqo228qzc89','null','{\"role\": \"PARENT\", \"email\": \"evil@ais.edu.bd\", \"phone\": null}','::1','2026-12-31 10:24:58.624'),('cmybf3kwf0031tqqohda16stp','cmyb5l4v00038tqvkqgdhrexl','RBAC_ROLE_PERMISSIONS_UPDATED','Role','cmyb5l461002itqvk49a74k9s','[\"dashboard.academic.view\", \"academic.structure.view\", \"academic.routine.view\", \"academic.routine.manage\", \"students.profile.view\", \"students.profile.create\", \"students.profile.edit\", \"students.doc.print\", \"students.pickup.view\", \"students.pickup.manage\", \"parents.claim_code.generate\", \"parents.link_request.view\", \"parents.link_request.approve\", \"hr.self.view\", \"comms.notice.view\", \"cms.inquiry.manage\", \"cms.admission.view\", \"cms.admission.manage\"]','[\"dashboard.academic.view\", \"academic.structure.view\", \"academic.routine.view\", \"academic.routine.manage\", \"students.profile.view\", \"students.profile.create\", \"students.profile.edit\", \"students.doc.print\", \"students.pickup.view\", \"students.pickup.manage\", \"parents.claim_code.generate\", \"parents.link_request.view\", \"parents.link_request.approve\", \"hr.self.view\", \"comms.notice.view\", \"cms.admission.view\", \"cms.admission.manage\"]',NULL,'2026-12-31 10:24:58.768'),('cmybf3l180035tqqo3s8rmkn3','cmyb5l4v00038tqvkqgdhrexl','RBAC_ROLE_PERMISSIONS_UPDATED','Role','cmyb5l461002itqvk49a74k9s','[\"dashboard.academic.view\", \"academic.structure.view\", \"academic.routine.view\", \"academic.routine.manage\", \"students.profile.view\", \"students.profile.create\", \"students.profile.edit\", \"students.doc.print\", \"students.pickup.view\", \"students.pickup.manage\", \"parents.claim_code.generate\", \"parents.link_request.view\", \"parents.link_request.approve\", \"hr.self.view\", \"comms.notice.view\", \"cms.admission.view\", \"cms.admission.manage\"]','[\"dashboard.academic.view\", \"academic.structure.view\", \"academic.routine.view\", \"academic.routine.manage\", \"students.profile.view\", \"students.profile.create\", \"students.profile.edit\", \"students.doc.print\", \"students.pickup.view\", \"students.pickup.manage\", \"parents.claim_code.generate\", \"parents.link_request.view\", \"parents.link_request.approve\", \"hr.self.view\", \"comms.notice.view\", \"cms.inquiry.manage\", \"cms.admission.view\", \"cms.admission.manage\"]',NULL,'2026-12-31 10:24:58.940'),('cmycrrom2000itqnogxx5y7ut','cmyb5l4v00038tqvkqgdhrexl','STUDENT_ADMITTED','Student','cmycrrol30009tqnol5xw87hb','null','{\"nameEn\": \"Marium Akter\", \"sectionId\": \"cmyb5l36v000gtqvk8j0hbcnq\", \"studentCode\": \"AIS-2027-EV-504\"}',NULL,'2027-01-01 09:07:24.890'),('cmycrromh000ktqnoiuwgib4j','cmyb5l4v00038tqvkqgdhrexl','INQUIRY_CONVERTED_TO_STUDENT','AdmissionInquiry','cmybf9ihi00o6tqg067epiex7','null','{\"studentCode\": \"AIS-2027-EV-504\"}',NULL,'2027-01-01 09:07:24.905'),('cmycsn4dt0005tqvwclixjvew','cmyb5l4v00038tqvkqgdhrexl','STUDENT_UPDATED','Student','cmyb5l4w5003jtqvkqtanw6rv','{\"brn\": \"20222612345678901\", \"nameEn\": \"Ayaan Rahman\"}','{\"brn\": \"20222612345678901\", \"nameEn\": \"Ayaan Rahman\"}',NULL,'2027-01-01 09:31:51.665'),('cmyct197o0007tqbwoqw9bwhp','cmyb5l4v00038tqvkqgdhrexl','SECTION_DELETED','Section','cmyct19620005tqbwerb8tgoz','{\"name\": \"TempDelSec\", \"roomNumber\": \"988\"}','null',NULL,'2027-01-01 09:42:51.108'),('cmyct19a2000atqbw3187pkx8','cmyb5l4v00038tqvkqgdhrexl','SUBJECT_DELETED','Subject','cmyct198s0008tqbwx30we54g','{\"code\": \"TMPDEL\", \"nameEn\": \"Temp Delete Subject\"}','null',NULL,'2027-01-01 09:42:51.194'),('cmycti8nt000ktqbwsjifuzn5','cmyb5l4v00038tqvkqgdhrexl','SECTION_DELETED','Section','cmycscdfy000btqowczkohgpc','{\"name\": \"Lotous\", \"roomNumber\": \"102\"}','null',NULL,'2027-01-01 09:56:03.545'),('cmycvyw9y000wtqhs5b8yxdu0','cmyb5l4v00038tqvkqgdhrexl','PICKUP_PERSON_ADDED','AuthorizedPickup','cmycvyw9j000utqhs3i841iox','null','{\"qrToken\": \"AIS-PK-9C38BEF7\", \"fullName\": \"QA Pickup One\", \"studentId\": \"cmycrrol30009tqnol5xw87hb\"}',NULL,'2027-01-01 11:04:59.879'),('cmycvywbg000ytqhs969spmuc','cmyb5l4v00038tqvkqgdhrexl','PICKUP_PERSON_REVOKED','AuthorizedPickup','cmycvyw9j000utqhs3i841iox','null','null',NULL,'2027-01-01 11:04:59.932'),('cmycvzy70001ctqhsrhnntfe0','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_CREATED','AdmissionFeeItem','cmycvzy6r001atqhs4m0xxizw','null','{\"amount\": 100, \"labelEn\": \"QA Fee Test\", \"versionCode\": \"ALL\"}',NULL,'2027-01-01 11:05:49.021'),('cmycvzy8d001gtqhseu4e5mn0','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_CREATED','AdmissionFeeItem','cmycvzy86001etqhsx2d9ossk','null','{\"amount\": 100, \"labelEn\": \"QA Fee Test\", \"versionCode\": \"ALL\"}',NULL,'2027-01-01 11:05:49.069'),('cmycvzybl001itqhsco69q7dw','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_DELETED','AdmissionFeeItem','cmycvzy6r001atqhs4m0xxizw','{\"amount\": 100, \"labelEn\": \"QA Fee Test\"}','null',NULL,'2027-01-01 11:05:49.185'),('cmycvzycw001ktqhss3g48gok','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_DELETED','AdmissionFeeItem','cmycvzy86001etqhsx2d9ossk','{\"amount\": 100, \"labelEn\": \"QA Fee Test\"}','null',NULL,'2027-01-01 11:05:49.232'),('cmycweock0005tq08wwgj6fyj','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_CREATED','AdmissionFeeItem','cmycweoce0003tq08aagvb98m','null','{\"amount\": 150, \"labelEn\": \"QA Unique Fee\", \"versionCode\": \"ALL\"}',NULL,'2027-01-01 11:17:16.100'),('cmycweods0007tq08q18ksykn','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_UPDATED','AdmissionFeeItem','cmycweoce0003tq08aagvb98m','{\"amount\": 150, \"labelEn\": \"QA Unique Fee\"}','{\"amount\": 200, \"labelEn\": \"QA Unique Fee\"}',NULL,'2027-01-01 11:17:16.144'),('cmycweoef0009tq08zmalxgv7','cmyb5l4v00038tqvkqgdhrexl','ADMISSION_FEE_DELETED','AdmissionFeeItem','cmycweoce0003tq08aagvb98m','{\"amount\": 200, \"labelEn\": \"QA Unique Fee\"}','null',NULL,'2027-01-01 11:17:16.167'),('cmyd1dqnj0005tqw4i9i9i2c3','cmyb5l4v00038tqvkqgdhrexl','PROFILE_UPDATED','User','cmyb5l4v00038tqvkqgdhrexl','null','{\"fields\": [\"gender\", \"bloodGroup\", \"emergencyPhone\", \"presentAddress\", \"qualification\"]}','::1','2027-01-01 13:36:30.511'),('cmyd1dqpp0007tqw4znwyih0d','cmyb5l4v00038tqvkqgdhrexl','PROFILE_PHOTO_UPDATED','User','cmyb5l4v00038tqvkqgdhrexl','null','{\"photoUrl\": \"/uploads/avatars/8f54b22c-3d4f-487b-ac02-809e011255ef.webp\"}','::1','2027-01-01 13:36:30.589'),('cmyd1dqul000btqw49tdjnn3q','cmyb5l4v00038tqvkqgdhrexl','STAFF_PROFILE_UPDATED','StaffProfile','cmybcp5kg005rtqlcji76d3dv','null','{\"department\": \"Administration\", \"designation\": \"Principal\", \"joiningDate\": \"2020-01-01T00:00:00.000Z\", \"employeeCode\": \"AIS-EMP-001\"}','::1','2027-01-01 13:36:30.766'),('cmyd1dqve000ftqw4l39z9ah3','cmyb5l4v00038tqvkqgdhrexl','STAFF_SIGNATURE_UPDATED','StaffProfile','cmybcp5kg005rtqlcji76d3dv','null','{\"signatureUrl\": \"/uploads/signatures/8d1d46b3-2742-4510-93c6-eda9cfe61a09.webp\"}','::1','2027-01-01 13:36:30.794'),('cmyd1dqw0000jtqw4g6pahs2h','cmyb5l4v00038tqvkqgdhrexl','STAFF_PROFILE_UPDATED','StaffProfile','cmyb5wp4c003ftq94mzc8oank','null','{\"department\": \"Bangla Version\", \"designation\": \"Class Teacher\", \"joiningDate\": \"2022-03-01T00:00:00.000Z\", \"employeeCode\": \"AIS-TCH-001\"}','::1','2027-01-01 13:36:30.816'),('cmyd1dr1j000ntqw4ndsw7c31','cmyb5l4vk003dtqvku7qtijpv','PROFILE_PHOTO_UPDATED','User','cmyb5l4vk003dtqvku7qtijpv','null','{\"photoUrl\": \"/uploads/avatars/166a5655-2259-40ec-b72c-0f0eed0d67ba.webp\"}','::1','2027-01-01 13:36:31.016'),('cmyd1dr2t000ptqw422hno50i','cmyb5l4vk003dtqvku7qtijpv','STUDENT_PHOTO_UPDATED','Student','cmyb5l4w5003jtqvkqtanw6rv','null','{\"photoUrl\": \"/uploads/students/40742f3e-e134-4ac1-8b8f-aaa521c42a70.webp\", \"updatedBy\": \"LINKED_PARENT\"}','::1','2027-01-01 13:36:31.061'),('cmyd1dr53000rtqw4q6ce7p9q','cmyb5l4vk003dtqvku7qtijpv','PICKUP_PHOTO_UPDATED','AuthorizedPickup','cmyb9t9yh0057tq6w4wmgd9z1','null','{\"photoUrl\": \"/uploads/pickups/11ee2c0a-24fb-4023-b808-c7cd74ac57fd.webp\"}','::1','2027-01-01 13:36:31.143'),('cmyd1dyft000xtqw4sf7lp0xw','cmyb5l4v00038tqvkqgdhrexl','PROFILE_UPDATED','User','cmyb5l4v00038tqvkqgdhrexl','null','{\"fields\": [\"gender\", \"bloodGroup\", \"emergencyPhone\", \"presentAddress\", \"qualification\"]}','::1','2027-01-01 13:36:40.602'),('cmyd1dyh1000ztqw48p3132wb','cmyb5l4v00038tqvkqgdhrexl','PROFILE_PHOTO_UPDATED','User','cmyb5l4v00038tqvkqgdhrexl','null','{\"photoUrl\": \"/uploads/avatars/2410cda9-6107-42d8-8717-8b783d7200df.webp\"}','::1','2027-01-01 13:36:40.645'),('cmyd1dym60013tqw44ve6op8l','cmyb5l4v00038tqvkqgdhrexl','STAFF_PROFILE_UPDATED','StaffProfile','cmybcp5kg005rtqlcji76d3dv','null','{\"department\": \"Administration\", \"designation\": \"Principal\", \"joiningDate\": \"2020-01-01T00:00:00.000Z\", \"employeeCode\": \"AIS-EMP-001\"}','::1','2027-01-01 13:36:40.830'),('cmyd1dyn10017tqw40vzf9vej','cmyb5l4v00038tqvkqgdhrexl','STAFF_SIGNATURE_UPDATED','StaffProfile','cmybcp5kg005rtqlcji76d3dv','null','{\"signatureUrl\": \"/uploads/signatures/ca481cfc-52c1-4520-9c1e-4bf14f873572.webp\"}','::1','2027-01-01 13:36:40.861'),('cmyd1dynp001btqw49kwyp6hb','cmyb5l4v00038tqvkqgdhrexl','STAFF_PROFILE_UPDATED','StaffProfile','cmyb5wp4c003ftq94mzc8oank','null','{\"department\": \"Bangla Version\", \"designation\": \"Class Teacher\", \"joiningDate\": \"2022-03-01T00:00:00.000Z\", \"employeeCode\": \"AIS-TCH-001\"}','::1','2027-01-01 13:36:40.886'),('cmyd1dysz001ftqw423qq8irs','cmyb5l4vk003dtqvku7qtijpv','PROFILE_PHOTO_UPDATED','User','cmyb5l4vk003dtqvku7qtijpv','null','{\"photoUrl\": \"/uploads/avatars/8494e9a2-e3e6-4674-a994-6e68b0e49761.webp\"}','::1','2027-01-01 13:36:41.076'),('cmyd1dyul001htqw490zpws9w','cmyb5l4vk003dtqvku7qtijpv','STUDENT_PHOTO_UPDATED','Student','cmyb5l4w5003jtqvkqtanw6rv','null','{\"photoUrl\": \"/uploads/students/18e22aa1-27b2-4fcc-b478-681f839d2371.webp\", \"updatedBy\": \"LINKED_PARENT\"}','::1','2027-01-01 13:36:41.133'),('cmyd1dyxe001jtqw4poagm5t0','cmyb5l4vk003dtqvku7qtijpv','PICKUP_PHOTO_UPDATED','AuthorizedPickup','cmyb9t9yh0057tq6w4wmgd9z1','null','{\"photoUrl\": \"/uploads/pickups/c260e8dd-b041-4f78-80a8-dcd403da25c3.webp\"}','::1','2027-01-01 13:36:41.235'),('cmyd1lgf8000btq103hnw2k30','cmyb5l4v00038tqvkqgdhrexl','PROFILE_PHOTO_UPDATED','User','cmyb5l4v00038tqvkqgdhrexl','null','{\"photoUrl\": \"/uploads/avatars/c998a1c6-07b6-498b-9e86-2dd6a6ad00de.webp\"}','::1','2027-01-01 13:42:30.500'),('cmyd1lgga000dtq10etvn2qkg','cmyb5l4v00038tqvkqgdhrexl','PROFILE_PHOTO_UPDATED','User','cmyb5l4v00038tqvkqgdhrexl','null','{\"photoUrl\": \"/uploads/avatars/bda41153-cea9-46aa-adc5-5ec9df0ca8b6.webp\"}','::1','2027-01-01 13:42:30.539'),('cmyd1lghl000ftq10w2vtc46d','cmyb5l4v00038tqvkqgdhrexl','PROFILE_PHOTO_UPDATED','User','cmyb5l4v00038tqvkqgdhrexl','null','{\"photoUrl\": \"/uploads/avatars/3fc35416-6d6f-42e2-8cd4-58ac21495945.webp\"}','::1','2027-01-01 13:42:30.586'),('cmyd1lgjt000jtq107hj6ms3o','cmybcp5kg005rtqlcji76d3dv','STAFF_SIGNATURE_UPDATED','StaffProfile','cmybcp5kg005rtqlcji76d3dv','null','{\"signatureUrl\": \"/uploads/signatures/a1b33f01-e63f-4ed2-82e8-14eeaeb06185.webp\"}','::1','2027-01-01 13:42:30.665'),('cmyd1lgm1000ltq10ywu7mg8n','cmyb5l4vk003dtqvku7qtijpv','STUDENT_PHOTO_UPDATED','Student','cmyb5l4w5003jtqvkqtanw6rv','null','{\"photoUrl\": \"/uploads/students/e563b5ce-2f72-46b4-966b-41411dcbb973.webp\", \"updatedBy\": \"LINKED_PARENT\"}','::1','2027-01-01 13:42:30.745'),('cmyd1lgo4000ntq10vzfls0iq','cmyb5l4vk003dtqvku7qtijpv','PICKUP_PHOTO_UPDATED','AuthorizedPickup','cmyb9t9yh0057tq6w4wmgd9z1','null','{\"photoUrl\": \"/uploads/pickups/f66ffa19-1f9b-4e9a-91bd-b012ef0dd970.webp\"}','::1','2027-01-01 13:42:30.820');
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
INSERT INTO `authorized_pickups` VALUES ('cmyb9t9yh0057tq6w4wmgd9z1','cmyb5l4w5003jtqvkqtanw6rv','Md. Karim Rahman','Father','01711000001',NULL,NULL,'AIS-PICKUP-DEMO-001',1,'2026-12-31 07:56:59.946'),('cmybf9hfq0097tqg0kmna38lz','cmybf9hf20091tqg08r2k63v3','Mrs. Nargis Sultana','Mother','01711000002',NULL,NULL,'AIS-PK-EV002',1,'2026-12-31 10:29:34.214'),('cmybf9hgk009ftqg0kge9j2a2','cmybf9hfw0099tqg0nb962h2y','Mr. Tareq Mahmud','Father','01711000003',NULL,NULL,'AIS-PK-EV003',1,'2026-12-31 10:29:34.245'),('cmybf9hhd009ntqg0m9sbv3y4','cmybf9hgq009htqg01j288fym','Md. Ashraf Ali','Father','01711000004',NULL,NULL,'AIS-PK-BV101',1,'2026-12-31 10:29:34.273'),('cmybf9hi1009vtqg0jjy4xao2','cmybf9hhi009ptqg0mp8e3zht','Mrs. Fatema Begum','Mother','01711000005',NULL,NULL,'AIS-PK-BV102',1,'2026-12-31 10:29:34.297'),('cmybf9hio00a3tqg0ek9rhjvv','cmybf9hi5009xtqg0zy6h9e1d','Mr. Mizanur Rahman','Father','01711000006',NULL,NULL,'AIS-PK-BV103',1,'2026-12-31 10:29:34.320'),('cmybf9hje00abtqg0lx7ir86e','cmybf9hiu00a5tqg0ndqa3m8r','Mrs. Nargis Sultana','Mother','01711000002',NULL,NULL,'AIS-PK-EV201',1,'2026-12-31 10:29:34.346'),('cmybf9hk300ajtqg0ktfz0fv3','cmybf9hji00adtqg045mhifhb','Mr. Zahidul Islam','Father','01711000007',NULL,NULL,'AIS-PK-EV202',1,'2026-12-31 10:29:34.371'),('cmybf9hkp00artqg0wvgjwq15','cmybf9hk800altqg0g30fx67r','Mr. Tareq Mahmud','Father','01711000003',NULL,NULL,'AIS-PK-EV203',1,'2026-12-31 10:29:34.393'),('cmybf9hla00aztqg0gocc3f3f','cmybf9hkt00attqg0sqv19mb0','Md. Ashraf Ali','Father','01711000004',NULL,NULL,'AIS-PK-BV111',1,'2026-12-31 10:29:34.414'),('cmybf9hlv00b7tqg0l0tlrvz8','cmybf9hle00b1tqg0gick1lw5','Mrs. Fatema Begum','Mother','01711000005',NULL,NULL,'AIS-PK-BV112',1,'2026-12-31 10:29:34.435'),('cmybf9hmh00bftqg0nffmvq5u','cmybf9hm000b9tqg0zscjt41q','Mr. Mizanur Rahman','Father','01711000006',NULL,NULL,'AIS-PK-BV113',1,'2026-12-31 10:29:34.457'),('cmybf9hn300bntqg0eynikhyh','cmybf9hml00bhtqg0zkwk3d2q','Mr. Zahidul Islam','Father','01711000007',NULL,NULL,'AIS-PK-BV302',1,'2026-12-31 10:29:34.480'),('cmybf9hns00bvtqg0yg1ntqwu','cmybf9hn800bptqg04kleyb8w','Md. Ashraf Ali','Father','01711000004',NULL,NULL,'AIS-PK-BV303',1,'2026-12-31 10:29:34.504'),('cmybf9hof00c3tqg04zyei1xe','cmybf9hnx00bxtqg0bvi1oqi6','Mrs. Nargis Sultana','Mother','01711000002',NULL,NULL,'AIS-PK-EV501',1,'2026-12-31 10:29:34.527'),('cmybf9hp300cbtqg01hjxs350','cmybf9hok00c5tqg0kmz00a9y','Mr. Tareq Mahmud','Father','01711000003',NULL,NULL,'AIS-PK-EV502',1,'2026-12-31 10:29:34.551'),('cmybf9hpo00cjtqg0ubuomi2s','cmybf9hp700cdtqg0hzbpo7mm','Mr. Mizanur Rahman','Father','01711000006',NULL,NULL,'AIS-PK-EV503',1,'2026-12-31 10:29:34.573'),('cmycvyw9j000utqhs3i841iox','cmycrrol30009tqnol5xw87hb','QA Pickup One','Uncle','01988776655',NULL,NULL,'AIS-PK-9C38BEF7',0,'2027-01-01 11:04:59.863');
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
  KEY `cashbook_entries_recordedById_fkey` (`recordedById`),
  KEY `cashbook_entries_campusId_type_entryDate_idx` (`campusId`,`type`,`entryDate`),
  CONSTRAINT `cashbook_entries_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `cashbook_entries_recordedById_fkey` FOREIGN KEY (`recordedById`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cashbook_entries`
--

LOCK TABLES `cashbook_entries` WRITE;
/*!40000 ALTER TABLE `cashbook_entries` DISABLE KEYS */;
INSERT INTO `cashbook_entries` VALUES ('cmyb8jsmo005atqqo249w5i5n','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Ayaan Rahman (AIS-RCP-2027-0001)',3200.00,'BKASH','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 07:21:37.968'),('cmyb8jsmo005btqqoph02ck9i','cmyb5l33x0000tqvkaj0eke7z','EXPENSE','Utilities','Classroom Electricity & Internet Bill',4500.00,'BANK','2026-12-28',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 07:21:37.968'),('cmybf9ibh00lrtqg0zp5tu6jx','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Rafid Mahmud (AIS-RCP-2027-0004)',3200.00,'ROCKET','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.357'),('cmybf9iby00lxtqg0fv5bir64','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Nusrat Jahan Mim (AIS-RCP-2027-0005)',2000.00,'BKASH','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.375'),('cmybf9icf00m3tqg03tzoiug2','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Fahim Ahmed (AIS-RCP-2027-0006)',1000.00,'NAGAD','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.391'),('cmybf9icu00m9tqg0i11y641w','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Samiha Chowdhury (AIS-RCP-2027-0007)',2000.00,'CASH','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.406'),('cmybf9id700mftqg03afsonbn','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Rayyan Siddiqui (AIS-RCP-2027-0008)',3500.00,'BANK','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.420'),('cmybf9idq00mntqg09x2pfvkk','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Arian Karim (AIS-RCP-2027-0010)',3500.00,'BKASH','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.439'),('cmybf9ie500mttqg0cq663mk3','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Tahmid Hasan (AIS-RCP-2027-0011)',2100.00,'NAGAD','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.453'),('cmybf9iej00mztqg0emjvl3y6','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Maliha Noor (AIS-RCP-2027-0012)',1050.00,'CASH','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.468'),('cmybf9iew00n5tqg0wtjks50d','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Sadman Sakib (AIS-RCP-2027-0013)',2100.00,'BANK','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.481'),('cmybf9ifb00nbtqg0tlevx9yr','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Nafis Iqbal (AIS-RCP-2027-0014)',2200.00,'ROCKET','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.496'),('cmybf9ifv00njtqg0xjv8eaj6','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Zarif Hossain (AIS-RCP-2027-0016)',4200.00,'NAGAD','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.516'),('cmybf9iga00nptqg02nikck0g','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Sumaiya Akter Ritu (AIS-RCP-2027-0017)',4200.00,'CASH','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.530'),('cmybf9igr00nvtqg09xt9u6zq','cmyb5l33x0000tqvkaj0eke7z','INCOME','Student Fees','Tuition Fee — Mahin Islam (AIS-RCP-2027-0018)',2100.00,'BANK','2026-12-30',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.547'),('cmybf9igw00nxtqg0ibrhrjf2','cmyb5l33x0000tqvkaj0eke7z','INCOME','Admission Fees','New Admission & Session Fees (December Batch)',45000.00,'BANK','2026-12-20',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.553'),('cmybf9ih100nztqg0cgshx1a9','cmyb5l33x0000tqvkaj0eke7z','EXPENSE','Campus Rent','Uttara Campus Monthly Rent — December 2026',22000.00,'BANK','2026-12-05',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.557'),('cmybf9ih500o1tqg0le8lg4a5','cmyb5l33x0000tqvkaj0eke7z','EXPENSE','Transport Fuel','School Van Fuel & Driver Maintenance',6500.00,'CASH','2026-12-24',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.562'),('cmybf9iha00o3tqg0ub1d4ej3','cmyb5l33x0000tqvkaj0eke7z','EXPENSE','Stationery & Printing','Exam Question Paper & Chalk/Marker Purchase',3800.00,'CASH','2026-12-26',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.566');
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
  KEY `class_routine_slots_dayOfWeek_roomNumber_idx` (`dayOfWeek`,`roomNumber`),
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
INSERT INTO `class_routine_slots` VALUES ('cmybbrnj5005ytqzg7oj5jr8y','cmyb5l37b000itqvktxpg1f3j','cmyb8jsl8004wtqqobncjwxby','cmyb5wp4c003ftq94mzc8oank','SUN','08:00','08:40','204','2026-12-31 08:51:43.457'),('cmybbrnj5005ztqzgeqgrynrz','cmyb5l37b000itqvktxpg1f3j','cmyb8jslf004xtqqoik7deixi','cmyb5wp4c003ftq94mzc8oank','SUN','08:45','09:25','204','2026-12-31 08:51:43.457'),('cmybbrnj50060tqzgw7s5puab','cmyb5l37b000itqvktxpg1f3j','cmyb8jslj004ytqqorzl7cbuq','cmyb5wp4c003ftq94mzc8oank','MON','08:00','08:40','204','2026-12-31 08:51:43.457'),('cmybbrnj50061tqzg13oqu4r6','cmyb5l37b000itqvktxpg1f3j','cmyb8jslo004ztqqoy8zk02m7','cmyb5wp4c003ftq94mzc8oank','TUE','08:00','08:40','204','2026-12-31 08:51:43.457'),('cmybbrnj50062tqzg9ab6l64h','cmyb5l37b000itqvktxpg1f3j','cmyb8jslx0051tqqonrbt43qv','cmyb5wp4c003ftq94mzc8oank','WED','09:30','10:10','204','2026-12-31 08:51:43.457'),('cmybf9hpu00cktqg0vopa0j1v','cmyb5l36v000gtqvk8j0hbcnq','cmyb8jsl8004wtqqobncjwxby','cmybf9h7d006dtqg0s64t35cw','SUN','08:00','08:40','101','2026-12-31 10:29:34.578'),('cmybf9hpu00cltqg0bmo6ui1u','cmyb5l36v000gtqvk8j0hbcnq','cmyb8jslf004xtqqoik7deixi','cmybf9h7d006dtqg0s64t35cw','SUN','08:45','09:25','101','2026-12-31 10:29:34.578'),('cmybf9hpu00cmtqg0n01h7iz3','cmyb5l36v000gtqvk8j0hbcnq','cmyb8jslj004ytqqorzl7cbuq','cmybf9h7d006dtqg0s64t35cw','MON','08:00','08:40','101','2026-12-31 10:29:34.578'),('cmybf9hpu00cntqg0ks0pd8gt','cmyb5l36v000gtqvk8j0hbcnq','cmyb8jslx0051tqqonrbt43qv','cmybf9h7d006dtqg0s64t35cw','MON','08:45','09:25','101','2026-12-31 10:29:34.578'),('cmybf9hpu00cotqg0s2xzsj7g','cmyb5l36v000gtqvk8j0hbcnq','cmyb8jsls0050tqqo5tdwu87v','cmybf9h7d006dtqg0s64t35cw','TUE','08:45','09:25','101','2026-12-31 10:29:34.578'),('cmybf9hpu00cptqg0nwqa8yem','cmyb5l36v000gtqvk8j0hbcnq','cmyb8jsl8004wtqqobncjwxby','cmybf9h7d006dtqg0s64t35cw','WED','08:45','09:25','101','2026-12-31 10:29:34.578'),('cmybf9hpu00cqtqg0v0wylfkm','cmyb5l36v000gtqvk8j0hbcnq','cmyb8jslf004xtqqoik7deixi','cmybf9h7d006dtqg0s64t35cw','THU','08:00','08:40','101','2026-12-31 10:29:34.578'),('cmybf9hpz00crtqg0nkdnp9v6','cmybf9gyf0065tqg0cxh2evzy','cmyb8jsl8004wtqqobncjwxby','cmybf9h83006ltqg0au9msamt','SUN','08:00','08:40','102','2026-12-31 10:29:34.583'),('cmybf9hpz00cstqg0gfmfs64q','cmybf9gyf0065tqg0cxh2evzy','cmyb8jslf004xtqqoik7deixi','cmybf9h83006ltqg0au9msamt','SUN','08:45','09:25','102','2026-12-31 10:29:34.583'),('cmybf9hpz00cttqg0jx9tgl6n','cmybf9gyf0065tqg0cxh2evzy','cmyb8jslj004ytqqorzl7cbuq','cmybf9h83006ltqg0au9msamt','MON','08:00','08:40','102','2026-12-31 10:29:34.583'),('cmybf9hpz00cutqg0784e3fcy','cmybf9gyf0065tqg0cxh2evzy','cmyb8jslx0051tqqonrbt43qv','cmybf9h83006ltqg0au9msamt','MON','08:45','09:25','102','2026-12-31 10:29:34.583'),('cmybf9hpz00cvtqg0ok630xtt','cmybf9gyf0065tqg0cxh2evzy','cmyb8jsls0050tqqo5tdwu87v','cmybf9h83006ltqg0au9msamt','TUE','08:45','09:25','102','2026-12-31 10:29:34.583'),('cmybf9hpz00cwtqg062ttf0er','cmybf9gyf0065tqg0cxh2evzy','cmyb8jsl8004wtqqobncjwxby','cmybf9h83006ltqg0au9msamt','WED','08:45','09:25','102','2026-12-31 10:29:34.583'),('cmybf9hpz00cxtqg09gqb9j32','cmybf9gyf0065tqg0cxh2evzy','cmyb8jslf004xtqqoik7deixi','cmybf9h83006ltqg0au9msamt','THU','08:00','08:40','102','2026-12-31 10:29:34.583'),('cmybf9hq400cytqg03ggbw1li','cmybf9gym0067tqg0y60rg95w','cmyb8jsl8004wtqqobncjwxby','cmybf9h8n006ttqg0uyuj4z4s','SUN','08:00','08:40','103','2026-12-31 10:29:34.589'),('cmybf9hq400cztqg0d9b724t9','cmybf9gym0067tqg0y60rg95w','cmyb8jslf004xtqqoik7deixi','cmybf9h8n006ttqg0uyuj4z4s','SUN','08:45','09:25','103','2026-12-31 10:29:34.589'),('cmybf9hq400d0tqg0py4ql8c4','cmybf9gym0067tqg0y60rg95w','cmyb8jslj004ytqqorzl7cbuq','cmybf9h8n006ttqg0uyuj4z4s','MON','08:00','08:40','103','2026-12-31 10:29:34.589'),('cmybf9hq400d1tqg086z1c5v7','cmybf9gym0067tqg0y60rg95w','cmyb8jslx0051tqqonrbt43qv','cmybf9h8n006ttqg0uyuj4z4s','MON','08:45','09:25','103','2026-12-31 10:29:34.589'),('cmybf9hq400d2tqg0qgo20d05','cmybf9gym0067tqg0y60rg95w','cmyb8jsls0050tqqo5tdwu87v','cmybf9h8n006ttqg0uyuj4z4s','TUE','08:45','09:25','103','2026-12-31 10:29:34.589'),('cmybf9hq500d3tqg0zcr200sr','cmybf9gym0067tqg0y60rg95w','cmyb8jsl8004wtqqobncjwxby','cmybf9h8n006ttqg0uyuj4z4s','WED','08:45','09:25','103','2026-12-31 10:29:34.589'),('cmybf9hq500d4tqg0jv8ogoyc','cmybf9gym0067tqg0y60rg95w','cmyb8jslf004xtqqoik7deixi','cmybf9h8n006ttqg0uyuj4z4s','THU','08:00','08:40','103','2026-12-31 10:29:34.589'),('cmybf9hqa00d5tqg0mvy1s8pk','cmybf9gyr0069tqg0x11cvfi9','cmyb8jsl8004wtqqobncjwxby','cmybf9h980071tqg00t0ii1pc','SUN','08:00','08:40','201','2026-12-31 10:29:34.594'),('cmybf9hqa00d6tqg0wxa5ch01','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslf004xtqqoik7deixi','cmybf9h980071tqg00t0ii1pc','SUN','08:45','09:25','201','2026-12-31 10:29:34.594'),('cmybf9hqa00d7tqg02pccefj4','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslj004ytqqorzl7cbuq','cmybf9h980071tqg00t0ii1pc','MON','08:00','08:40','201','2026-12-31 10:29:34.594'),('cmybf9hqa00d8tqg0ppm6awxi','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslx0051tqqonrbt43qv','cmybf9h980071tqg00t0ii1pc','MON','08:45','09:25','201','2026-12-31 10:29:34.594'),('cmybf9hqa00d9tqg0x9sc93bj','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslo004ztqqoy8zk02m7','cmybf9h980071tqg00t0ii1pc','TUE','08:00','08:40','201','2026-12-31 10:29:34.594'),('cmybf9hqa00datqg0ydcn9tcm','cmybf9gyr0069tqg0x11cvfi9','cmyb8jsls0050tqqo5tdwu87v','cmybf9h980071tqg00t0ii1pc','TUE','08:45','09:25','201','2026-12-31 10:29:34.594'),('cmybf9hqa00dbtqg0qcfltwi7','cmybf9gyr0069tqg0x11cvfi9','cmybf9gy00062tqg0dw5q6xgo','cmybf9h980071tqg00t0ii1pc','WED','08:00','08:40','201','2026-12-31 10:29:34.594'),('cmybf9hqa00dctqg0go6sw62e','cmybf9gyr0069tqg0x11cvfi9','cmyb8jsl8004wtqqobncjwxby','cmybf9h980071tqg00t0ii1pc','WED','08:45','09:25','201','2026-12-31 10:29:34.594'),('cmybf9hqa00ddtqg0hbuwbhxd','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslf004xtqqoik7deixi','cmybf9h980071tqg00t0ii1pc','THU','08:00','08:40','201','2026-12-31 10:29:34.594'),('cmybf9hqa00detqg08x8cerf2','cmybf9gyr0069tqg0x11cvfi9','cmybf9gy60063tqg0hh9saf6o','cmybf9h980071tqg00t0ii1pc','THU','08:45','09:25','201','2026-12-31 10:29:34.594'),('cmybf9hqf00dftqg03br0jbs9','cmybf9gyy006btqg09mfmfuy5','cmyb8jsl8004wtqqobncjwxby','cmybf9h9t0079tqg0ugf773c3','SUN','08:00','08:40','302','2026-12-31 10:29:34.599'),('cmybf9hqf00dgtqg0ua5dekru','cmybf9gyy006btqg09mfmfuy5','cmyb8jslf004xtqqoik7deixi','cmybf9h9t0079tqg0ugf773c3','SUN','08:45','09:25','302','2026-12-31 10:29:34.599'),('cmybf9hqf00dhtqg0h0ifsrs5','cmybf9gyy006btqg09mfmfuy5','cmyb8jslj004ytqqorzl7cbuq','cmybf9h9t0079tqg0ugf773c3','MON','08:00','08:40','302','2026-12-31 10:29:34.599'),('cmybf9hqf00ditqg02ge3gaa1','cmybf9gyy006btqg09mfmfuy5','cmyb8jslx0051tqqonrbt43qv','cmybf9h9t0079tqg0ugf773c3','MON','08:45','09:25','302','2026-12-31 10:29:34.599'),('cmybf9hqf00djtqg08kfbznes','cmybf9gyy006btqg09mfmfuy5','cmyb8jslo004ztqqoy8zk02m7','cmybf9h9t0079tqg0ugf773c3','TUE','08:00','08:40','302','2026-12-31 10:29:34.599'),('cmybf9hqf00dktqg0jtrbo2v4','cmybf9gyy006btqg09mfmfuy5','cmyb8jsls0050tqqo5tdwu87v','cmybf9h9t0079tqg0ugf773c3','TUE','08:45','09:25','302','2026-12-31 10:29:34.599'),('cmybf9hqf00dltqg091dq9kgr','cmybf9gyy006btqg09mfmfuy5','cmybf9gy00062tqg0dw5q6xgo','cmybf9h9t0079tqg0ugf773c3','WED','08:00','08:40','302','2026-12-31 10:29:34.599'),('cmybf9hqf00dmtqg0dl281dfr','cmybf9gyy006btqg09mfmfuy5','cmyb8jsl8004wtqqobncjwxby','cmybf9h9t0079tqg0ugf773c3','WED','08:45','09:25','302','2026-12-31 10:29:34.599'),('cmybf9hqf00dntqg01am845ce','cmybf9gyy006btqg09mfmfuy5','cmyb8jslf004xtqqoik7deixi','cmybf9h9t0079tqg0ugf773c3','THU','08:00','08:40','302','2026-12-31 10:29:34.599'),('cmybf9hqf00dotqg0wrvlp5fa','cmybf9gyy006btqg09mfmfuy5','cmybf9gy60063tqg0hh9saf6o','cmybf9h9t0079tqg0ugf773c3','THU','08:45','09:25','302','2026-12-31 10:29:34.599');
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
INSERT INTO `exam_marks` VALUES ('cmyb8jsmy005etqqobd8drhxc','cmyb8jsmu005dtqqocat6en3b','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','cmyb8jsl8004wtqqobncjwxby',68.00,10.00,10.00,88.00,100.00,'A+',5.00,NULL,'2026-12-31 07:21:37.978','2026-12-31 07:21:37.978'),('cmyb8jsmy005ftqqo3syll8nc','cmyb8jsmu005dtqqocat6en3b','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','cmyb8jslf004xtqqoik7deixi',62.00,9.00,11.00,82.00,100.00,'A+',5.00,NULL,'2026-12-31 07:21:37.978','2026-12-31 07:21:37.978'),('cmyb8jsmy005gtqqoynh65dgi','cmyb8jsmu005dtqqocat6en3b','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','cmyb8jslj004ytqqorzl7cbuq',70.00,8.00,12.00,90.00,100.00,'A+',5.00,NULL,'2026-12-31 07:21:37.978','2026-12-31 07:21:37.978'),('cmybf9i4c00ixtqg0iih537ob','cmyb8jsmu005dtqqocat6en3b','cmybf9hkt00attqg0sqv19mb0','cmybf9gyr0069tqg0x11cvfi9','cmyb8jsl8004wtqqobncjwxby',64.00,9.00,12.00,85.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.100','2026-12-31 10:29:35.100'),('cmybf9i4j00iztqg0mn6mx8aj','cmyb8jsmu005dtqqocat6en3b','cmybf9hkt00attqg0sqv19mb0','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslf004xtqqoik7deixi',60.00,8.00,11.00,79.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.107','2026-12-31 10:29:35.107'),('cmybf9i4o00j1tqg0pajwxxqf','cmyb8jsmu005dtqqocat6en3b','cmybf9hkt00attqg0sqv19mb0','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslj004ytqqorzl7cbuq',66.00,9.00,13.00,88.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.112','2026-12-31 10:29:35.112'),('cmybf9i4t00j3tqg016tevywv','cmyb8jsmu005dtqqocat6en3b','cmybf9hkt00attqg0sqv19mb0','cmybf9gyr0069tqg0x11cvfi9','cmyb8jsls0050tqqo5tdwu87v',65.00,9.00,12.00,86.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.117','2026-12-31 10:29:35.117'),('cmybf9i4x00j5tqg0aeoj8b7v','cmyb8jsmu005dtqqocat6en3b','cmybf9hkt00attqg0sqv19mb0','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslx0051tqqonrbt43qv',62.00,10.00,12.00,84.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.122','2026-12-31 10:29:35.122'),('cmybf9i5200j7tqg01539imkw','cmyb8jsmu005dtqqocat6en3b','cmybf9hle00b1tqg0gick1lw5','cmybf9gyr0069tqg0x11cvfi9','cmyb8jsl8004wtqqobncjwxby',69.00,9.00,13.00,91.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.126','2026-12-31 10:29:35.126'),('cmybf9i5600j9tqg0loy5iros','cmyb8jsmu005dtqqocat6en3b','cmybf9hle00b1tqg0gick1lw5','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslf004xtqqoik7deixi',67.00,9.00,12.00,88.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.131','2026-12-31 10:29:35.131'),('cmybf9i5b00jbtqg0n7se6695','cmyb8jsmu005dtqqocat6en3b','cmybf9hle00b1tqg0gick1lw5','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslj004ytqqorzl7cbuq',68.00,10.00,13.00,91.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.135','2026-12-31 10:29:35.135'),('cmybf9i5g00jdtqg0quqgbfpa','cmyb8jsmu005dtqqocat6en3b','cmybf9hle00b1tqg0gick1lw5','cmybf9gyr0069tqg0x11cvfi9','cmyb8jsls0050tqqo5tdwu87v',66.00,10.00,12.00,88.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.140','2026-12-31 10:29:35.140'),('cmybf9i5l00jftqg0vne0654s','cmyb8jsmu005dtqqocat6en3b','cmybf9hle00b1tqg0gick1lw5','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslx0051tqqonrbt43qv',65.00,10.00,13.00,88.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.146','2026-12-31 10:29:35.146'),('cmybf9i5s00jhtqg0228bqyh8','cmyb8jsmu005dtqqocat6en3b','cmybf9hm000b9tqg0zscjt41q','cmybf9gyr0069tqg0x11cvfi9','cmyb8jsl8004wtqqobncjwxby',52.00,7.00,9.00,68.00,100.00,'A-',3.50,NULL,'2026-12-31 10:29:35.152','2026-12-31 10:29:35.152'),('cmybf9i5x00jjtqg0i6we3j51','cmyb8jsmu005dtqqocat6en3b','cmybf9hm000b9tqg0zscjt41q','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslf004xtqqoik7deixi',48.00,7.00,8.00,63.00,100.00,'A-',3.50,NULL,'2026-12-31 10:29:35.158','2026-12-31 10:29:35.158'),('cmybf9i6200jltqg0qvh820ob','cmyb8jsmu005dtqqocat6en3b','cmybf9hm000b9tqg0zscjt41q','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslj004ytqqorzl7cbuq',56.00,8.00,9.00,73.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.162','2026-12-31 10:29:35.162'),('cmybf9i6600jntqg0v03f71e6','cmyb8jsmu005dtqqocat6en3b','cmybf9hm000b9tqg0zscjt41q','cmybf9gyr0069tqg0x11cvfi9','cmyb8jsls0050tqqo5tdwu87v',58.00,8.00,9.00,75.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.167','2026-12-31 10:29:35.167'),('cmybf9i6b00jptqg0i4qcdf1y','cmyb8jsmu005dtqqocat6en3b','cmybf9hm000b9tqg0zscjt41q','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslx0051tqqonrbt43qv',60.00,8.00,10.00,78.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.171','2026-12-31 10:29:35.171'),('cmybf9i6f00jrtqg06xptainj','cmyb8jsmu005dtqqocat6en3b','cmybf9hml00bhtqg0zkwk3d2q','cmyb5l37b000itqvktxpg1f3j','cmyb8jsl8004wtqqobncjwxby',59.00,8.00,10.00,77.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.176','2026-12-31 10:29:35.176'),('cmybf9i6k00jttqg0a3e563ip','cmyb8jsmu005dtqqocat6en3b','cmybf9hml00bhtqg0zkwk3d2q','cmyb5l37b000itqvktxpg1f3j','cmyb8jslf004xtqqoik7deixi',54.00,7.00,9.00,70.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.180','2026-12-31 10:29:35.180'),('cmybf9i6o00jvtqg0qsg2id68','cmyb8jsmu005dtqqocat6en3b','cmybf9hml00bhtqg0zkwk3d2q','cmyb5l37b000itqvktxpg1f3j','cmyb8jslj004ytqqorzl7cbuq',61.00,8.00,10.00,79.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.185','2026-12-31 10:29:35.185'),('cmybf9i6u00jxtqg01drhswnd','cmyb8jsmu005dtqqocat6en3b','cmybf9hml00bhtqg0zkwk3d2q','cmyb5l37b000itqvktxpg1f3j','cmyb8jslo004ztqqoy8zk02m7',57.00,8.00,9.00,74.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.190','2026-12-31 10:29:35.190'),('cmybf9i6y00jztqg0hu7qq0at','cmyb8jsmu005dtqqocat6en3b','cmybf9hml00bhtqg0zkwk3d2q','cmyb5l37b000itqvktxpg1f3j','cmybf9gy00062tqg0dw5q6xgo',62.00,8.00,10.00,80.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.195','2026-12-31 10:29:35.195'),('cmybf9i7300k1tqg0gvm7mc43','cmyb8jsmu005dtqqocat6en3b','cmybf9hn800bptqg04kleyb8w','cmyb5l37b000itqvktxpg1f3j','cmyb8jsl8004wtqqobncjwxby',42.00,6.00,8.00,56.00,100.00,'B',3.00,NULL,'2026-12-31 10:29:35.199','2026-12-31 10:29:35.199'),('cmybf9i7800k3tqg0wj6dix5z','cmyb8jsmu005dtqqocat6en3b','cmybf9hn800bptqg04kleyb8w','cmyb5l37b000itqvktxpg1f3j','cmyb8jslf004xtqqoik7deixi',18.00,4.00,6.00,28.00,100.00,'F',0.00,NULL,'2026-12-31 10:29:35.204','2026-12-31 10:29:35.204'),('cmybf9i7c00k5tqg05ag3ovne','cmyb8jsmu005dtqqocat6en3b','cmybf9hn800bptqg04kleyb8w','cmyb5l37b000itqvktxpg1f3j','cmyb8jslj004ytqqorzl7cbuq',45.00,7.00,7.00,59.00,100.00,'B',3.00,NULL,'2026-12-31 10:29:35.208','2026-12-31 10:29:35.208'),('cmybf9i7g00k7tqg0shkbwm9j','cmyb8jsmu005dtqqocat6en3b','cmybf9hn800bptqg04kleyb8w','cmyb5l37b000itqvktxpg1f3j','cmyb8jslo004ztqqoy8zk02m7',49.00,7.00,8.00,64.00,100.00,'A-',3.50,NULL,'2026-12-31 10:29:35.213','2026-12-31 10:29:35.213'),('cmybf9i7l00k9tqg0whv4a1jj','cmyb8jsmu005dtqqocat6en3b','cmybf9hn800bptqg04kleyb8w','cmyb5l37b000itqvktxpg1f3j','cmybf9gy00062tqg0dw5q6xgo',51.00,7.00,9.00,67.00,100.00,'A-',3.50,NULL,'2026-12-31 10:29:35.217','2026-12-31 10:29:35.217'),('cmybf9i7q00kbtqg0rav3l2wb','cmyb8jsmu005dtqqocat6en3b','cmybf9hnx00bxtqg0bvi1oqi6','cmybf9gyy006btqg09mfmfuy5','cmyb8jsl8004wtqqobncjwxby',66.00,9.00,12.00,87.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.222','2026-12-31 10:29:35.222'),('cmybf9i7v00kdtqg0gex3gj4k','cmyb8jsmu005dtqqocat6en3b','cmybf9hnx00bxtqg0bvi1oqi6','cmybf9gyy006btqg09mfmfuy5','cmyb8jslf004xtqqoik7deixi',68.00,9.00,13.00,90.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.227','2026-12-31 10:29:35.227'),('cmybf9i8000kftqg05j7x9s3t','cmyb8jsmu005dtqqocat6en3b','cmybf9hnx00bxtqg0bvi1oqi6','cmybf9gyy006btqg09mfmfuy5','cmyb8jslj004ytqqorzl7cbuq',70.00,9.00,13.00,92.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.232','2026-12-31 10:29:35.232'),('cmybf9i8500khtqg0q3vpf3sz','cmyb8jsmu005dtqqocat6en3b','cmybf9hnx00bxtqg0bvi1oqi6','cmybf9gyy006btqg09mfmfuy5','cmyb8jslo004ztqqoy8zk02m7',64.00,9.00,12.00,85.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.237','2026-12-31 10:29:35.237'),('cmybf9i8b00kjtqg0q8nxbcbg','cmyb8jsmu005dtqqocat6en3b','cmybf9hnx00bxtqg0bvi1oqi6','cmybf9gyy006btqg09mfmfuy5','cmybf9gy00062tqg0dw5q6xgo',63.00,9.00,12.00,84.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.243','2026-12-31 10:29:35.243'),('cmybf9i8f00kltqg0cggoqyf5','cmyb8jsmu005dtqqocat6en3b','cmybf9hok00c5tqg0kmz00a9y','cmybf9gyy006btqg09mfmfuy5','cmyb8jsl8004wtqqobncjwxby',61.00,8.00,10.00,79.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.247','2026-12-31 10:29:35.247'),('cmybf9i8k00kntqg0opnris5w','cmyb8jsmu005dtqqocat6en3b','cmybf9hok00c5tqg0kmz00a9y','cmybf9gyy006btqg09mfmfuy5','cmyb8jslf004xtqqoik7deixi',63.00,9.00,11.00,83.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.252','2026-12-31 10:29:35.252'),('cmybf9i8o00kptqg05wvqi1ss','cmyb8jsmu005dtqqocat6en3b','cmybf9hok00c5tqg0kmz00a9y','cmybf9gyy006btqg09mfmfuy5','cmyb8jslj004ytqqorzl7cbuq',58.00,8.00,10.00,76.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.257','2026-12-31 10:29:35.257'),('cmybf9i8s00krtqg0d84sk2uq','cmyb8jsmu005dtqqocat6en3b','cmybf9hok00c5tqg0kmz00a9y','cmybf9gyy006btqg09mfmfuy5','cmyb8jslo004ztqqoy8zk02m7',60.00,8.00,10.00,78.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.261','2026-12-31 10:29:35.261'),('cmybf9i8w00kttqg0004stzz7','cmyb8jsmu005dtqqocat6en3b','cmybf9hok00c5tqg0kmz00a9y','cmybf9gyy006btqg09mfmfuy5','cmybf9gy00062tqg0dw5q6xgo',64.00,9.00,11.00,84.00,100.00,'A+',5.00,NULL,'2026-12-31 10:29:35.265','2026-12-31 10:29:35.265'),('cmybf9i9100kvtqg02s38p7dx','cmyb8jsmu005dtqqocat6en3b','cmybf9hp700cdtqg0hzbpo7mm','cmybf9gyy006btqg09mfmfuy5','cmyb8jsl8004wtqqobncjwxby',55.00,7.00,9.00,71.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.269','2026-12-31 10:29:35.269'),('cmybf9i9600kxtqg03z965mia','cmyb8jsmu005dtqqocat6en3b','cmybf9hp700cdtqg0hzbpo7mm','cmybf9gyy006btqg09mfmfuy5','cmyb8jslf004xtqqoik7deixi',57.00,8.00,9.00,74.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.274','2026-12-31 10:29:35.274'),('cmybf9i9b00kztqg0oxzi2pec','cmyb8jsmu005dtqqocat6en3b','cmybf9hp700cdtqg0hzbpo7mm','cmybf9gyy006btqg09mfmfuy5','cmyb8jslj004ytqqorzl7cbuq',52.00,7.00,9.00,68.00,100.00,'A-',3.50,NULL,'2026-12-31 10:29:35.279','2026-12-31 10:29:35.279'),('cmybf9i9f00l1tqg08x8dbki9','cmyb8jsmu005dtqqocat6en3b','cmybf9hp700cdtqg0hzbpo7mm','cmybf9gyy006btqg09mfmfuy5','cmyb8jslo004ztqqoy8zk02m7',54.00,7.00,9.00,70.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.283','2026-12-31 10:29:35.283'),('cmybf9i9k00l3tqg0vieybwha','cmyb8jsmu005dtqqocat6en3b','cmybf9hp700cdtqg0hzbpo7mm','cmybf9gyy006btqg09mfmfuy5','cmybf9gy00062tqg0dw5q6xgo',56.00,8.00,9.00,73.00,100.00,'A',4.00,NULL,'2026-12-31 10:29:35.288','2026-12-31 10:29:35.288');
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
INSERT INTO `exams` VALUES ('cmyb8jsmu005dtqqocat6en3b','cmyb5l33x0000tqvkaj0eke7z','cmyb5l34d0002tqvktz3oscsz','1st Term Examination 2027','১ম সাময়িক পরীক্ষা ২০২৭','TERM_1','2027-04-05',NULL,1,'2026-12-31 07:21:37.974','2026-12-31 07:21:37.974'),('cmybf9i4800ivtqg06nxwqain','cmyb5l33x0000tqvkaj0eke7z','cmyb5l34d0002tqvktz3oscsz','Mid-Term Examination 2027 (Draft)','অর্ধবার্ষিক পরীক্ষা ২০২৭ (খসড়া)','MID_TERM',NULL,NULL,0,'2026-12-31 10:29:35.096','2027-01-01 11:17:16.562');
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
  KEY `fee_invoices_campusId_status_idx` (`campusId`,`status`),
  CONSTRAINT `fee_invoices_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fee_invoices_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fee_invoices`
--

LOCK TABLES `fee_invoices` WRITE;
/*!40000 ALTER TABLE `fee_invoices` DISABLE KEYS */;
INSERT INTO `fee_invoices` VALUES ('cmyb8jsm70055tqqoihl8d6m2','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4w5003jtqvkqtanw6rv','AIS-INV-202701-001','Tuition Fee — January 2027','2027-01',3200.00,0.00,3200.00,'PAID','2027-01-10',NULL,'2026-12-31 07:21:37.952','2026-12-31 07:21:37.952'),('cmyb8jsmi0059tqqog75k8txk','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4wv003ntqvkz42nykzn','AIS-INV-202701-002','Tuition Fee — January 2027','2027-01',2200.00,330.00,0.00,'UNPAID','2027-01-10','15% sibling discount applied','2026-12-31 07:21:37.962','2026-12-31 07:21:37.962'),('cmybf9ib100lltqg0bx80fih2','cmyb5l33x0000tqvkaj0eke7z','cmybf9hf20091tqg08r2k63v3','AIS-INV-202701-003','Tuition Fee — January 2027','2027-01',3200.00,0.00,0.00,'UNPAID','2027-01-10',NULL,'2026-12-31 10:29:35.341','2026-12-31 10:29:35.341'),('cmybf9ib700lntqg0hbgh20fp','cmyb5l33x0000tqvkaj0eke7z','cmybf9hfw0099tqg0nb962h2y','AIS-INV-202701-004','Tuition Fee — January 2027','2027-01',3200.00,0.00,3200.00,'PAID','2027-01-10',NULL,'2026-12-31 10:29:35.347','2026-12-31 10:29:35.347'),('cmybf9ibo00lttqg0hoamwdvq','cmyb5l33x0000tqvkaj0eke7z','cmybf9hgq009htqg01j288fym','AIS-INV-202701-005','Tuition Fee — January 2027','2027-01',2000.00,0.00,2000.00,'PAID','2027-01-10',NULL,'2026-12-31 10:29:35.364','2026-12-31 10:29:35.364'),('cmybf9ic500lztqg0te0qey04','cmyb5l33x0000tqvkaj0eke7z','cmybf9hhi009ptqg0mp8e3zht','AIS-INV-202701-006','Tuition Fee — January 2027','2027-01',2000.00,0.00,1000.00,'PARTIAL','2027-01-10',NULL,'2026-12-31 10:29:35.382','2026-12-31 10:29:35.382'),('cmybf9ick00m5tqg01es6jo6a','cmyb5l33x0000tqvkaj0eke7z','cmybf9hi5009xtqg0zy6h9e1d','AIS-INV-202701-007','Tuition Fee — January 2027','2027-01',2000.00,0.00,2000.00,'PAID','2027-01-10',NULL,'2026-12-31 10:29:35.396','2026-12-31 10:29:35.396'),('cmybf9id000mbtqg0fwli7si0','cmyb5l33x0000tqvkaj0eke7z','cmybf9hiu00a5tqg0ndqa3m8r','AIS-INV-202701-008','Tuition Fee — January 2027','2027-01',3500.00,0.00,3500.00,'PAID','2027-01-10',NULL,'2026-12-31 10:29:35.412','2026-12-31 10:29:35.412'),('cmybf9idc00mhtqg0ak277lrf','cmyb5l33x0000tqvkaj0eke7z','cmybf9hji00adtqg045mhifhb','AIS-INV-202701-009','Tuition Fee — January 2027','2027-01',3500.00,0.00,0.00,'UNPAID','2027-01-10',NULL,'2026-12-31 10:29:35.424','2026-12-31 10:29:35.424'),('cmybf9idh00mjtqg0h5nflqcu','cmyb5l33x0000tqvkaj0eke7z','cmybf9hk800altqg0g30fx67r','AIS-INV-202701-010','Tuition Fee — January 2027','2027-01',3500.00,0.00,3500.00,'PAID','2027-01-10',NULL,'2026-12-31 10:29:35.430','2026-12-31 10:29:35.430'),('cmybf9idw00mptqg0ohm9qkor','cmyb5l33x0000tqvkaj0eke7z','cmybf9hkt00attqg0sqv19mb0','AIS-INV-202701-011','Tuition Fee — January 2027','2027-01',2100.00,0.00,2100.00,'PAID','2027-01-10',NULL,'2026-12-31 10:29:35.444','2026-12-31 10:29:35.444'),('cmybf9ieb00mvtqg0es9x8qdo','cmyb5l33x0000tqvkaj0eke7z','cmybf9hle00b1tqg0gick1lw5','AIS-INV-202701-012','Tuition Fee — January 2027','2027-01',2100.00,0.00,1050.00,'PARTIAL','2027-01-10',NULL,'2026-12-31 10:29:35.459','2026-12-31 10:29:35.459'),('cmybf9ieo00n1tqg0anmjwqj8','cmyb5l33x0000tqvkaj0eke7z','cmybf9hm000b9tqg0zscjt41q','AIS-INV-202701-013','Tuition Fee — January 2027','2027-01',2100.00,0.00,2100.00,'PAID','2027-01-10',NULL,'2026-12-31 10:29:35.473','2026-12-31 10:29:35.473'),('cmybf9if200n7tqg0ouk7vy0g','cmyb5l33x0000tqvkaj0eke7z','cmybf9hml00bhtqg0zkwk3d2q','AIS-INV-202701-014','Tuition Fee — January 2027','2027-01',2200.00,0.00,2200.00,'PAID','2027-01-10',NULL,'2026-12-31 10:29:35.486','2026-12-31 10:29:35.486'),('cmybf9ifh00ndtqg02avtu6q8','cmyb5l33x0000tqvkaj0eke7z','cmybf9hn800bptqg04kleyb8w','AIS-INV-202701-015','Tuition Fee — January 2027','2027-01',2200.00,0.00,0.00,'UNPAID','2027-01-10',NULL,'2026-12-31 10:29:35.501','2026-12-31 10:29:35.501'),('cmybf9ifn00nftqg00uor8r7b','cmyb5l33x0000tqvkaj0eke7z','cmybf9hnx00bxtqg0bvi1oqi6','AIS-INV-202701-016','Tuition Fee — January 2027','2027-01',4200.00,0.00,4200.00,'PAID','2027-01-10',NULL,'2026-12-31 10:29:35.507','2026-12-31 10:29:35.507'),('cmybf9ig000nltqg0wu1y57rb','cmyb5l33x0000tqvkaj0eke7z','cmybf9hok00c5tqg0kmz00a9y','AIS-INV-202701-017','Tuition Fee — January 2027','2027-01',4200.00,0.00,4200.00,'PAID','2027-01-10',NULL,'2026-12-31 10:29:35.521','2026-12-31 10:29:35.521'),('cmybf9igg00nrtqg0070lnt9r','cmyb5l33x0000tqvkaj0eke7z','cmybf9hp700cdtqg0hzbpo7mm','AIS-INV-202701-018','Tuition Fee — January 2027','2027-01',4200.00,0.00,2100.00,'PARTIAL','2027-01-10',NULL,'2026-12-31 10:29:35.536','2026-12-31 10:29:35.536');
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
INSERT INTO `fee_payments` VALUES ('cmyb8jsmd0057tqqo4pk2qovd','cmyb8jsm70055tqqoihl8d6m2','AIS-RCP-2027-0001',3200.00,'BKASH','BK7X92DEMO',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 07:21:37.957',NULL,NULL,NULL),('cmybf9ibb00lptqg0gowxewr8','cmybf9ib700lntqg0hbgh20fp','AIS-RCP-2027-0004',3200.00,'ROCKET','RO270004BD',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.352',NULL,NULL,NULL),('cmybf9ibt00lvtqg0eax9qp36','cmybf9ibo00lttqg0hoamwdvq','AIS-RCP-2027-0005',2000.00,'BKASH','BK270005BD',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.369',NULL,NULL,NULL),('cmybf9ica00m1tqg0dfhehuxw','cmybf9ic500lztqg0te0qey04','AIS-RCP-2027-0006',1000.00,'NAGAD','NA270006BD',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.386',NULL,NULL,NULL),('cmybf9icp00m7tqg05auxjszf','cmybf9ick00m5tqg01es6jo6a','AIS-RCP-2027-0007',2000.00,'CASH',NULL,NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.402',NULL,NULL,NULL),('cmybf9id400mdtqg0d4jy8mc0','cmybf9id000mbtqg0fwli7si0','AIS-RCP-2027-0008',3500.00,'BANK','BA270008BD',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.416',NULL,NULL,NULL),('cmybf9idm00mltqg0e968mhgs','cmybf9idh00mjtqg0h5nflqcu','AIS-RCP-2027-0010',3500.00,'BKASH','BK270010BD',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.435',NULL,NULL,NULL),('cmybf9ie000mrtqg0045kqo37','cmybf9idw00mptqg0ohm9qkor','AIS-RCP-2027-0011',2100.00,'NAGAD','NA270011BD',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.448',NULL,NULL,NULL),('cmybf9ief00mxtqg0njg5wbj6','cmybf9ieb00mvtqg0es9x8qdo','AIS-RCP-2027-0012',1050.00,'CASH',NULL,NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.464',NULL,NULL,NULL),('cmybf9ies00n3tqg0xsukd7wc','cmybf9ieo00n1tqg0anmjwqj8','AIS-RCP-2027-0013',2100.00,'BANK','BA270013BD',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.477',NULL,NULL,NULL),('cmybf9if700n9tqg051mlmmcj','cmybf9if200n7tqg0ouk7vy0g','AIS-RCP-2027-0014',2200.00,'ROCKET','RO270014BD',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.491',NULL,NULL,NULL),('cmybf9ifr00nhtqg0lqi13771','cmybf9ifn00nftqg00uor8r7b','AIS-RCP-2027-0016',4200.00,'NAGAD','NA270016BD',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.512',NULL,NULL,NULL),('cmybf9ig500nntqg0b19ss6mx','cmybf9ig000nltqg0wu1y57rb','AIS-RCP-2027-0017',4200.00,'CASH',NULL,NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.525',NULL,NULL,NULL),('cmybf9igm00nttqg0yg332ojg','cmybf9igg00nrtqg0070lnt9r','AIS-RCP-2027-0018',2100.00,'BANK','BA270018BD',NULL,'cmyb8jskw004ttqqorp3bdh6o','2026-12-31 10:29:35.542',NULL,NULL,NULL);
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
  `bloodGroup` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emergencyPhone` varchar(25) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `photoUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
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
INSERT INTO `guardians` VALUES ('cmyb5l4vu003htqvk2k8coqij','cmyb5l4vk003dtqvku7qtijpv','Md. Karim Rahman','01711000001','parent@ais.edu.bd',NULL,NULL,NULL,'2026-12-31 05:58:41.658','2027-01-01 13:40:10.738',NULL,NULL,NULL),('cmybf3ks8002ttqqokzx8ll76',NULL,'Evil','','evil@ais.edu.bd',NULL,NULL,NULL,'2026-12-31 10:24:58.616','2026-12-31 10:24:58.616',NULL,NULL,NULL),('cmybf9hbl007vtqg0r78p1x19','cmybf9hb3007ptqg0n5l3z3ky','Mrs. Nargis Sultana','01711000002','nargis@ais.edu.bd',NULL,NULL,NULL,'2026-12-31 10:29:34.066','2026-12-31 10:29:34.066',NULL,NULL,NULL),('cmybf9hc60083tqg0jrxp8lul','cmybf9hbr007xtqg0je4jkw3r','Mr. Tareq Mahmud','01711000003','tareq@ais.edu.bd',NULL,NULL,NULL,'2026-12-31 10:29:34.086','2026-12-31 10:29:34.086',NULL,NULL,NULL),('cmybf9hcr008btqg02kdbfz0w','cmybf9hcb0085tqg0vecplk75','Md. Ashraf Ali','01711000004','ashraf@ais.edu.bd',NULL,NULL,NULL,'2026-12-31 10:29:34.107','2026-12-31 10:29:34.107',NULL,NULL,NULL),('cmybf9hdi008jtqg0cuth5v5q','cmybf9hcx008dtqg06cba5hin','Mrs. Fatema Begum','01711000005','fatema@ais.edu.bd',NULL,NULL,NULL,'2026-12-31 10:29:34.135','2026-12-31 10:29:34.135',NULL,NULL,NULL),('cmybf9he7008rtqg0cdngv5ls','cmybf9hdq008ltqg0z9bfzj8w','Mr. Mizanur Rahman','01711000006','mizanur@ais.edu.bd',NULL,NULL,NULL,'2026-12-31 10:29:34.159','2026-12-31 10:29:34.159',NULL,NULL,NULL),('cmybf9het008ztqg0h03jvv6c','cmybf9hec008ttqg0ba0v2x4y','Mr. Zahidul Islam','01711000007','zahidul@ais.edu.bd',NULL,NULL,NULL,'2026-12-31 10:29:34.181','2026-12-31 10:29:34.181',NULL,NULL,NULL),('cmycrrolf000ctqnogk4o7m4j',NULL,'Nazrul Islam','01755000014',NULL,NULL,NULL,NULL,'2027-01-01 09:07:24.867','2027-01-01 09:07:24.867',NULL,NULL,NULL);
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
INSERT INTO `homeworks` VALUES ('cmyb8jsm20052tqqo2utjuqui','cmyb5l37b000itqvktxpg1f3j','cmyb8jslj004ytqqorzl7cbuq','cmyb5wp4c003ftq94mzc8oank','Multiplication Table Practice (6 to 9)','নামতা অনুশীলন (৬ থেকে ৯)','Write tables of 6, 7, 8, and 9 neatly in the math exercise book.','গণিত খাতায় ৬, ৭, ৮ এবং ৯-এর নামতা সুন্দর করে লিখে আনতে হবে।','2027-01-04','2026-12-31 07:21:37.946','2026-12-31 07:21:37.946'),('cmyb8jsm20053tqqo3e1w64s0','cmyb5l36v000gtqvk8j0hbcnq','cmyb8jslf004xtqqoik7deixi','cmyb5wp4c003ftq94mzc8oank','Color the Apple & Practice Letter A','আপেল রঙ করো ও A অক্ষর লেখা','Complete worksheet page 5 with red crayon and read the rhyme aloud.','ওয়ার্কশিট পৃষ্ঠা ৫ রঙ করে ছড়াটি পড়ে আসতে হবে।','2027-01-04','2026-12-31 07:21:37.946','2026-12-31 07:21:37.946'),('cmybf9i4200iptqg0qtmtcqaf','cmybf9gyf0065tqg0cxh2evzy','cmyb8jsl8004wtqqobncjwxby','cmybf9h83006ltqg0au9msamt','Practice স্বরবর্ণ (অ–ঈ)','স্বরবর্ণ অনুশীলন (অ–ঈ)','Trace অ, আ, ই, ঈ two lines neatly in Bangla copy.','বাংলা খাতায় অ, আ, ই, ঈ দুই লাইন সুন্দর করে লিখে আনতে হবে।','2027-01-05','2026-12-31 10:29:35.090','2026-12-31 10:29:35.090'),('cmybf9i4200iqtqg0z1yytu34','cmybf9gym0067tqg0y60rg95w','cmyb8jslj004ytqqorzl7cbuq','cmybf9h8n006ttqg0uyuj4z4s','Numbers 1–50 & Shapes','সংখ্যা ১–৫০ ও জ্যামিতিক আকার','Write numbers 1–50 and color circle, square, triangle.','১ থেকে ৫০ পর্যন্ত সংখ্যা লেখো ও বৃত্ত, বর্গ, ত্রিভুজ রঙ করো।','2027-01-05','2026-12-31 10:29:35.090','2026-12-31 10:29:35.090'),('cmybf9i4200irtqg0uocn9195','cmybf9gyr0069tqg0x11cvfi9','cmyb8jslf004xtqqoik7deixi','cmybf9h980071tqg00t0ii1pc','My Family (5 Short Sentences)','আমার পরিবার (৫টি ছোট বাক্য)','Write 5 simple sentences about your family in English notebook.','তোমার পরিবার সম্পর্কে ইংরেজি খাতায় ৫টি সহজ বাক্য লেখো।','2027-01-06','2026-12-31 10:29:35.090','2026-12-31 10:29:35.090'),('cmybf9i4200istqg0irbo3y7j','cmybf9gyy006btqg09mfmfuy5','cmyb8jslo004ztqqoy8zk02m7','cmybf9h9t0079tqg0ugf773c3','Chapter 1: Living & Non-living Things','অধ্যায় ১: জীব ও জড় পদার্থ','Answer short questions 1–5 on page 12 and prepare for oral quiz.','পৃষ্ঠা ১২-এর ১–৫ নম্বর সংক্ষিপ্ত প্রশ্নের উত্তর লিখে মৌখিক পরীক্ষার প্রস্তুতি নাও।','2027-01-06','2026-12-31 10:29:35.090','2026-12-31 10:29:35.090'),('cmybf9i4200ittqg0l9slw1fn','cmybf9gyy006btqg09mfmfuy5','cmybf9gy00062tqg0dw5q6xgo','cmybf9h9t0079tqg0ugf773c3','Map of Bangladesh — 8 Divisions','বাংলাদেশের মানচিত্র — ৮টি বিভাগ','Label all 8 divisions of Bangladesh on the outline map.','মানচিত্রে বাংলাদেশের ৮টি বিভাগের নাম চিহ্নিত করে আনবে।','2027-01-07','2026-12-31 10:29:35.090','2026-12-31 10:29:35.090');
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
INSERT INTO `kg_rubric_entries` VALUES ('cmybbrnjh0066tqzg53uk36pd','cmyb8jsmu005dtqqocat6en3b','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l36v000gtqvk8j0hbcnq','VERY_GOOD','EXCELLENT','VERY_GOOD','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','Cheerful, curious learner who loves rhymes and painting!','2026-12-31 08:51:43.469'),('cmybf9i9p00l5tqg0c3nhpdvh','cmyb8jsmu005dtqqocat6en3b','cmybf9hf20091tqg08r2k63v3','cmyb5l36v000gtqvk8j0hbcnq','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','Very neat coloring and friendly with classmates.','2026-12-31 10:29:35.294'),('cmybf9i9w00l7tqg0qaofzygl','cmyb8jsmu005dtqqocat6en3b','cmybf9hfw0099tqg0nb962h2y','cmyb5l36v000gtqvk8j0hbcnq','GOOD','VERY_GOOD','VERY_GOOD','VERY_GOOD','EXCELLENT','VERY_GOOD','GOOD','Active learner; enjoys storytelling and rhymes.','2026-12-31 10:29:35.300'),('cmybf9ia000l9tqg01g6nc3i1','cmyb8jsmu005dtqqocat6en3b','cmybf9hgq009htqg01j288fym','cmybf9gyf0065tqg0cxh2evzy','VERY_GOOD','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','VERY_GOOD','বাংলা ছড়া ও ছবি আঁকায় দারুণ আগ্রহী।','2026-12-31 10:29:35.304'),('cmybf9ia500lbtqg0al89cj2o','cmyb8jsmu005dtqqocat6en3b','cmybf9hhi009ptqg0mp8e3zht','cmybf9gyf0065tqg0cxh2evzy','VERY_GOOD','GOOD','GOOD','GOOD','EXCELLENT','GOOD','VERY_GOOD','হাতের লেখা আরও চর্চা করলে দারুণ উন্নতি করবে।','2026-12-31 10:29:35.309'),('cmybf9ia900ldtqg0vlxfoe5p','cmyb8jsmu005dtqqocat6en3b','cmybf9hi5009xtqg0zy6h9e1d','cmybf9gyf0065tqg0cxh2evzy','EXCELLENT','VERY_GOOD','VERY_GOOD','VERY_GOOD','EXCELLENT','VERY_GOOD','EXCELLENT','সবার সঙ্গে মিলেমিশে কাজ করে এবং খুব ভদ্র।','2026-12-31 10:29:35.313'),('cmybf9iae00lftqg0ivitsoh7','cmyb8jsmu005dtqqocat6en3b','cmybf9hiu00a5tqg0ndqa3m8r','cmybf9gym0067tqg0y60rg95w','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','EXCELLENT','Confident English speaker and sharp in counting!','2026-12-31 10:29:35.318'),('cmybf9iak00lhtqg0p4j1ajtw','cmyb8jsmu005dtqqocat6en3b','cmybf9hji00adtqg045mhifhb','cmybf9gym0067tqg0y60rg95w','VERY_GOOD','VERY_GOOD','VERY_GOOD','VERY_GOOD','EXCELLENT','VERY_GOOD','VERY_GOOD','Creative drawing skills and polite manners.','2026-12-31 10:29:35.324'),('cmybf9iaq00ljtqg0ueaea5zw','cmyb8jsmu005dtqqocat6en3b','cmybf9hk800altqg0g30fx67r','cmybf9gym0067tqg0y60rg95w','GOOD','GOOD','GOOD','GOOD','EXCELLENT','GOOD','GOOD','Improving handwriting; very eager to participate.','2026-12-31 10:29:35.330');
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
INSERT INTO `menus` VALUES ('cmyb5l4mm002stqvkgyhraw0b',NULL,'DASH_ADMIN','Executive Dashboard','প্রধান ড্যাশবোর্ড','/portal/admin','LayoutDashboard',1,'dashboard.executive.view',1,'2026-12-31 05:58:41.326'),('cmyb5l4mu002utqvkziyfylib',NULL,'DASH_PARENT','Parent Dashboard','অভিভাবক ড্যাশবোর্ড','/portal/parent','Users',2,'dashboard.parent.view',1,'2026-12-31 05:58:41.334'),('cmyb5l4n0002wtqvkb35hijjm',NULL,'PARENT_CONTROL','Student Portal Control','প্যারেন্ট কন্ট্রোল','/portal/parent/controls','ShieldCheck',3,'student_portal.control.manage',1,'2026-12-31 05:58:41.340'),('cmyb5l4n6002ytqvkjkp1sgt1',NULL,'DASH_STUDENT','My Learning Corner','আমার পড়াশোনার জগৎ','/portal/student','Sparkles',4,'dashboard.student.view',1,'2026-12-31 05:58:41.347'),('cmyb5l4nb0030tqvkobs4usei',NULL,'GRP_STUDENTS','Students','শিক্ষার্থী ব্যবস্থাপনা',NULL,'GraduationCap',20,NULL,1,'2026-12-31 05:58:41.352'),('cmyb5l4nh0032tqvkq4ypxmwy','cmyb5l4nb0030tqvkobs4usei','SUB_LINK_QUEUE','Parent Verification Queue','অভিভাবক ভেরিফিকেশন কিউ','/portal/admin/parent-requests','UserCheck',22,'parents.link_request.view',1,'2026-12-31 05:58:41.357'),('cmyb5l4nm0034tqvk0q1stdu1',NULL,'GRP_SECURITY','Security','নিরাপত্তা ও অডিট',NULL,'ShieldCheck',90,NULL,1,'2026-12-31 05:58:41.362'),('cmyb5l4ns0036tqvkp4salsn9','cmycuu0w1001ptqzcmh5jbl4i','SUB_ROLES','Roles & Permissions','রোল ও পারমিশন ম্যাট্রিক্স','/portal/admin/roles','KeyRound',82,'rbac.role.view',1,'2026-12-31 05:58:41.368'),('cmyb5wouw0030tq9446wney2i',NULL,'DASH_TEACHER','Teacher Dashboard','শিক্ষক ড্যাশবোর্ড','/portal/teacher','BookOpen',5,'dashboard.teacher.view',1,'2026-12-31 06:07:40.760'),('cmyb89fwf003ctqb4nm8h3832','cmycuu0sv000btqzcmbjbej9t','CMS_ADMISSIONS','Admissions & Fees CMS','ভর্তি ও ফি পরিচালনা','/portal/admin/admissions','ClipboardList',11,'cms.admission.view',1,'2026-12-31 07:13:34.911'),('cmyb8js8n003etqqox5scx1xw','cmycuu0tz000rtqzcesuto52h','ERP_ACADEMICS','Classes, Sections & Subjects','শ্রেণি, সেকশন ও বিষয়','/portal/admin/academics','BookOpen',31,'academic.structure.view',1,'2026-12-31 07:21:37.463'),('cmyb8js8r003gtqqoqpue56rz','cmyb5l4nb0030tqvkobs4usei','ERP_STUDENTS','Student Directory & Admit','শিক্ষার্থী ও ভর্তি','/portal/admin/students','Users',21,'students.profile.view',1,'2026-12-31 07:21:37.467'),('cmyb8js8x003itqqokrorpkji','cmycuu0tz000rtqzcesuto52h','ERP_ATTENDANCE','Daily Attendance','দৈনিক হাজিরা','/portal/attendance','CalendarCheck',33,'attendance.student.mark',1,'2026-12-31 07:21:37.473'),('cmyb8js94003ktqqogm86hwvl','cmycuu0tz000rtqzcesuto52h','ERP_DIARY','Digital Diary / Homework','ডিজিটাল ডায়েরি','/portal/diary','NotebookPen',34,'diary.homework.view',1,'2026-12-31 07:21:37.480'),('cmyb8js9a003mtqqotdizxgt9','cmycuu0um0011tqzc7ra3nvu8','ERP_EXAMS','Exams & GPA Results','পরীক্ষা ও রেজাল্ট','/portal/exams','Award',41,'exams.setup.view',1,'2026-12-31 07:21:37.486'),('cmyb8js9g003otqqopn1lt5jw','cmycuu0uy0017tqzc00n2bbtt','ERP_FEES','Fees & Receipts','ফি ও মানি রসিদ','/portal/fees','Wallet',51,'fees.invoice.view',1,'2026-12-31 07:21:37.492'),('cmyb8js9m003qtqqoogpcqhl5','cmycuu0uy0017tqzc00n2bbtt','ERP_ACCOUNTS','Accounts Cashbook','আয়-ব্যয় ক্যাশবুক','/portal/accounts','Landmark',52,'accounts.ledger.view',1,'2026-12-31 07:21:37.498'),('cmyb8js9s003stqqoi7cwnzzy','cmycuu0va001dtqzcu7zwc6c5','ERP_NOTICES','Notice Board CMS','নোটিশ বোর্ড','/portal/notices','Bell',61,'comms.notice.manage',1,'2026-12-31 07:21:37.505'),('cmyb8jsa1003utqqosj9s0umj','cmycuu0vo001jtqzc4r0tjlm3','ERP_HR','Staff & HR Directory','শিক্ষক ও স্টাফ','/portal/hr','UserCog',71,'hr.staff.view',1,'2026-12-31 07:21:37.513'),('cmyb9t9lw003ctq6wf7epplmi','cmyb5l4nm0034tqvk0q1stdu1','SUB_AUDIT_LOGS','Audit Logs','অডিট লগ','/portal/admin/audit-logs','ClipboardList',92,'audit.log.view',1,'2026-12-31 07:56:59.493'),('cmyb9t9m1003etq6w96ioacfv','cmyb5l4nm0034tqvk0q1stdu1','GATE_VERIFY','Gate Pickup Verify','গেট পিকআপ যাচাই','/portal/gate','ShieldCheck',91,'students.pickup.verify',1,'2026-12-31 07:56:59.497'),('cmybbrn13003gtqzgq5a12ibp','cmycuu0sv000btqzcmbjbej9t','B2_INQUIRIES','Admission Inquiries CRM','ভর্তি আবেদন CRM','/portal/admin/inquiries','UserCheck',12,'cms.inquiry.manage',1,'2026-12-31 08:51:42.807'),('cmybbrn17003itqzgum1xa9w9','cmycuu0tz000rtqzcesuto52h','B2_ROUTINE','Class Routine','ক্লাস রুটিন','/portal/routine','CalendarCheck',32,'academic.routine.view',1,'2026-12-31 08:51:42.812'),('cmybbrn1c003ktqzgo6l9bpiv','cmycuu0va001dtqzcu7zwc6c5','B2_HOLIDAYS','Holiday Calendar','ছুটির ক্যালেন্ডার','/portal/calendar','CalendarCheck',62,'comms.notice.view',1,'2026-12-31 08:51:42.816'),('cmybbrn1h003mtqzgybbblk1x','cmycuu0um0011tqzc7ra3nvu8','B2_RUBRICS','Play–KG Rubrics','প্লে–কেজি রুব্রিক','/portal/exams/rubrics','Sparkles',42,'exams.setup.view',1,'2026-12-31 08:51:42.821'),('cmybbrn1m003otqzgb9tfsia9','cmyb5l4nb0030tqvkobs4usei','B2_PROMOTION','Annual Promotion','বার্ষিক প্রমোশন','/portal/admin/promotion','GraduationCap',24,'exams.promotion.run',1,'2026-12-31 08:51:42.826'),('cmybbrn1r003qtqzg4q959d87','cmycuu0vo001jtqzc4r0tjlm3','B2_PAYROLL','Leave & Payroll','ছুটি ও বেতন (ঈদ বোনাস)','/portal/hr/payroll','Wallet',72,'hr.payroll.prepare',1,'2026-12-31 08:51:42.831'),('cmybbrn1w003stqzgdvxe47e1','cmyb5l4nb0030tqvkobs4usei','B2_DOCS','ID / Admit / TC Print','আইডি / অ্যাডমিট / টিসি','/portal/admin/documents','ClipboardList',23,'students.profile.view',1,'2026-12-31 08:51:42.837'),('cmycuu0sv000btqzcmbjbej9t',NULL,'GRP_ADMISSIONS','Admissions','ভর্তি ব্যবস্থাপনা',NULL,'UserPlus',10,NULL,1,'2027-01-01 10:33:12.848'),('cmycuu0tz000rtqzcesuto52h',NULL,'GRP_ACADEMICS','Academics','একাডেমিক কার্যক্রম',NULL,'BookOpen',30,NULL,1,'2027-01-01 10:33:12.888'),('cmycuu0um0011tqzc7ra3nvu8',NULL,'GRP_EXAMS','Examinations & Results','পরীক্ষা ও ফলাফল',NULL,'Award',40,NULL,1,'2027-01-01 10:33:12.910'),('cmycuu0uy0017tqzc00n2bbtt',NULL,'GRP_FINANCE','Finance & Accounts','হিসাব ও ফি',NULL,'Wallet',50,NULL,1,'2027-01-01 10:33:12.922'),('cmycuu0va001dtqzcu7zwc6c5',NULL,'GRP_COMMS','Notices & Calendar','নোটিশ ও ক্যালেন্ডার',NULL,'Bell',60,NULL,1,'2027-01-01 10:33:12.934'),('cmycuu0vo001jtqzc4r0tjlm3',NULL,'GRP_HR','HR & Payroll','মানবসম্পদ ও বেতন',NULL,'UserCog',70,NULL,1,'2027-01-01 10:33:12.948'),('cmycuu0w1001ptqzcmh5jbl4i',NULL,'GRP_RBAC','Access Control (RBAC)','রোল ও পারমিশন',NULL,'KeyRound',80,NULL,1,'2027-01-01 10:33:12.961'),('cmycvbjdl0001tqe8w5aiyazb',NULL,'GRP_USERS','Users','ইউজার ব্যবস্থাপনা',NULL,'Users',75,NULL,1,'2027-01-01 10:46:50.073'),('cmycvbjdu0003tqe8vtn0tc3e','cmycvbjdl0001tqe8w5aiyazb','SUB_USERS','All Users','সকল ইউজার','/portal/admin/users','Users',76,'rbac.user.manage',1,'2027-01-01 10:46:50.082'),('cmycvbje00005tqe8sl6aenxi','cmycuu0w1001ptqzcmh5jbl4i','SUB_ROLE_ASSIGN','Users & Role Assignment','ইউজার ও রোল অ্যাসাইনমেন্ট','/portal/admin/role-assignments','UserCheck',81,'rbac.user.manage',1,'2027-01-01 10:46:50.088');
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
INSERT INTO `notices` VALUES ('cmyb5l4xt003xtqvkmw600zi4','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4v00038tqvkqgdhrexl','admission-open-2027','Admissions Open for Academic Year 2027 (Play to Class 5)','২০২৭ শিক্ষাবর্ষে ভর্তি চলছে (প্লে থেকে ৫ম শ্রেণি)','Advance International School welcomes applications for both Bangla Version and English Version across Play, Nursery, KG, and Classes 1 to 5.','অ্যাডভান্স ইন্টারন্যাশনাল স্কুলে বাংলা ও ইংরেজি উভয় ভার্সনে প্লে, নার্সারি, কেজি এবং ১ম থেকে ৫ম শ্রেণিতে ভর্তি আবেদন চলছে।','PUBLIC',1,1,'2026-12-01 00:00:00.000','2026-12-31 05:58:41.729','2026-12-31 05:58:41.729'),('cmyb7wfp30045tql42qadbrg4','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4v00038tqvkqgdhrexl','parent-portal-claim-code-guide-2027','Activate Your Parent & Kids Portal with Your Claim Code','Claim Code ব্যবহার করে অভিভাবক ও স্টুডেন্ট পোর্টাল চালু করুন','New and existing guardians can register securely using their email or Bangladesh phone number along with the one-time Claim Code printed on the admission receipt.','ভর্তির রসিদে প্রিন্ট করা One-Time Claim Code এবং ইমেইল অথবা মোবাইল নম্বর ব্যবহার করে অভিভাবকরা নিরাপদে পোর্টাল অ্যাকাউন্ট চালু করতে পারবেন।','PUBLIC',0,1,'2026-12-15 00:00:00.000','2026-12-31 07:03:28.119','2026-12-31 07:03:28.119'),('cmybf9ihp00o8tqg0wc1587t0','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4v00038tqvkqgdhrexl','first-term-result-published-2027','1st Term Examination 2027 Results Published Online','১ম সাময়িক পরীক্ষা ২০২৭-এর ফলাফল প্রকাশিত হয়েছে','Guardians can now check published BD GPA 5.0 report cards and Play–KG competency rubrics from the Parent Portal or Public Result Lookup.','অভিভাবকরা এখন প্যারেন্ট পোর্টাল অথবা পাবলিক রেজাল্ট পেজ থেকে জিপিএ ৫.০ ফলাফল ও প্লে–কেজি মূল্যায়ন দেখতে পারবেন।','PUBLIC',0,1,'2026-12-31 10:29:35.579','2026-12-31 10:29:35.581','2026-12-31 10:29:35.581'),('cmybf9ihx00oatqg0pp8jkorr','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4v00038tqvkqgdhrexl','annual-picnic-study-tour-2027','Annual Study Tour & Class Party — February 2027','বার্ষিক শিক্ষা সফর ও ক্লাস পার্টি — ফেব্রুয়ারি ২০২৭','Consent forms for the Bangabandhu Safari Park / Shishu Park educational tour will be distributed next week.','শিক্ষা সফরের সম্মতিপত্র আগামী সপ্তাহে সকল শ্রেণির শিক্ষার্থীদের মধ্যে বিতরণ করা হবে।','ALL_PORTAL',0,1,'2026-12-31 10:29:35.587','2026-12-31 10:29:35.589','2026-12-31 10:29:35.589'),('cmybf9ii300octqg0rgonapb1','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4v00038tqvkqgdhrexl','staff-monthly-coordination-meeting','Monthly Teachers Coordination Meeting (Thursday 2 PM)','মাসিক শিক্ষক সমন্বয় সভা (বৃহস্পতিবার দুপুর ২টা)','All class teachers are requested to bring updated attendance registers and lesson plans to the Principal conference room.','সকল শ্রেণি শিক্ষককে হালনাগাদ হাজিরা খাতা ও পাঠ পরিকল্পনা নিয়ে অধ্যক্ষের সভাকক্ষে উপস্থিত থাকতে অনুরোধ করা হচ্ছে।','STAFF',1,1,'2026-12-31 10:29:35.593','2026-12-31 10:29:35.595','2026-12-31 10:29:35.595'),('cmycls4we00jbtq08tdz1vti5','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4v00038tqvkqgdhrexl','annual-sports-cultural-week-2027','Annual Sports, Art & Cultural Week 2027 — Full Schedule & Parent Guidelines','বার্ষিক ক্রীড়া, চিত্রাঙ্কন ও সাংস্কৃতিক সপ্তাহ ২০২৭ — পূর্ণাঙ্গ সময়সূচি ও অভিভাবক নির্দেশিকা','Dear Parents and Guardians,\n\nWe are delighted to announce that Advance International School will host its Annual Sports, Art & Cultural Week 2027 from Sunday, 24 January to Thursday, 28 January 2027 at our Uttara campus playground and auditorium. This week-long celebration is thoughtfully designed for every student from Play, Nursery, and KG through Class 5 (both Bangla Version and English Version) to build confidence, teamwork, creativity, and joyful sportsmanship.\n\nSchedule Highlights:\n• Sunday (24 Jan): Opening ceremony, national anthem parade, and Play–KG fun races (ball balance, musical chairs, frog jump).\n• Monday (25 Jan): Primary track & field events (50m sprint, relay race, sack race) for Classes 1–5.\n• Tuesday (26 Jan): Inter-class drawing, handwriting (Bangla & English), and craft exhibition.\n• Wednesday (27 Jan): Recitation, storytelling, rhyme competition, and patriotic song showcase.\n• Thursday (28 Jan): Grand finale cultural program, prize-giving ceremony, and family refreshments.\n\nImportant Guidelines for Guardians:\n1. Students must arrive by 8:00 AM in proper white sports uniform, clean canvas shoes, and school ID card.\n2. Please send a labeled water bottle, light snacks, and a cap on outdoor sports days. Drinking water stations and first-aid support will remain available throughout the campus.\n3. Gate release strictly requires your Authorized Pickup Pass (QR code or physical card) from the school gate security desk.\n4. Participation certificates will be awarded to all early-years learners (Play–KG), and trophies will be presented to winners in each age category.\n\nWe warmly invite all families to cheer for our young champions on the closing day. For any queries, please contact the school office Sunday–Thursday (8:00 AM – 4:00 PM) or message your child’s class teacher via the Parent Portal.\n\nWarm regards,\nPrincipal & Cultural Committee\nAdvance International School, Dhaka','প্রিয় অভিভাবকবৃন্দ,\n\nআনন্দের সাথে জানানো যাচ্ছে যে, অ্যাডভান্স ইন্টারন্যাশনাল স্কুলে আগামী ২৪ জানুয়ারি (রবিবার) থেকে ২৮ জানুয়ারি (বৃহস্পতিবার) ২০২৭ পর্যন্ত উত্তরা ক্যাম্পাস মাঠে ও অডিটোরিয়ামে “বার্ষিক ক্রীড়া, চিত্রাঙ্কন ও সাংস্কৃতিক সপ্তাহ ২০২৭” অনুষ্ঠিত হতে যাচ্ছে। প্লে, নার্সারি, কেজি থেকে ৫ম শ্রেণি পর্যন্ত বাংলা ও ইংরেজি উভয় ভার্সনের শিক্ষার্থীদের আত্মবিশ্বাস, দলগত চেতনা, সৃজনশীলতা ও আনন্দময় খেলাধুলার মানসিকতা গড়ে তোলাই এই আয়োজনের মূল লক্ষ্য।\n\nঅনুষ্ঠান সূচি:\n• রবিবার (২৪ জানুয়ারি): উদ্বোধনী অনুষ্ঠান, কুচকাওয়াজ এবং প্লে–কেজি শিক্ষার্থীদের আনন্দময় খেলা (বল ব্যালেন্স, মিউজিক্যাল চেয়ার, ব্যাঙ লাফ)।\n• সোমবার (২৫ জানুয়ারি): ১ম–৫ম শ্রেণির দৌড় প্রতিযোগিতা, রিলে রেস ও বস্তা দৌড়।\n• মঙ্গলবার (২৬ জানুয়ারি): চিত্রাঙ্কন, বাংলা ও ইংরেজি সুন্দর হাতের লেখা এবং কারুকাজ প্রদর্শনী।\n• বুধবার (২৭ জানুয়ারি): আবৃত্তি, ছড়া গান, গল্প বলা ও দেশাত্মবোধক সংগীত প্রতিযোগিতা।\n• বৃহস্পতিবার (২৮ জানুয়ারি): সমাপনী সাংস্কৃতিক অনুষ্ঠান, পুরস্কার বিতরণী ও আপ্যায়ন।\n\nঅভিভাবকদের জন্য জরুরি নির্দেশনা:\n১. সকল শিক্ষার্থীকে সকাল ৮:০০ টার মধ্যে সাদা স্পোর্টস ইউনিফর্ম, পরিষ্কার কেডস ও স্কুল আইডি কার্ডসহ উপস্থিত থাকতে হবে।\n২. মাঠের দিনগুলোতে সাথে নাম লেখা পানির বোতল, হালকা নাস্তা ও ক্যাপ দেওয়ার অনুরোধ করা হচ্ছে। ক্যাম্পাসে বিশুদ্ধ পানীয় জল ও প্রাথমিক চিকিৎসার ব্যবস্থা থাকবে।\n৩. ছুটি শেষে শিক্ষার্থীকে বাসায় নিতে গেটে অবশ্যই অনুমোদিত পিকআপ পাস (QR কোড বা কার্ড) প্রদর্শন করতে হবে।\n৪. প্লে–কেজি শ্রেণির সকল অংশগ্রহণকারীকে উৎসাহ সনদ এবং প্রতিটি বিভাগে বিজয়ীদের ট্রফি প্রদান করা হবে।\n\nসমাপনী অনুষ্ঠানে আমাদের ক্ষুদে চ্যাম্পিয়নদের উৎসাহিত করতে সকল অভিভাবককে সাদর আমন্ত্রণ জানাচ্ছি। বিস্তারিত জানতে রবি–বৃহঃ সকাল ৮:০০টা থেকে বিকেল ৪:০০টার মধ্যে অফিসে যোগাযোগ করুন।\n\nশুভেচ্ছান্তে,\nঅধ্যক্ষ ও সাংস্কৃতিক কমিটি\nঅ্যাডভান্স ইন্টারন্যাশনাল স্কুল, ঢাকা','PUBLIC',1,1,'2027-01-01 06:19:48.300','2027-01-01 06:19:48.302','2027-01-01 06:19:48.302'),('cmycls4wm00jdtq08lelnucpq','cmyb5l33x0000tqvkaj0eke7z','cmyb5l4v00038tqvkqgdhrexl','class-timing-uniform-ptm-guidelines-2027','Updated Class Routine, Uniform Policy & Parent–Teacher Meeting Guidelines (2027)','হালনাগাদ ক্লাস সময়সূচি, ইউনিফর্ম নীতিমালা ও অভিভাবক–শিক্ষক সভার নির্দেশিকা (২০২৭)','Dear Parents and Guardians,\n\nTo ensure smooth daily operations across both Morning and Day shifts for the 2027 academic year, please review the updated campus timings, uniform checklist, and Parent–Teacher Meeting (PTM) guidelines below.\n\nCampus Hours & Weekend:\n• Working Days: Sunday to Thursday (Friday & Saturday are weekly holidays).\n• Morning Shift (Play, Nursery, KG, Class 1–3): 8:00 AM – 11:30 AM (Assembly begins promptly at 7:55 AM).\n• Day Shift (Classes 4–5): 12:00 PM – 4:00 PM (Gate opens at 11:45 AM).\n• Administrative Office: 8:00 AM – 4:00 PM (Sunday–Thursday).\n\nUniform & Digital Diary Reminder:\nStudents are expected to arrive in clean, ironed school uniform with trimmed nails, neat hair, and black polished shoes (white canvas shoes on Wednesday sports/activity periods). Guardians are kindly requested to check the Digital Diary / Homework section inside the Parent Portal every evening so children remain well prepared without last-minute stress.\n\nMonthly Fee Payment & Parent–Teacher Meetings:\n1. Monthly tuition fees are due by the 10th of each month. Payments are accepted via Cash at the accounts counter, Bank Deposit, bKash, Nagad, or Rocket — every payment issues a bilingual dual-copy Money Receipt (Student Copy & Office Copy).\n2. Scheduled Parent–Teacher Meetings will be held on the last Thursday of each month from 11:45 AM to 1:30 PM. Parents may discuss handwriting, classroom participation, reading fluency, and early-years rubric progress directly with the class teacher.\n3. Please keep your phone number updated in the school office to receive important notices and emergency gate alerts promptly.\n\nThank you for your continued trust and partnership in shaping a caring, safe, and high-achieving learning environment for our children.\n\nSincerely,\nOffice of the Principal\nAdvance International School','প্রিয় অভিভাবকবৃন্দ,\n\n২০২৭ শিক্ষাবর্ষে প্রভাতি ও দিবা—উভয় শিফটের কার্যক্রম সুশৃঙ্খলভাবে পরিচালনার জন্য হালনাগাদ ক্লাস সময়সূচি, ইউনিফর্ম নিয়মাবলি এবং অভিভাবক–শিক্ষক সভার (PTM) নির্দেশিকা নিচে প্রদান করা হলো।\n\nস্কুল সময়সূচি ও সাপ্তাহিক ছুটি:\n• কর্মদিবস: রবিবার থেকে বৃহস্পতিবার (শুক্রবার ও শনিবার সাপ্তাহিক ছুটি)।\n• প্রভাতি শিফট (প্লে, নার্সারি, কেজি ও ১ম–৩য় শ্রেণি): সকাল ৮:০০টা – ১১:৩০টা (অ্যাসেম্বলি সকাল ৭:৫৫টায়)।\n• দিবা শিফট (৪র্থ–৫ম শ্রেণি): দুপুর ১২:০০টা – বিকেল ৪:০০টা (গেট খুলবে ১১:৪৫টায়)।\n• অফিস সময়: রবিবার–বৃহস্পতিবার, সকাল ৮:০০টা – বিকেল ৪:০০টা।\n\nইউনিফর্ম ও ডিজিটাল ডায়েরি:\nসকল শিক্ষার্থীকে পরিষ্কার ও ইস্ত্রি করা স্কুল ইউনিফর্ম, পরিচ্ছন্ন নখ ও চুল এবং কালো জুতা পরে আসার অনুরোধ করা হচ্ছে (বুধবার খেলাধুলা/অ্যাক্টিভিটির দিনে সাদা কেডস)। শিশুর দৈনন্দিন পাঠ ও বাড়ির কাজ জানতে প্রতি সন্ধ্যায় প্যারেন্ট পোর্টালের ডিজিটাল ডায়েরি নিয়মিত দেখুন।\n\nমাসিক বেতন পরিশোধ ও অভিভাবক–শিক্ষক সভা:\n১. প্রতি মাসের ১০ তারিখের মধ্যে মাসিক টিউশন ফি পরিশোধ করার অনুরোধ করা হচ্ছে। নগদ (ক্যাশ), ব্যাংক, বিকাশ, নগদ ও রকেটের মাধ্যমে ফি পরিশোধ করা যায় এবং প্রতিটি পেমেন্টে দ্বিভাষিক ডুয়েল-কপি মানি রসিদ (শিক্ষার্থী কপি ও অফিস কপি) দেওয়া হয়।\n২. প্রতি মাসের শেষ বৃহস্পতিবার সকাল ১১:৪৫টা থেকে দুপুর ১:৩০টা পর্যন্ত অভিভাবক–শিক্ষক সভা অনুষ্ঠিত হবে। এখানে সন্তানের হাতের লেখা, পড়াশোনার অগ্রগতি ও প্লে–কেজি মূল্যায়ন বিষয়ে শ্রেণি শিক্ষকের সাথে সরাসরি আলোচনা করতে পারবেন।\n৩. জরুরি নোটিশ ও গেট নিরাপত্তা আপডেট পেতে স্কুলে আপনার বর্তমান মোবাইল নম্বর হালনাগাদ রাখুন।\n\nআপনার আন্তরিক সহযোগিতার জন্য ধন্যবাদ।\n\nবিনীত,\nঅধ্যক্ষের কার্যালয়\nঅ্যাডভান্স ইন্টারন্যাশনাল স্কুল','PUBLIC',0,1,'2027-01-01 06:19:48.308','2027-01-01 06:19:48.310','2027-01-01 06:19:48.310');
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
INSERT INTO `parent_claim_codes` VALUES ('cmyb5l4xn003vtqvkg11q4kgc','cmyb5l4w5003jtqvkqtanw6rv','10aa144886b36c5930e50bd26497f2c8700534323120cd8a53488f85073962ab','AIS-****-27','2028-01-01 00:00:00.000',NULL,'cmyb5l4v00038tqvkqgdhrexl','2026-12-31 05:58:41.723'),('cmycrrolr000gtqnoy3ymkjns','cmycrrol30009tqnol5xw87hb','086bf622f3aac82ebfd7749f9984480ff840b89cacdda3016b99f3f9ab6e6bc3','AIS-****-74','2027-03-02 09:07:24.878',NULL,'cmyb5l4v00038tqvkqgdhrexl','2027-01-01 09:07:24.879');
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
INSERT INTO `payroll_records` VALUES ('cmybbrnjm0068tqzgof14bzkl','cmyb5l33x0000tqvkaj0eke7z','cmyb5wp4c003ftq94mzc8oank','2027-01',18000.00,2000.00,0.00,0.00,20000.00,'DRAFT',NULL,NULL,'January 2027 regular salary draft','2026-12-31 08:51:43.474'),('cmybf9iif00ogtqg07n923f7c','cmyb5l33x0000tqvkaj0eke7z','cmybf9h7d006dtqg0s64t35cw','2026-12',16000.00,1500.00,8000.00,0.00,25500.00,'PAID','BANK','2026-12-30 00:00:00.000','Paid with Winter/Festival allowance','2026-12-31 10:29:35.607'),('cmybf9iik00oitqg0kovwsn8t','cmyb5l33x0000tqvkaj0eke7z','cmybf9h83006ltqg0au9msamt','2027-01',16500.00,1500.00,0.00,0.00,18000.00,'DRAFT',NULL,NULL,'January 2027 draft','2026-12-31 10:29:35.612'),('cmybf9iip00oktqg0n3pwnceo','cmyb5l33x0000tqvkaj0eke7z','cmybf9h8n006ttqg0uyuj4z4s','2027-01',17500.00,2000.00,0.00,500.00,19000.00,'DRAFT',NULL,NULL,'1 day unpaid leave deduction','2026-12-31 10:29:35.617'),('cmybf9iit00omtqg00t10ha90','cmyb5l33x0000tqvkaj0eke7z','cmybf9h980071tqg00t0ii1pc','2027-01',18000.00,2000.00,0.00,0.00,20000.00,'DRAFT',NULL,NULL,'January 2027 draft','2026-12-31 10:29:35.622'),('cmybf9iiy00ootqg0f2twpnfr','cmyb5l33x0000tqvkaj0eke7z','cmybf9h9t0079tqg0ugf773c3','2027-01',22000.00,3000.00,0.00,0.00,25000.00,'DRAFT',NULL,NULL,'Senior teacher scale','2026-12-31 10:29:35.626');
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
INSERT INTO `refresh_tokens` VALUES ('cmyb5lf1a0001tqhgcnxq4me6','cmyb5l4v00038tqvkqgdhrexl','b3166f18bfce23558634bac978f2637769c50d17a31099b015754ec056f6fdac','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 05:58:54.813',NULL,'2026-12-31 05:58:54.814'),('cmyb5lf430003tqhgebdo0z9c','cmyb5l4vk003dtqvku7qtijpv','259cee0369339c26125eddb0de7937e6da2794cd7c714c53ba8598202b27760f','PARENT','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 05:58:54.914',NULL,'2026-12-31 05:58:54.915'),('cmyb5lf7f000btqhg246f5e6p','cmyb5lf6g0005tqhg09yabnul','c06a5c7937acbebe12c2ac00a6920d1bcb8a6a4e7bb73abbfc7d1fc531a5d144','STUDENT','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 05:58:55.035',NULL,'2026-12-31 05:58:55.036'),('cmyb5wrdb0001tqt0k7adawos','cmyb5wp4c003ftq94mzc8oank','79d630629b3484230cab37e507913bd5d68e0542504dc2044afb962bc86871cc','CLASS_TEACHER','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 06:07:44.014',NULL,'2026-12-31 06:07:44.015'),('cmyb7mav50001tqrwdbrl15mi','cmyb5l4v00038tqvkqgdhrexl','5f5b43cc4deea486a0733bc6b84fee20b43aeeec7c3e7015407640985c872ff9','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-14 06:55:35.296',NULL,'2026-12-31 06:55:35.297'),('cmyb7rkx10001tqhwfa747kno','cmyb5l4v00038tqvkqgdhrexl','045f6aa2fac5359dd3de3d9871f6f09b44d1820fa273aa71f75f5458b7cf118a','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 06:59:41.604',NULL,'2026-12-31 06:59:41.605'),('cmyb8b4z30001tqqo6f6bouwg','cmyb5wp4c003ftq94mzc8oank','bd2f8699a7ac8df33cbd016ef840d54e43269922a86b029f098d3dc31e970492','CLASS_TEACHER','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:14:54.063',NULL,'2026-12-31 07:14:54.064'),('cmyb8b53c0003tqqo7wik8y8h','cmyb5l4v00038tqvkqgdhrexl','2c8c58d6ae6865547e352b3376d43305b5e047f449b08a23fa5bfa14b539e8ce','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:14:54.216',NULL,'2026-12-31 07:14:54.217'),('cmyb8kbfm0001tqcsw29o8yfo','cmyb5l4v00038tqvkqgdhrexl','f49251b4aa77e7ea551fa2e5a68bacaaa01a44d0f4471c26efce0520127e4da6','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:22:02.337',NULL,'2026-12-31 07:22:02.339'),('cmyb8kbo90003tqcsfwt54g3y','cmyb8jskw004ttqqorp3bdh6o','52df4f3f9c14b4c125b261fc3cf1012df1450cd9eee48cc97b3c652e1d79020b','ACCOUNTANT','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:22:02.648',NULL,'2026-12-31 07:22:02.650'),('cmyb9tvxf0001tqaszuj5zf8b','cmyb5l4v00038tqvkqgdhrexl','318b6d453df848d1181b332696b95fb304edaf03b878f294257d0e6ecbc066a0','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:57:28.418',NULL,'2026-12-31 07:57:28.419'),('cmyb9tw3y0003tqasswzo6ngo','cmyb5l4vk003dtqvku7qtijpv','c82493af31b43cd31c35c0332fae1b0ca8de1007f41bfd1fdfe301f08070baa7','PARENT','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:57:28.652',NULL,'2026-12-31 07:57:28.654'),('cmyb9tw980005tqasainynt78','cmyb5wp4c003ftq94mzc8oank','15f43b2786fa877c3244d6821d45749db92cc78ca3aef32ef76c53289c07314d','CLASS_TEACHER','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:57:28.843',NULL,'2026-12-31 07:57:28.845'),('cmyb9twji0007tqasbo1x08ze','cmyb5lf6g0005tqhg09yabnul','d7dd97c9fc1e237d57ab460ada9b98d3bf7323f40703c5b05571a103a50fb5a8','STUDENT','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 07:57:29.212',NULL,'2026-12-31 07:57:29.214'),('cmybbs9yq0001tqpotqfp3f8b','cmyb5l4v00038tqvkqgdhrexl','a1ff594485b3f66dfcdec191aae58beea96201e4a48de118c9a43e6191f3ccba','SUPER_ADMIN','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-US) WindowsPowerShell/5.1.22621.6133','::1','2027-01-14 08:52:12.528',NULL,'2026-12-31 08:52:12.530'),('cmybc1uet0001tqjcmlmtewm1','cmyb5l4v00038tqvkqgdhrexl','fbd7d941eae018aa31fa0ea2b28a1c6cb4abb88a1a35f7c9e3784c50b5f88941','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-14 08:59:38.932','2026-12-31 09:01:51.463','2026-12-31 08:59:38.933'),('cmybc4qxw0003tqjcz3uk6k0f','cmyb5l4vk003dtqvku7qtijpv','9ec4806ff4008d57e7939ac9e5da74f78eeb2a2ade7546ccfbf46d6b50338b07','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:01:54.403',NULL,'2026-12-31 09:01:54.404'),('cmybc536x0005tqjc9kgmktv1','cmyb5lf6g0005tqhg09yabnul','9c9f8bfb97bed054aba9ec0e0891c2721dadf0f0f59d668f3cf67df5047e78c9','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:02:10.281',NULL,'2026-12-31 09:02:10.281'),('cmybcfwck0007tqjcd29lsf2h','cmyb5l4v00038tqvkqgdhrexl','13b8bca20652effee9f6b08c4ad3e07da190d6d9fc97a4a8c1d91c5c0d0fb321','SUPER_ADMIN','node','::1','2027-01-14 09:10:34.627',NULL,'2026-12-31 09:10:34.629'),('cmybcfwg80009tqjcqvgnhpm8','cmyb5wp4c003ftq94mzc8oank','76a0c54c44e6cbc414a50a22ce5f3f8e280d8d69cf8ec1ae89be3aa3c3e2cd03','CLASS_TEACHER','node','::1','2027-01-14 09:10:34.759',NULL,'2026-12-31 09:10:34.760'),('cmybcfwjl000btqjcy2ok1mvp','cmyb8jskw004ttqqorp3bdh6o','f1fa48f89510e2b14c21c5a3f8e4e1613bf63a078433a4ca1296cdbe42efa554','ACCOUNTANT','node','::1','2027-01-14 09:10:34.880',NULL,'2026-12-31 09:10:34.881'),('cmybcfwnw000dtqjca9a8ln1b','cmyb5l4vk003dtqvku7qtijpv','3f18ee2015756edab0dbf9e438d22624f9b165f59b8ddc6dd7bdd97b9fe8b3bb','PARENT','node','::1','2027-01-14 09:10:35.035',NULL,'2026-12-31 09:10:35.037'),('cmybcfwqy000ftqjcce59shhd','cmyb5lf6g0005tqhg09yabnul','a8fd93851ed0afd1e495d1d0690e1aa0830a7eaef393c5dd13f50345c801f6dd','STUDENT','node','::1','2027-01-14 09:10:35.145',NULL,'2026-12-31 09:10:35.146'),('cmybcgv0e000htqjc58rxtrlr','cmyb5l4v00038tqvkqgdhrexl','537ad05606651bf139e318abddd423ee4832dc201e641f5ee3a481fb33de0bb4','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:11:19.549',NULL,'2026-12-31 09:11:19.550'),('cmybciuw6000jtqjc7iads0ce','cmyb5wp4c003ftq94mzc8oank','15009621cbae07b853cd8ff260fc5038070d0625b89dfc7c1ffdc3db5df63b34','CLASS_TEACHER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:12:52.709',NULL,'2026-12-31 09:12:52.710'),('cmybcjg0x000ltqjciaet1leh','cmyb8jskw004ttqqorp3bdh6o','1c46fc289970f28067d5ebd313b310df694a22f833e919a324adbebeb9bab2f9','ACCOUNTANT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:13:20.096',NULL,'2026-12-31 09:13:20.097'),('cmybcjpfv000ntqjcrz12v0i3','cmyb5l4vk003dtqvku7qtijpv','ff65d597460419f7ec2896d38f7eede27a425e85b366082e5725c0070869af9f','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:13:32.299',NULL,'2026-12-31 09:13:32.300'),('cmybck2dx000ptqjc60pbzvbb','cmyb5lf6g0005tqhg09yabnul','48ae2aef107cb396b45b9f9eb4b798619733315264687e125544a269d1ac208b','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:13:49.077',NULL,'2026-12-31 09:13:49.078'),('cmybcpu5s0001tqqovf742xpf','cmyb5l4v00038tqvkqgdhrexl','747721c140410848ff53b4f44471de97933de3f938cbcbefdb93f8b42b298466','SUPER_ADMIN','node','::1','2027-01-14 09:18:18.351',NULL,'2026-12-31 09:18:18.352'),('cmybcpu8m0003tqqojnfcauor','cmybcp5kg005rtqlcji76d3dv','578df307548b44e52edc1416e289ca57df5b49aa74398734b6c79e41bdb7b4e7','PRINCIPAL','node','::1','2027-01-14 09:18:18.454',NULL,'2026-12-31 09:18:18.455'),('cmybcpub70005tqqoohxdkb3q','cmyb5wp4c003ftq94mzc8oank','6e380d173e1f426b6fd5bda74c3a57fb0a85da5a888b1bdf335c4de251e9266e','CLASS_TEACHER','node','::1','2027-01-14 09:18:18.547',NULL,'2026-12-31 09:18:18.548'),('cmybcpudp0007tqqo20st0wqg','cmyb8jskw004ttqqorp3bdh6o','1dc523f077bfeeb124eef0a38a47529631a6d3b3ce922a1f7671bf5d64b68514','ACCOUNTANT','node','::1','2027-01-14 09:18:18.636',NULL,'2026-12-31 09:18:18.638'),('cmybcpug80009tqqohh2zez4x','cmybcp5mh005vtqlcaekqfw48','fcf8fd39ca09ae13c03bd1359bf2ecaee4a7fa26d32c1626575165f2e06f3b03','OFFICE_CLERK','node','::1','2027-01-14 09:18:18.727',NULL,'2026-12-31 09:18:18.728'),('cmybcpujd000btqqoei5agqjz','cmybcp5ol005ztqlco39o6c5o','7d06611dd1f507e533b744a8f9e76d9483b64575b0a90050d284feef96dfb645','GATE_SUPPORT_STAFF','node','::1','2027-01-14 09:18:18.840',NULL,'2026-12-31 09:18:18.841'),('cmybcpumm000dtqqodlzqxzhp','cmyb5l4vk003dtqvku7qtijpv','2591f23f15b3f86c6a43316740162a5437fb7b220ca2c3e0564550f2f37b7fea','PARENT','node','::1','2027-01-14 09:18:18.957',NULL,'2026-12-31 09:18:18.958'),('cmybcpuqg000ftqqodqkstwa5','cmyb5lf6g0005tqhg09yabnul','3a0f60e95b648d4bc303148d9168ebaf67ffb05f6a171f1c68f9713987422444','STUDENT','node','::1','2027-01-14 09:18:19.095',NULL,'2026-12-31 09:18:19.096'),('cmybcqkco000htqqo0e3z2wlc','cmyb5l4v00038tqvkqgdhrexl','ce5856befefccb551649a8fe4afef9d439751583f9508f0c8df63b87179e9e45','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:18:52.295',NULL,'2026-12-31 09:18:52.297'),('cmybcs92i000jtqqoe75kek8c','cmyb5wp4c003ftq94mzc8oank','8eb6f9e8cdb05ccb9a0e8aff7b837d1de6e64bf144076869a424616ba5db2331','CLASS_TEACHER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:20:10.985',NULL,'2026-12-31 09:20:10.987'),('cmybcsr66000ltqqot3igplqk','cmyb8jskw004ttqqorp3bdh6o','c8b561ca4c717a0cc1f5bc21d76c3dc708784f5ac55f9abfc6e98f0d726530b8','ACCOUNTANT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:20:34.445',NULL,'2026-12-31 09:20:34.446'),('cmybct1ax000ntqqoq9n8qw5d','cmyb5l4vk003dtqvku7qtijpv','a5460061f526b49ea0c1e951a15c6c7e6a9d895d791c76c474a518d093f0e442','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:20:47.577',NULL,'2026-12-31 09:20:47.578'),('cmybctexj000ptqqor0r6zfv3','cmyb5lf6g0005tqhg09yabnul','89fddc74ca8c89a889b789a1ce23cdd38776ea94e57570214f0a00c44f231d41','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:21:05.238',NULL,'2026-12-31 09:21:05.239'),('cmybdn5kh000rtqqo84vem7lq','cmyb5l4v00038tqvkqgdhrexl','5dc630a89201b76f0cac94359e42f5c338656aa9ec20d18f5afa149f33e0c5d4','SUPER_ADMIN','node','::1','2027-01-14 09:44:12.784',NULL,'2026-12-31 09:44:12.785'),('cmybdn5on000ttqqog1letztr','cmybcp5kg005rtqlcji76d3dv','b2af987c36d5dcf0b4e14a28e21a72c9110b23bb8c7d7bbc67df04ae543e4a82','PRINCIPAL','node','::1','2027-01-14 09:44:12.933',NULL,'2026-12-31 09:44:12.935'),('cmybdn5sn000vtqqomlzd5n8c','cmyb5wp4c003ftq94mzc8oank','55104b293e38198d9c0b3b23dc46b8ff0152750dfeb958bfff3747d47c4dd9f3','CLASS_TEACHER','node','::1','2027-01-14 09:44:13.078',NULL,'2026-12-31 09:44:13.080'),('cmybdn5w7000xtqqoj60355dv','cmyb8jskw004ttqqorp3bdh6o','4de5955dc3637b28b406c1dae3de6da24cdac1c1e27b4fb4aa8c468f7cb6fc0a','ACCOUNTANT','node','::1','2027-01-14 09:44:13.205',NULL,'2026-12-31 09:44:13.207'),('cmybdn5zz000ztqqoz7il3gx6','cmybcp5mh005vtqlcaekqfw48','e39489a32de2aac07c9464f24c96bfe8af5d75331bbd2c621e796160012905d9','OFFICE_CLERK','node','::1','2027-01-14 09:44:13.341',NULL,'2026-12-31 09:44:13.343'),('cmybdn63e0011tqqoqchamn7p','cmybcp5ol005ztqlco39o6c5o','07b1c3b8e56dc559be3bbc59710c20b40582489d82c8432aabf4eed783ac73c1','GATE_SUPPORT_STAFF','node','::1','2027-01-14 09:44:13.464',NULL,'2026-12-31 09:44:13.466'),('cmybdn6700013tqqoljy45gdv','cmyb5l4vk003dtqvku7qtijpv','15fb9a9089bc0a00436c1e6917e7e03baf4b8bb97895ecaa409a2a1738c38555','PARENT','node','::1','2027-01-14 09:44:13.595',NULL,'2026-12-31 09:44:13.596'),('cmybdn6a50015tqqo62k44yap','cmyb5lf6g0005tqhg09yabnul','b1b7415eb725e60b09c170af5e0803fc39176beb68e671cf4fa7a0b777b5bb1c','STUDENT','node','::1','2027-01-14 09:44:13.707',NULL,'2026-12-31 09:44:13.709'),('cmybdn8p50017tqqoz4ksw3sn','cmyb5l4v00038tqvkqgdhrexl','a7fe5cde4bdcf30a3f554ac5a2386f05853427ae573090cfe2dcf69740b56222','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:44:16.839',NULL,'2026-12-31 09:44:16.841'),('cmybdo0ke0019tqqoicqlr9al','cmybcp5kg005rtqlcji76d3dv','bf7ee81b738576861c5455d5dc6a0d7735340b4ec72d6df1da9ee8f525ac721e','PRINCIPAL','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:44:52.957',NULL,'2026-12-31 09:44:52.958'),('cmybdo6k3001btqqoer5i26j8','cmybcp5mh005vtqlcaekqfw48','2d8cc2bf2fe9f46560e3272902d698070cfc446a2af20859842cbd695a362209','OFFICE_CLERK','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:00.721',NULL,'2026-12-31 09:45:00.723'),('cmybdoix7001dtqqooe2zl5p3','cmybcp5ol005ztqlco39o6c5o','9e71d7b7ab0c41798f4e8ab592cb8d4b4aa68ac4ff6f3cfa14c7172692c6c627','GATE_SUPPORT_STAFF','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:16.746',NULL,'2026-12-31 09:45:16.748'),('cmybdopam001ftqqoibs4hgk1','cmyb5wp4c003ftq94mzc8oank','f361aa48ae024ba1a2d66e4c9d32f48dc5ef751a38460e56bb21c2370784c5d3','CLASS_TEACHER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:25.005',NULL,'2026-12-31 09:45:25.006'),('cmybdp3ff001htqqoohkcqgse','cmyb8jskw004ttqqorp3bdh6o','f82a50f64857c4986622a28fb3e701100260ac1301638b7fb52ec7a6008a93a5','ACCOUNTANT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:43.322',NULL,'2026-12-31 09:45:43.324'),('cmybdp8s3001jtqqowbksgobf','cmyb5l4vk003dtqvku7qtijpv','2eb2a8872de06ba31aee612df8c365dfaad6fe0a649b79ec76e5cdd425eb9a2c','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:50.257',NULL,'2026-12-31 09:45:50.260'),('cmybdpex6001ltqqo6s9mcaxs','cmyb5lf6g0005tqhg09yabnul','fe1ccf7062d3f8dd86947b5925efc7525665af29c73c59b570b966437bfd9640','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:45:58.217',NULL,'2026-12-31 09:45:58.219'),('cmybdr23n001ntqqo4boazipp','cmyb5l4v00038tqvkqgdhrexl','3512166b0185549ba7beeadde776200115311aa7dfa91b15a01d1acd1662ce09','SUPER_ADMIN','node','::1','2027-01-14 09:47:14.915',NULL,'2026-12-31 09:47:14.916'),('cmybdr26a001ptqqo4jgufdbd','cmybcp5kg005rtqlcji76d3dv','4038f89c7c2b476097b3609b16ad7721f869e366d287c8b75d4d93792f4aeab7','PRINCIPAL','node','::1','2027-01-14 09:47:15.010',NULL,'2026-12-31 09:47:15.011'),('cmybdr28q001rtqqo87drkmsq','cmyb5wp4c003ftq94mzc8oank','5a3b2cb5b44cfc0410facc605b3e1c7e360736e8326fbd802676078ce560eab8','CLASS_TEACHER','node','::1','2027-01-14 09:47:15.097',NULL,'2026-12-31 09:47:15.099'),('cmybdr2b6001ttqqorld9kc66','cmyb8jskw004ttqqorp3bdh6o','07d3febed59faa477d8b97117dcabeea7d17b31b5cdd577c318e9de256de73a0','ACCOUNTANT','node','::1','2027-01-14 09:47:15.185',NULL,'2026-12-31 09:47:15.187'),('cmybdr2en001vtqqo9cnjzj9k','cmybcp5mh005vtqlcaekqfw48','6ef993a70dc7ba55b7a1aa2c051d574a0cc5d65c61b1da71b72b63f229c04f54','OFFICE_CLERK','node','::1','2027-01-14 09:47:15.310',NULL,'2026-12-31 09:47:15.312'),('cmybdr2i0001xtqqo0w520goc','cmybcp5ol005ztqlco39o6c5o','44a7391456a5439ad4cfeb8c8fe0a874fd991baa486c77b58a714c0377bf402c','GATE_SUPPORT_STAFF','node','::1','2027-01-14 09:47:15.431',NULL,'2026-12-31 09:47:15.432'),('cmybdr2mb001ztqqoedya61ih','cmyb5l4vk003dtqvku7qtijpv','f52b0acc153d8cf294bd4ab135b1c5ba5f76dbd13afee67abaaab9d1fdbc29ae','PARENT','node','::1','2027-01-14 09:47:15.586',NULL,'2026-12-31 09:47:15.587'),('cmybdr2p90021tqqo5b5sc35g','cmyb5lf6g0005tqhg09yabnul','900fd35bce391b56da42b4305570fd60e39971efca400012a6542addf489fcfd','STUDENT','node','::1','2027-01-14 09:47:15.692',NULL,'2026-12-31 09:47:15.693'),('cmybdr4vc0023tqqoqoigk5p9','cmyb5l4v00038tqvkqgdhrexl','a99d39d8d889cce62f918439ab8368962d8f35df6d2f9dc15ce397a2432241f4','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:47:18.503',NULL,'2026-12-31 09:47:18.504'),('cmybdro240025tqqolk763rl0','cmybcp5kg005rtqlcji76d3dv','95fca22db6f2a8cd6e4d82c0eef91e42fb166d46fc8888c2751749c72d675079','PRINCIPAL','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:47:43.370',NULL,'2026-12-31 09:47:43.372'),('cmybdrtjp0027tqqoc6brp711','cmybcp5mh005vtqlcaekqfw48','49f7ce6edb6020dd2e7559ff1533c9b63d00faa854ad42b6da363bb9264e69c0','OFFICE_CLERK','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:47:50.484',NULL,'2026-12-31 09:47:50.486'),('cmybds2jl0029tqqot3raingv','cmybcp5ol005ztqlco39o6c5o','4b01627190867db99e100e496dadd365d07929e9878380254d229f597d69c539','GATE_SUPPORT_STAFF','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:48:02.144',NULL,'2026-12-31 09:48:02.146'),('cmybds7y2002btqqotpc1yhxd','cmyb5wp4c003ftq94mzc8oank','ff23950f928ae7e573e9cb71c853a3f020be9abc7486085db1eff8e57f72f9fe','CLASS_TEACHER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:48:09.145',NULL,'2026-12-31 09:48:09.146'),('cmybdsliv002dtqqoyzqkku9b','cmyb8jskw004ttqqorp3bdh6o','5272fc102595f4f14e8ec18fc4656bd89068c151183778725d20c5e6cd038260','ACCOUNTANT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:48:26.742',NULL,'2026-12-31 09:48:26.744'),('cmybdsrfv002ftqqob2lczj7z','cmyb5l4vk003dtqvku7qtijpv','e2928d770099a47bea8910c2eea8ec49fe5d014e442476fc2bb4ef011892b276','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:48:34.410',NULL,'2026-12-31 09:48:34.412'),('cmybdsx69002htqqo85dw6g9m','cmyb5lf6g0005tqhg09yabnul','15eac1ce79c76c8403ff145e20417d9fe2d167ae9d8f9425acfc70f1d53d0616','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 09:48:41.840',NULL,'2026-12-31 09:48:41.841'),('cmybf3kgd002jtqqo43cs3bn9','cmyb5l4v00038tqvkqgdhrexl','ca89cde1a50533f02a6440fa39d28c366079f483e2a113c7f21964e434efc14c','SUPER_ADMIN','node','::1','2027-01-14 10:24:58.188',NULL,'2026-12-31 10:24:58.189'),('cmybf3kkl002ltqqo619o5hig','cmybcp5mh005vtqlcaekqfw48','56b3ff2938f3e6775102c11e68dfb8909fc6f60a3cab95953c13e4bb6012cf9e','OFFICE_CLERK','node','::1','2027-01-14 10:24:58.339',NULL,'2026-12-31 10:24:58.341'),('cmybf3ku5002ztqqovfldlwym','cmybcp5mh005vtqlcaekqfw48','a54e94408dccff46e1275bee466c934a0787ed0c7df8267dacf2cdfcee1dc84b','OFFICE_CLERK','node','::1','2027-01-14 10:24:58.684',NULL,'2026-12-31 10:24:58.686'),('cmybf3kzu0033tqqon0rzggzd','cmybcp5mh005vtqlcaekqfw48','c461b980a5689ff770f59057aff643873e83a03dbcc2f2f0bd2d2d368a67a8dc','OFFICE_CLERK','node','::1','2027-01-14 10:24:58.888',NULL,'2026-12-31 10:24:58.890'),('cmybf3l540037tqqoqx0iod3j','cmybcp5mh005vtqlcaekqfw48','8c7c75b13197558b715b6d93d27eebfb0ce2290744c9344e05783e6ca6a5e456','OFFICE_CLERK','node','::1','2027-01-14 10:24:59.079',NULL,'2026-12-31 10:24:59.081'),('cmybf3lbc0039tqqok55t98dh','cmyb5wp4c003ftq94mzc8oank','79497146c8bf8b04dec87858f066d73ee62421cc79ae7aa59d7c13855fdf74a3','CLASS_TEACHER','node','::1','2027-01-14 10:24:59.303',NULL,'2026-12-31 10:24:59.304'),('cmybf3sqp003btqqotebj68tm','cmyb5l4v00038tqvkqgdhrexl','d96f07bf1418488ae154f90ca497a2ebab464e2d187f706117e1de97d62f6906','SUPER_ADMIN','node','::1','2027-01-14 10:25:08.928',NULL,'2026-12-31 10:25:08.929'),('cmybf3sxw003ftqqobu8yfj8x','cmybcp5mh005vtqlcaekqfw48','963aa93f7810bc2763b6b50b25a328bea29022bd4c8e2bab997436f538b3b4a3','OFFICE_CLERK','node','::1','2027-01-14 10:25:09.187',NULL,'2026-12-31 10:25:09.189'),('cmybf3sym003htqqo3b8ayx3v','cmybcp5mh005vtqlcaekqfw48','a9cf38be0f3fe6ebe69707daf6298d4ad7ecff4c06c59fee69b5fafe5d714689','OFFICE_CLERK','node','::1','2027-01-14 10:25:09.213',NULL,'2026-12-31 10:25:09.214'),('cmybfaal50001tqho5whfdquo','cmyb5l4v00038tqvkqgdhrexl','326fd7b651143f5ef880a92c33df2fc78b283d447bc4c5f4402bb73f47a73b0d','SUPER_ADMIN','node','::1','2027-01-14 10:30:11.991',NULL,'2026-12-31 10:30:11.993'),('cmybfaaqn0003tqhokiae7go2','cmyb5wp4c003ftq94mzc8oank','5c27bfa05c22bb8b58b525d81792d69e7f22387accced2a5589e1a5575daa506','CLASS_TEACHER','node','::1','2027-01-14 10:30:12.190',NULL,'2026-12-31 10:30:12.192'),('cmybfaawd0005tqhojgycw0uo','cmybf9h7d006dtqg0s64t35cw','8d78eea156667345ec066b9c09e7a160eaebfcb4b97d754e75f2dc9898e45022','CLASS_TEACHER','node','::1','2027-01-14 10:30:12.395',NULL,'2026-12-31 10:30:12.397'),('cmybfab060007tqhofm4yoc0q','cmybf9hae007htqg04fi2qpv0','00efe17edafc763300343bd7f34669a25ee103ce6e542cde846e477312ccafd2','EXAM_CONTROLLER','node','::1','2027-01-14 10:30:12.533',NULL,'2026-12-31 10:30:12.535'),('cmybfab3k0009tqhozicp162m','cmybf9haq007ltqg0jqklhsms','db3a62b82d3d07278fa1f4bc126fdac18f959cd2d09ed2d46946140e7d9d8466','HR_OFFICER','node','::1','2027-01-14 10:30:12.655',NULL,'2026-12-31 10:30:12.656'),('cmybfab77000btqho3oyhl26j','cmybf9hb3007ptqg0n5l3z3ky','3a7d2454cd2d23496e8b7c989a74b9695295de6182f0b3d56f35818fb85bb1d9','PARENT','node','::1','2027-01-14 10:30:12.785',NULL,'2026-12-31 10:30:12.787'),('cmybfb6dl0001tqgwh5cqhv9c','cmyb5l4v00038tqvkqgdhrexl','7c76cd01b816d872e5e1476fabbfe34e240ce35611202828ec467ebcb3514d5f','SUPER_ADMIN','node','::1','2027-01-14 10:30:53.191',NULL,'2026-12-31 10:30:53.193'),('cmybfb6ia0003tqgwgwgzekf5','cmyb5wp4c003ftq94mzc8oank','157e7114ffc1e38d84355f52338b9b7a55fe1b797bfabe530194bc345e30af9e','CLASS_TEACHER','node','::1','2027-01-14 10:30:53.360',NULL,'2026-12-31 10:30:53.362'),('cmybfb6n20005tqgwz4oyrrj5','cmybf9h7d006dtqg0s64t35cw','d9b87adbcc023c7d78be42452ca437f51ba06b63ce479c1db487cb756b3725a2','CLASS_TEACHER','node','::1','2027-01-14 10:30:53.533',NULL,'2026-12-31 10:30:53.535'),('cmybfb6tm0007tqgwjvmm5ud5','cmybf9hae007htqg04fi2qpv0','e3e2a716ef26b43c128b91d2a49d07f55ca36568f67c1055e4a830a2b2383c8e','EXAM_CONTROLLER','node','::1','2027-01-14 10:30:53.769',NULL,'2026-12-31 10:30:53.770'),('cmybfb6xm0009tqgweq1sm57k','cmybf9haq007ltqg0jqklhsms','ed5cd24dbfecb87e21ee3c40eba2ad3b3b8ceec9ab45fa8a3534beaa775d4332','HR_OFFICER','node','::1','2027-01-14 10:30:53.913',NULL,'2026-12-31 10:30:53.914'),('cmybfb71t000btqgwdyyqh7h1','cmybf9hb3007ptqg0n5l3z3ky','994daeebbbf08e570130c40431249fb03caf15d9d42e62f2eaedc9524e62d14b','PARENT','node','::1','2027-01-14 10:30:54.064',NULL,'2026-12-31 10:30:54.065'),('cmybfba5i000dtqgwcjmc0mrx','cmyb5l4v00038tqvkqgdhrexl','1d7d6fb1398786dfe48dac12deb77f7603756f60d597f786efe4f0507c38fc65','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 10:30:58.085',NULL,'2026-12-31 10:30:58.087'),('cmybfbvji000ftqgwvvdka5em','cmybf9hb3007ptqg0n5l3z3ky','b76c1359094384c6b8a34ab275ab60bfb316b086b2233652f74eeabe7b328c32','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 10:31:25.805',NULL,'2026-12-31 10:31:25.807'),('cmybfbz7a000ntqgw706z8jv1','cmybfbz66000htqgwv45vfak3','028e4a083e4346b597b97f29c287e1e31017cb5eab0595b7cddf07c82e2efbf1','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-14 10:31:30.549',NULL,'2026-12-31 10:31:30.550'),('cmycm17q60001tqr8tfmnmby4','cmyb5l4v00038tqvkqgdhrexl','925d6d7fc381d675adaa1ffeaed0e8e7e5c48bdaf6c15d37b33f28abf137c47b','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 06:26:51.869','2027-01-01 06:53:25.591','2027-01-01 06:26:51.870'),('cmycm7hj30001tq3cunqupxad','cmyb5l4v00038tqvkqgdhrexl','0096047e9474471b88d17c6cd5fe465e041741f43252ff6a5f5851b6074c8fda','SUPER_ADMIN','node','::1','2027-01-15 06:31:44.509',NULL,'2027-01-01 06:31:44.511'),('cmycm7hmg0003tq3c32hd0ix7','cmyb5wp4c003ftq94mzc8oank','ab4b22aadbd2f00e5b6d166f8c0383f401afe3018f4f898c4838247f65cb9fb3','CLASS_TEACHER','node','::1','2027-01-15 06:31:44.630',NULL,'2027-01-01 06:31:44.632'),('cmycm7jb40005tq3ciu5hziwr','cmyb5l4v00038tqvkqgdhrexl','f7c1e6b51580eb9d4c11aa65f3fcefe73ed3ffa87d557c52d3276c69af4631fd','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 06:31:46.815',NULL,'2027-01-01 06:31:46.817'),('cmycmpucm0001tq1kvu0gzzjl','cmyb5l4v00038tqvkqgdhrexl','14e2d98ead25378979e35c8514c4aa30b77848e88ba4577cf1b84497f088d4b7','SUPER_ADMIN','node','::1','2027-01-15 06:46:00.933',NULL,'2027-01-01 06:46:00.934'),('cmycms1gk0003tq1k5r0d9rqf','cmyb5l4v00038tqvkqgdhrexl','f3471df8fd0f288ce698bfa402b8bb626fbb1c6dfe73fcb853e3e532cd6040a9','SUPER_ADMIN','node','::1','2027-01-15 06:47:43.459',NULL,'2027-01-01 06:47:43.460'),('cmycmzdh50005tq1kgx9o5bth','cmyb5l4v00038tqvkqgdhrexl','7c0b843257f416b340f1d7c33894b7a21aee0e9794a76a268ee8d9d54f8e6b7c','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 06:53:25.625','2027-01-01 08:47:25.856','2027-01-01 06:53:25.626'),('cmycr1zgj0001tqekzldda5mc','cmyb5l4v00038tqvkqgdhrexl','acc19c76807088e33baba3311405f9418b668cfb58f57c4935850833774888f8','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 08:47:25.890',NULL,'2027-01-01 08:47:25.891'),('cmycr2uok0003tqekulo1vgdb','cmyb5l4v00038tqvkqgdhrexl','aad946e3eca8c395e5af76be3cb7bc4edae6ff09e5ae224ed7f4d78165cb1e03','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 08:48:06.355',NULL,'2027-01-01 08:48:06.356'),('cmycrn93k0001tqno6jdksvde','cmyb5l4v00038tqvkqgdhrexl','dde85070c69dd0458d5b70f84d65fcb35cafb2c146f8ea18e6fdc7ba6db177bd','SUPER_ADMIN','node','::1','2027-01-15 09:03:58.158',NULL,'2027-01-01 09:03:58.160'),('cmycrn96y0003tqno5rtlzqmc','cmyb5wp4c003ftq94mzc8oank','45ac38b8ade69a92a9797cbdf632208a863416da0642ef17daddd8846829b71c','CLASS_TEACHER','node','::1','2027-01-15 09:03:58.281',NULL,'2027-01-01 09:03:58.282'),('cmycrnb9s0005tqno4sttnwxq','cmyb5l4v00038tqvkqgdhrexl','6c20ecd9288dd240dcaa84a68f4f64815cfa146f57a4aa654ed852b670c50b23','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 09:04:00.975',NULL,'2027-01-01 09:04:00.977'),('cmycrpkfm0007tqnotv0wqr80','cmyb5l4v00038tqvkqgdhrexl','956720229511f7b951e1f1917edc87255f7085a2742fbe996eda64a224590ff7','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 09:05:46.160','2027-01-01 09:22:06.799','2027-01-01 09:05:46.162'),('cmycs186v0001tqowp4zgvgay','cmyb5l4v00038tqvkqgdhrexl','679bdddb97aba6124cd195eacd5a7c9fc6b08fc75503fedc571f46518378f114','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 09:14:50.166',NULL,'2027-01-01 09:14:50.167'),('cmycs2kqb0005tqow1ts4cgku','cmyb5l4v00038tqvkqgdhrexl','a8298b0c669b976dd29cd248e1f9fc27be9f92e6fd9e38eaf96b0bad064f78c2','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 09:15:53.074',NULL,'2027-01-01 09:15:53.076'),('cmycs576v0007tqowqdgyhqxr','cmyb5l4v00038tqvkqgdhrexl','257a0c14d6dd6a48ffb90114eedd3ed5204fe2b82ff4a4d9f31636a94736ff90','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 09:17:55.494',NULL,'2027-01-01 09:17:55.495'),('cmycsal470009tqow29sbfa3b','cmyb5l4v00038tqvkqgdhrexl','ffeaaece039f704d1d026c1c911b10f7837d639e77ab4c0c7040428d72672ced','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 09:22:06.822','2027-01-01 09:45:06.310','2027-01-01 09:22:06.824'),('cmycsi62i0001tqyccirrl9ri','cmyb5l4v00038tqvkqgdhrexl','6efb5bb645f47116f1aaf1e4779860bbaf813502d4b626b02ce50e8327505f8e','SUPER_ADMIN','node','::1','2027-01-15 09:28:00.569',NULL,'2027-01-01 09:28:00.570'),('cmycsi66k0003tqyc9ng6aczv','cmyb5wp4c003ftq94mzc8oank','1b6ebfe7d9888875e8d635859f9d5724e75caac8d746e6e7de9cc577c70f4eb9','CLASS_TEACHER','node','::1','2027-01-15 09:28:00.715',NULL,'2027-01-01 09:28:00.716'),('cmycsn3x40001tqvwohn07ry6','cmyb5l4v00038tqvkqgdhrexl','288cd62b2cdc3254a1539bc744185bf7318031394f9057a22f55d9f230b7e742','SUPER_ADMIN','node','::1','2027-01-15 09:31:51.063',NULL,'2027-01-01 09:31:51.065'),('cmycsn43h0003tqvwkepmd4s9','cmyb5wp4c003ftq94mzc8oank','d7e1db641cc61bcad56a9dec242d5dadd97ebdee1db3936a48cb5913df606ab2','CLASS_TEACHER','node','::1','2027-01-15 09:31:51.292',NULL,'2027-01-01 09:31:51.293'),('cmycsn4p90007tqvwvt3wpyz1','cmybf9h7d006dtqg0s64t35cw','9dad9e94b6d989135698d3adf8b097cb9edbb27628fd5997025a0c4b65597c76','CLASS_TEACHER','node','::1','2027-01-15 09:31:52.076',NULL,'2027-01-01 09:31:52.077'),('cmycstfvm0001tq5sps8ocp78','cmyb5l4v00038tqvkqgdhrexl','c9adc42cf60c2cc922f38216011a6160bf05a05314c1823e4f94ee1e1231b3f7','SUPER_ADMIN','node','::1','2027-01-15 09:36:46.496',NULL,'2027-01-01 09:36:46.498'),('cmycstgdg0003tq5sonfvt4yo','cmyb5wp4c003ftq94mzc8oank','e4d1b4e0291f5f79f85024c321b832c9b25009ce2866de6fbb461f60ae63e3d1','CLASS_TEACHER','node','::1','2027-01-15 09:36:47.139',NULL,'2027-01-01 09:36:47.140'),('cmycstmqs0005tq5s3i3zk2op','cmyb5l4v00038tqvkqgdhrexl','04808d9d4cb26f94bdf11ec8cf7078ce99db520f50ab46012cfc1972ed9497ac','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 09:36:55.395',NULL,'2027-01-01 09:36:55.396'),('cmyct18q40001tqbwquelofsv','cmyb5l4v00038tqvkqgdhrexl','d57f714b34c530d6eadc66fa91b33ad97a5eeaede6aa9cb69854736bd570c417','SUPER_ADMIN','node','::1','2027-01-15 09:42:50.475',NULL,'2027-01-01 09:42:50.476'),('cmyct18x60003tqbwtoq992lu','cmyb5wp4c003ftq94mzc8oank','4b637972db8cba79a3a23f238cb774fa341b4ff4c7da0b98fa13254d2c301f23','CLASS_TEACHER','node','::1','2027-01-15 09:42:50.729',NULL,'2027-01-01 09:42:50.730'),('cmyct1ckr000ctqbwo7j99w14','cmyb5wp4c003ftq94mzc8oank','c00bae22d9e887a348b18c4d98cd258bfd23962f887af74953e6b99ffb7a87cc','CLASS_TEACHER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 09:42:55.465',NULL,'2027-01-01 09:42:55.467'),('cmyct1ra0000etqbwhidoncq6','cmyb5l4v00038tqvkqgdhrexl','938eb84ae04186b9936bb440c3d95590f96a7d0b36d3bc7a853fa843aecd7c67','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 09:43:14.519',NULL,'2027-01-01 09:43:14.520'),('cmyct45ku000gtqbwk40w40o0','cmyb5l4v00038tqvkqgdhrexl','4cec93d88ee9ece39e2cb2797aa0bbf3e27cdcf47f0e89e3d6301a2d948beab4','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 09:45:06.364','2027-01-01 10:02:53.325','2027-01-01 09:45:06.366'),('cmyctaymr000itqbw5ltb8jat','cmyb5l4v00038tqvkqgdhrexl','f5ceead6223a33d1c5bf88708ffcebe4465c9aa2db4291ca5d2ae1c09bb148b4','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 09:50:23.948',NULL,'2027-01-01 09:50:23.955'),('cmyctr0vh000utqbwwwelm3gk','cmyb5l4v00038tqvkqgdhrexl','42ccfb35e7bf2b352a5e8766b9c8d22461b8f6bc8818ec0de0abd65ac184e1dc','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 10:02:53.355','2027-01-01 10:28:26.845','2027-01-01 10:02:53.357'),('cmyctxkzx000wtqbw0lon9s43','cmyb5l4v00038tqvkqgdhrexl','7e368d53303d1d2e7aaa40145af08dc2e2d56779ab72eef727f62765109cdd39','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 10:07:59.371',NULL,'2027-01-01 10:07:59.373'),('cmycunw57000ytqbweyuyovmg','cmyb5l4v00038tqvkqgdhrexl','4fa19af3eabe311c2ec812bb5499b45aff4e227d804fdb6e62ee731ad458370c','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 10:28:26.874','2027-01-01 10:51:50.472','2027-01-01 10:28:26.875'),('cmycuughj0010tqbwqcg05y2f','cmyb5l4v00038tqvkqgdhrexl','be284d752414abdb72dd4ed2455c52ce699e55584b920252aa6514d5e2af9e82','SUPER_ADMIN','node','::1','2027-01-15 10:33:33.174',NULL,'2027-01-01 10:33:33.176'),('cmycuugkx0012tqbw4qoeviwq','cmybcp5kg005rtqlcji76d3dv','9ce08cf2b2700f34a1bebfaa0a90fecb6d047fb42236c6980c78a40cc785078c','PRINCIPAL','node','::1','2027-01-15 10:33:33.295',NULL,'2027-01-01 10:33:33.297'),('cmycuugoc0014tqbwbr95wvoy','cmybcp5mh005vtqlcaekqfw48','9c7a6fabf7ff6588d0ffefcce60b7cb4373b95264d4db9b2d1be3dd4b48ec0d5','OFFICE_CLERK','node','::1','2027-01-15 10:33:33.418',NULL,'2027-01-01 10:33:33.420'),('cmycuugs00016tqbwr80mhh5p','cmybf9hae007htqg04fi2qpv0','1d894e29ea70e53f500bfd9f1e3183aeb757ee34c6fd5dfbd919effb63a755c8','EXAM_CONTROLLER','node','::1','2027-01-15 10:33:33.551',NULL,'2027-01-01 10:33:33.552'),('cmycuugv80018tqbwnzhocumg','cmyb5wp4c003ftq94mzc8oank','c5df6492c9d665aee5bc60f9bdcff7c90cf44df47273a3487f765d67ec4bafe1','CLASS_TEACHER','node','::1','2027-01-15 10:33:33.667',NULL,'2027-01-01 10:33:33.669'),('cmycuugyc001atqbwqh3uwo2x','cmyb8jskw004ttqqorp3bdh6o','bc3fbe59624f2d24feea95332125a17dd82bb832c23b3a40d6cfc1d1e2f1eef8','ACCOUNTANT','node','::1','2027-01-15 10:33:33.778',NULL,'2027-01-01 10:33:33.780'),('cmycuuh2k001ctqbwi2zpf17i','cmybf9haq007ltqg0jqklhsms','83130ea269b1effedc95bbd0ea5fdf78d65d6e445cd027ae493a3e0c2ed8150d','HR_OFFICER','node','::1','2027-01-15 10:33:33.930',NULL,'2027-01-01 10:33:33.932'),('cmycuuh5g001etqbwk1b7mot1','cmybcp5ol005ztqlco39o6c5o','88c461da947836b40ea713632040cd05e8db8d5a4218d5cea53a9df51e714f13','GATE_SUPPORT_STAFF','node','::1','2027-01-15 10:33:34.035',NULL,'2027-01-01 10:33:34.037'),('cmycuuh8m001gtqbw46yni2uc','cmyb5l4vk003dtqvku7qtijpv','eb5a20abd78fcfb9223dc2a14e2fea05644b17f444cab430af2e1b85a65ed45d','PARENT','node','::1','2027-01-15 10:33:34.149',NULL,'2027-01-01 10:33:34.151'),('cmycuuiql001itqbw1ua0da3m','cmyb5l4v00038tqvkqgdhrexl','b8d009e3f6e19bf1e238a7375413bce64b8191d90d3119a4613e362f9411fee2','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 10:33:36.092',NULL,'2027-01-01 10:33:36.093'),('cmycuvab9001ktqbwsvyp8odo','cmyb5l4v00038tqvkqgdhrexl','80d1168c072119a0abd9777c65018c5f8e5527773a38251743e5249a118e6861','SUPER_ADMIN','node','::1','2027-01-15 10:34:11.828',NULL,'2027-01-01 10:34:11.830'),('cmycuvaee001mtqbwuewakl5p','cmybcp5kg005rtqlcji76d3dv','bf5e9baeeaf012232b69e38f3e14d5173853e05cc19c7e9047444c1277a02669','PRINCIPAL','node','::1','2027-01-15 10:34:11.941',NULL,'2027-01-01 10:34:11.942'),('cmycuvahi001otqbwn9d15au3','cmybcp5mh005vtqlcaekqfw48','d211ea6604967a2b0fa71e0b90e50a508175bf41b15f1ac4a21fba9c37f5a3f9','OFFICE_CLERK','node','::1','2027-01-15 10:34:12.053',NULL,'2027-01-01 10:34:12.054'),('cmycvc5ou0001tqhsctks3pp6','cmyb5l4v00038tqvkqgdhrexl','6404351534be117d1bea700ff8e7089515886e5b4e649079f81b94b6b986026b','SUPER_ADMIN','node','::1','2027-01-15 10:47:18.988',NULL,'2027-01-01 10:47:18.990'),('cmycvc959000otqhspe59ubzs','cmyb5l4v00038tqvkqgdhrexl','da2d56364305e687c01d83d2876b2889b0ea6d7eaef492939ade4c434cb5b8f9','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 10:47:23.468',NULL,'2027-01-01 10:47:23.469'),('cmycvhz6v000qtqhs6u0tgzx5','cmyb5l4v00038tqvkqgdhrexl','29f6dd799853d6025d5a4dcce1a5a57119ca2932f580cd51fd752387222fb8d8','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 10:51:50.502','2027-01-01 11:24:25.168','2027-01-01 10:51:50.503'),('cmycvyw0y000stqhsfb9prx77','cmyb5l4v00038tqvkqgdhrexl','529b1dbca063fd92f27bc2b63ce5d7ac1da64e750a09324c000b03c522c7d307','SUPER_ADMIN','node','::1','2027-01-15 11:04:59.553',NULL,'2027-01-01 11:04:59.555'),('cmycvzmgm0016tqhs498amtq0','cmyb5l4v00038tqvkqgdhrexl','72775f22b95e22d1e3debbb2e40d75ce6afe30f21a00bd4afc32776af5af3c07','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:05:33.813',NULL,'2027-01-01 11:05:33.815'),('cmycvzy480018tqhs0gw14clz','cmyb5l4v00038tqvkqgdhrexl','002532bafb4c1b244322ce201221c1cf0bd031077cc42d76acc2b806b2130b7e','SUPER_ADMIN','node','::1','2027-01-15 11:05:48.919',NULL,'2027-01-01 11:05:48.920'),('cmycw31jc001mtqhs5dei3tsc','cmyb5wp4c003ftq94mzc8oank','0214f6406b40d84cc2f0a6e6f539b94688a0d74d645032b2f9607b266b05adb7','CLASS_TEACHER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:08:13.319',NULL,'2027-01-01 11:08:13.320'),('cmycw38a6001otqhsolylmdva','cmyb5l4vk003dtqvku7qtijpv','a1e606cebf1000b44f728a145b53a751ccb723ad40b4225a6b51d501305b6f0e','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:08:22.062',NULL,'2027-01-01 11:08:22.063'),('cmycw3iww001qtqhsiq8jv871','cmyb5l4vk003dtqvku7qtijpv','4782f8f3d539476ab945786a6a775827d35e93e9d0bb38d42c3552a5709968ba','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:08:35.839',NULL,'2027-01-01 11:08:35.840'),('cmycweo9e0001tq08totr0u91','cmyb5l4v00038tqvkqgdhrexl','daa77a15d37f89f02c9c665f1789ef5ce9ad986757b36463b051da81d45751b0','SUPER_ADMIN','node','::1','2027-01-15 11:17:15.985',NULL,'2027-01-01 11:17:15.986'),('cmycweqqu000ltq08j25zz50s','cmyb5l4v00038tqvkqgdhrexl','9bed70fc143d126fa849d3071e1f465f2fb1b14c13baf0c9953d7a146f82f9e3','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:17:19.205',NULL,'2027-01-01 11:17:19.206'),('cmycwi6n3000ntq08upv0m5zw','cmyb5l4v00038tqvkqgdhrexl','fc88ab12c6f462d8b56ce3a26f9bffbed844d37cdb69a612a30772014f3740e7','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:19:59.774',NULL,'2027-01-01 11:19:59.776'),('cmycwnvfx000ptq08aqp54ewr','cmyb5l4v00038tqvkqgdhrexl','56f5a2dee91b6443b70b656cbb7d38054411b82f69b781ea96e939180e435fd6','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:24:25.196','2027-01-01 11:55:26.906','2027-01-01 11:24:25.198'),('cmycwu6xk000rtq08fstbppj2','cmyb5l4v00038tqvkqgdhrexl','d21c966bb9de8ef5e34c8d9e3eda8b2b80b72dc284d03100439e999b975fb169','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:29:20.023','2027-01-01 11:29:56.739','2027-01-01 11:29:20.025'),('cmycwv1fi000ttq084ijyndlq','cmybcp5kg005rtqlcji76d3dv','35f9999345b1d78052228c6724ec4ea3a4fd1f2f13eec3b3b53dee4c3fc6377f','PRINCIPAL','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:29:59.549','2027-01-01 11:30:12.467','2027-01-01 11:29:59.550'),('cmycwvdcs000vtq08m8cedd9p','cmybcp5mh005vtqlcaekqfw48','27facd93ff5db5dd3226f0cc830b1a51db40723ddc7e27f7a796cd135793086f','OFFICE_CLERK','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:30:15.002','2027-01-01 11:30:37.167','2027-01-01 11:30:15.004'),('cmycwvw9k000xtq08md9ogh6m','cmybf9hae007htqg04fi2qpv0','4109bf015d19e029f9ac05dbc8d2544ebe2d4af97668ea668b3ad35bc0f0ef67','EXAM_CONTROLLER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:30:39.510','2027-01-01 11:30:52.526','2027-01-01 11:30:39.512'),('cmycww874000ztq0892nri23c','cmyb5wp4c003ftq94mzc8oank','b693dc52e87566f042f525d84d9ef11ee5308fd5a5c0aaffae35d935b0b98e90','CLASS_TEACHER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:30:54.974','2027-01-01 11:31:12.819','2027-01-01 11:30:54.976'),('cmycwwnwn0011tq08letkse36','cmyb8jskw004ttqqorp3bdh6o','0f2cf86dd954836c6533c1baa724f668feb02a0c7cd58d6ed3c1d1e81f9addb9','ACCOUNTANT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:31:15.333','2027-01-01 11:31:28.118','2027-01-01 11:31:15.335'),('cmycwwzrt0013tq08ok191f9x','cmybf9haq007ltqg0jqklhsms','cc8b01e7031589b6ae3a89a3955653aa96eb1f4f7095b5e93ee002c429ef3459','HR_OFFICER','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:31:30.712','2027-01-01 11:31:38.077','2027-01-01 11:31:30.714'),('cmycwx7dl0015tq08459j77sm','cmybcp5ol005ztqlco39o6c5o','593b69f10486ad2cd1fb386464f3f0b88d4d39d888ce639ed2279cd62d481769','GATE_SUPPORT_STAFF','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:31:40.569','2027-01-01 11:31:46.368','2027-01-01 11:31:40.570'),('cmycwxdom0017tq08woevg9tk','cmyb5l4vk003dtqvku7qtijpv','c351676c1aa434ef16d48469fe736f07e159b606fd95e705e102b70a9b96ecf2','PARENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:31:48.741','2027-01-01 11:32:04.848','2027-01-01 11:31:48.742'),('cmycwxsbt0019tq08fg147g4p','cmyb5lf6g0005tqhg09yabnul','d381a10aa043c88e0129566a4629c26be413f32c5ef9fbccab599a1fefbc7f73','STUDENT','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:32:07.720','2027-01-01 11:32:16.729','2027-01-01 11:32:07.721'),('cmycxbba5001btq08g94dfihk','cmyb5l4v00038tqvkqgdhrexl','06d024814ceb9bbd22cfa20b9791978e008f3e14ad686750e5398fa43cdfbaeb','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:42:38.812',NULL,'2027-01-01 11:42:38.813'),('cmycxc64i001dtq08bn0a7x21','cmyb5l4v00038tqvkqgdhrexl','6331019c6afc8c1754c1ddde7f7b52211339661274417c0cea85b0d33583dc68','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:43:18.785','2027-01-01 11:43:23.372','2027-01-01 11:43:18.786'),('cmycxcibz001mtq0844pt9idn','cmyb5l4v00038tqvkqgdhrexl','69b792b4f6c3c31fd3e188499b63e616c7ae2d95a012ea412ef87051eded2afc','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:43:34.607','2027-01-01 11:43:45.571','2027-01-01 11:43:34.608'),('cmycxcwxe001wtq08mh78ly8z','cmyb5l4v00038tqvkqgdhrexl','ea3c575fe87ff31b121771b7bbefdcd38de66e125514870c6515b01ad3506052','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:43:53.521','2027-01-01 11:43:59.755','2027-01-01 11:43:53.523'),('cmycxel1l0001tqvcts9ohk66','cmyb5l4v00038tqvkqgdhrexl','a434cf5027b8aea09d50308eb031e61ae204198609955086e6e6f058d47799e4','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:45:11.432',NULL,'2027-01-01 11:45:11.434'),('cmycxf9jf0001tqfs2dtw7gmv','cmyb5l4v00038tqvkqgdhrexl','2a92f79d55b9cacfc536007654d43735034965df083a653234cc8735c4a99f6f','SUPER_ADMIN','node','::1','2027-01-15 11:45:43.178',NULL,'2027-01-01 11:45:43.180'),('cmycxfm5f0003tqfsyodu8wr4','cmyb5l4v00038tqvkqgdhrexl','e70e9c635d1fbad349cdc6930ae91bd0a2b98a7f70783af8b0430f88b41075c1','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:45:59.521','2027-01-01 11:46:04.628','2027-01-01 11:45:59.523'),('cmycxfvc2000ctqfsvh10tg9t','cmyb5l4v00038tqvkqgdhrexl','dff32f05c2ff514f049a2b29af8b103d7477be360716f137d29658966cea67b3','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:46:11.425','2027-01-01 11:46:16.886','2027-01-01 11:46:11.427'),('cmycxg4rg000mtqfszkwr0n72','cmyb5l4v00038tqvkqgdhrexl','69fcf81eeaa50b8f1124c9161d2df09915831c47da790f76ba1c76e028737e78','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:46:23.644','2027-01-01 11:46:29.057','2027-01-01 11:46:23.645'),('cmycxgdw8000vtqfs2p6o12bk','cmyb5l4v00038tqvkqgdhrexl','bf0cf2201dd417b6efbfe67acb193a32bc977a32cf9712155a529afec0b545b8','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:46:35.480','2027-01-01 11:46:40.979','2027-01-01 11:46:35.481'),('cmycxgnbs0015tqfsjvdnzss0','cmyb5l4v00038tqvkqgdhrexl','840e9cb0f72ad102916dca38b7058cfc52da83449ea0308376a636aeaf581d50','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:46:47.703','2027-01-01 11:46:54.677','2027-01-01 11:46:47.704'),('cmycxgxxl001htqfsod9s2sgz','cmyb5l4v00038tqvkqgdhrexl','97c72c864f334608490dc167039c0a5725dc9ff7ffa54fa798ca2892f4ddd082','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:47:01.448','2027-01-01 11:47:08.452','2027-01-01 11:47:01.449'),('cmycxh85w001ptqfs988idgrp','cmyb5l4v00038tqvkqgdhrexl','6cd7f5ab78b9f8ea52bb5303e8550f19a77be9c85b3a95a30d54e1e1fa5c8783','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:47:14.707','2027-01-01 11:47:20.260','2027-01-01 11:47:14.708'),('cmycxhhhu001ytqfsbj9bnxwr','cmyb5l4v00038tqvkqgdhrexl','d2f588b202800530eb08f1633486cf30bbc33c0c560f4c99bf161a6f070139ae','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:47:26.802','2027-01-01 11:47:31.655','2027-01-01 11:47:26.803'),('cmycxhq5m0026tqfslr84026p','cmyb5l4v00038tqvkqgdhrexl','52d8ad50c714a7787c7455ad9feb2bd3ff4209a22b73656da21890120731fdbc','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:47:38.025','2027-01-01 11:47:56.595','2027-01-01 11:47:38.026'),('cmycxif99002ktqfsw6rn0kmg','cmyb5l4v00038tqvkqgdhrexl','858f0852d8f34c4cbf8d196c295ceefad3a1090d4b71c0cd2ba9fc3838236130','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:48:10.556','2027-01-01 11:48:15.713','2027-01-01 11:48:10.557'),('cmycxip2v002stqfs6k1eoki0','cmyb5l4v00038tqvkqgdhrexl','651644e782523b8a846ad72a3b1d1c8d89e9b599ff104d8e8eb4efe37c692893','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:48:23.287','2027-01-01 11:48:26.768','2027-01-01 11:48:23.288'),('cmycxox7c0001tqhwqb74wp6v','cmyb5l4v00038tqvkqgdhrexl','ee980af2fca5b53b2a231298da5e282aaaef9eeee56bbfb3e3ae7a0385f6a9a2','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:53:13.750',NULL,'2027-01-01 11:53:13.752'),('cmycxrryy0003tqhwnlap8tz8','cmyb5l4v00038tqvkqgdhrexl','b9be72dffd789b5f7b79ccfd41c5b2d642c2cb2410b7e6e99c1235b6ba7a2d9a','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 11:55:26.936','2027-01-01 12:18:49.993','2027-01-01 11:55:26.939'),('cmycy7lrv0001tq10cp70h1fe','cmyb5l4v00038tqvkqgdhrexl','cdd92897bb8feb4f165c6dfb42fbe8dc7322c8038c34822ec4e6eff745a7950f','SUPER_ADMIN','node','::1','2027-01-15 12:07:45.402',NULL,'2027-01-01 12:07:45.403'),('cmycy7lw80003tq10c6abhjoh','cmyb5l4v00038tqvkqgdhrexl','a66d7fa2622c56418d89ba2d8ee543255962ac758ae27ef2343ba28e1d4b00a7','SUPER_ADMIN','node','::1','2027-01-15 12:07:45.558',NULL,'2027-01-01 12:07:45.560'),('cmycy7m030005tq10sitpsnsc','cmyb5l4vk003dtqvku7qtijpv','3877b1d560b0466830bb109d5d17b73e796786e775c52056e2136a2774c5b7d5','PARENT','node','::1','2027-01-15 12:07:45.698',NULL,'2027-01-01 12:07:45.700'),('cmycy7o6a0007tq107zfegfbp','cmyb5l4v00038tqvkqgdhrexl','80ba6ec99f8a207ef1f49528b88c4d30507d9304b05c4672cf8aac44089f3d3d','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 12:07:48.513',NULL,'2027-01-01 12:07:48.514'),('cmycy9mmq0001tq2sz1hhs8zl','cmyb5l4v00038tqvkqgdhrexl','285445608c3a866dc088e106584ca8a44a7db94a9612218a578667f72fa7aa2b','SUPER_ADMIN','node','::1','2027-01-15 12:09:19.824',NULL,'2027-01-01 12:09:19.825'),('cmycy9mt10003tq2s3htv0sbd','cmyb5l4v00038tqvkqgdhrexl','6a33cea258828af642bb5acf760fc31b654b7c9832fd378a675f209d4a724119','SUPER_ADMIN','node','::1','2027-01-15 12:09:20.052',NULL,'2027-01-01 12:09:20.053'),('cmycy9mys0005tq2s9p8fpuz4','cmyb5l4vk003dtqvku7qtijpv','79184446896901a9c15b24d086b6eaa2ebe21b0ce01c3e8d076bc039c7f02c38','PARENT','node','::1','2027-01-15 12:09:20.259',NULL,'2027-01-01 12:09:20.261'),('cmycy9q8t0007tq2soce6qti8','cmyb5l4v00038tqvkqgdhrexl','fbf8b73f112daf402ac6e440022795f9efe9eeb2f67592956eebbe3f9f77d8aa','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 12:09:24.508',NULL,'2027-01-01 12:09:24.509'),('cmycylule0009tq2s40z1nopr','cmyb5l4v00038tqvkqgdhrexl','86fd4d62195099b8f3f4bab15f4976c2a39a8aafdf5f754c48282e2d8e93e549','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 12:18:50.017','2027-01-01 12:47:57.545','2027-01-01 12:18:50.018'),('cmycznb0k000btq2sovi7uf3f','cmyb5l4v00038tqvkqgdhrexl','065f401306bee93e64f4d87396884d10e5c8508d75b23e3c2945a52bca063cda','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 12:47:57.571',NULL,'2027-01-01 12:47:57.573'),('cmyczwbl80001tqk4tb7n11p6','cmyb5l4v00038tqvkqgdhrexl','51f5a8b9608833a00682d67ee3835806d5ec0b79871124747421cbb586477d63','SUPER_ADMIN','node','::1','2027-01-15 12:54:58.219',NULL,'2027-01-01 12:54:58.220'),('cmyczweyj0003tqk4cb885z6t','cmyb5l4v00038tqvkqgdhrexl','906c17921d215edc24998fc26ef3e88fcdd8625136d683de1be19b23058a4464','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 12:55:02.587',NULL,'2027-01-01 12:55:02.588'),('cmyczxhk00005tqk4xyyx4lck','cmyb5l4v00038tqvkqgdhrexl','8125d6a4a6a3ed4d8a1bdfd14192c287f9d60d7eb4fcb30205d9e41e95119368','SUPER_ADMIN','node','::1','2027-01-15 12:55:52.606',NULL,'2027-01-01 12:55:52.608'),('cmyczxj3z0007tqk44d8499d0','cmyb5l4v00038tqvkqgdhrexl','fe03d7135807e4bf4c1c9c70d45a091b7cd4bba0b4f2622916bd3295a07bbcbc','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36','::1','2027-01-15 12:55:54.622',NULL,'2027-01-01 12:55:54.624'),('cmyczyru80009tqk4dtxxuo2l','cmyb5l4v00038tqvkqgdhrexl','398cf34de6c5f9c77cd54ff42da71d7682cf897c7718224d586777a0ab1feaa0','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','::1','2027-01-15 12:56:52.590',NULL,'2027-01-01 12:56:52.592'),('cmyd042nq000btqk4i66699ec','cmyb5l4v00038tqvkqgdhrexl','9ce79df4850ff389bf755e4df1d204e518703cd36dfc24749f5ab0f4b5255dec','SUPER_ADMIN','node','::1','2027-01-15 13:00:59.893',NULL,'2027-01-01 13:00:59.895'),('cmyd0qw3t0001tqe03vnr6zf0','cmyb5l4v00038tqvkqgdhrexl','0883cbef4db22f21f53b495bf49b9cae44f4971c48064274a0d2aaaf63ebfd83','SUPER_ADMIN','node','::1','2027-01-15 13:18:44.488',NULL,'2027-01-01 13:18:44.489'),('cmyd102ti0001tqa8upd40eez','cmyb5l4v00038tqvkqgdhrexl','52aa7c2c1d035e84f113e094c0d452b4f8533c720da43fa5107d9dbc859868b1','SUPER_ADMIN','node','::1','2027-01-15 13:25:53.092',NULL,'2027-01-01 13:25:53.094'),('cmyd1dqli0001tqw47chqaxea','cmyb5l4v00038tqvkqgdhrexl','7b5ec48846692f1f744193e5c70748e311d36a7e7623277a2af51226eade4661','SUPER_ADMIN','node','::1','2027-01-15 13:36:30.437',NULL,'2027-01-01 13:36:30.438'),('cmyd1dqzj000ltqw4xhtv031e','cmyb5l4vk003dtqvku7qtijpv','374434e65141f65879ab7594a9ad84fc0392e4c6ee8e701ece10787f53cf9c7e','PARENT','node','::1','2027-01-15 13:36:30.943',NULL,'2027-01-01 13:36:30.944'),('cmyd1dye5000ttqw4dlshmdcy','cmyb5l4v00038tqvkqgdhrexl','5e9a67f6e3e96b2183aa7eec7138feb905910fa2ff6484037a7e494b9e6ade07','SUPER_ADMIN','node','::1','2027-01-15 13:36:40.540',NULL,'2027-01-01 13:36:40.541'),('cmyd1dyr6001dtqw4e2t7r9by','cmyb5l4vk003dtqvku7qtijpv','6ed7c76a33c2db0b419a82f27d993a6f3b59b9a2289bb4d3d11a6f79c72f42f8','PARENT','node','::1','2027-01-15 13:36:41.009',NULL,'2027-01-01 13:36:41.010'),('cmyd1dz0t001ltqw4bbrw8un6','cmyb5lf6g0005tqhg09yabnul','79684920c0ccb54e664ff3e833a223c3330416c8feaae837060e439da0f809e7','STUDENT','node','::1','2027-01-15 13:36:41.356',NULL,'2027-01-01 13:36:41.357'),('cmyd1dz4b001ntqw4kpke2ii8','cmyb5wp4c003ftq94mzc8oank','a14704959073fc63062b60156ede6ecc3d6794f891d70d4cf8925bc991a42e4b','CLASS_TEACHER','node','::1','2027-01-15 13:36:41.482',NULL,'2027-01-01 13:36:41.483'),('cmyd1egm5001ptqw4uyy95p3j','cmyb5l4v00038tqvkqgdhrexl','224d3ff8a0a24e785e28277294798d847af774723d04ab3968bec63d0ec2a0b9','SUPER_ADMIN','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.7977.167 Safari/537.36 Antigravity/2.43.1','::1','2027-01-15 13:37:04.157',NULL,'2027-01-01 13:37:04.158'),('cmyd1lg1l0001tq10wtqzzk0x','cmyb5l4v00038tqvkqgdhrexl','5355042c03c0dda29e7edc2737d9644bf12d96f03a26ec3471ab716f44437795','SUPER_ADMIN','node','::1','2027-01-15 13:42:30.008',NULL,'2027-01-01 13:42:30.010'),('cmyd1lg4x0003tq10o31xl5l4','cmybcp5kg005rtqlcji76d3dv','e4ea36eda45ea36dcdc840b4ea90fe4d08e28c464af4dacee104d111ef73da07','PRINCIPAL','node','::1','2027-01-15 13:42:30.128',NULL,'2027-01-01 13:42:30.129'),('cmyd1lg7z0005tq107vq8p1nq','cmyb5l4vk003dtqvku7qtijpv','8242cab3837c2fcb4a13a46b7d3c4b85e7030c7160d5cf95d6e594592d865350','PARENT','node','::1','2027-01-15 13:42:30.239',NULL,'2027-01-01 13:42:30.240'),('cmyd1lgay0007tq10bwwyji2l','cmybf9hb3007ptqg0n5l3z3ky','900ca768b8125786170bb3bfd1811d3dece98a9aa9f9f35bedf811d731914b3d','PARENT','node','::1','2027-01-15 13:42:30.346',NULL,'2027-01-01 13:42:30.347'),('cmyd1lgdg0009tq10h7xipmdl','cmyb5lf6g0005tqhg09yabnul','eab03afb65459c3925aa485920c5bfdbaa0d8eda15857fa5ff27a0a2e3264231','STUDENT','node','::1','2027-01-15 13:42:30.435',NULL,'2027-01-01 13:42:30.436');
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
INSERT INTO `roles` VALUES ('cmyb5l3ir002etqvk6ze3aqp0','SUPER_ADMIN','Super Admin / Owner','সুপার অ্যাডমিন / মালিক','Full control over school system, RBAC, finance, and audit logs.','/portal/admin',1,1,'2026-12-31 05:58:39.891','2027-01-01 06:19:45.516'),('cmyb5l3tt002ftqvk1n96sxkj','PRINCIPAL','Principal / Head Teacher','অধ্যক্ষ / প্রধান শিক্ষক','Academic oversight, exam publishing, leave/waiver/TC approvals.','/portal/admin',1,1,'2026-12-31 05:58:40.289','2027-01-01 06:19:45.633'),('cmyb5l41o002gtqvkyn07c17z','VERSION_COORDINATOR','Version Coordinator','ভার্সন কো-অর্ডিনেটর','Manages assigned version (Bangla or English).','/portal/admin/academics',1,1,'2026-12-31 05:58:40.573','2027-01-01 06:19:45.689'),('cmyb5l44p002htqvkwg7kzzc6','SHIFT_IN_CHARGE','Shift In-Charge','শিফট ইন-চার্জ','Monitors routine and attendance of assigned shift.','/portal/admin/academics',1,1,'2026-12-31 05:58:40.681','2027-01-01 06:19:45.711'),('cmyb5l461002itqvk49a74k9s','OFFICE_CLERK','Admin / Admission Officer','অফিস ও ভর্তি কর্মকর্তা','Admissions, student profiles, parent link approvals, ID cards.','/portal/admin/students',1,1,'2026-12-31 05:58:40.729','2027-01-01 06:19:45.722'),('cmyb5l48g002jtqvkmy435wb4','EXAM_CONTROLLER','Exam Controller','পরীক্ষা নিয়ন্ত্রক','Exam setup, seat plan, admit cards, marks verification, tabulation.','/portal/exams',1,1,'2026-12-31 05:58:40.816','2027-01-01 06:19:45.745'),('cmyb5l4ab002ktqvk15qfpumv','ACCOUNTANT','Accountant / Cashier','হিসাবরক্ষক / ক্যাশিয়ার','Fee structures, billing, cash/MFS collection, receipts, cashbook.','/portal/fees',1,1,'2026-12-31 05:58:40.883','2027-01-01 06:19:45.759'),('cmyb5l4co002ltqvk06ij9dy4','HR_OFFICER','HR & Payroll Officer','এইচআর ও পেরোল কর্মকর্তা','Staff records, attendance, leave, salary and festival bonus drafts.','/portal/hr',1,1,'2026-12-31 05:58:40.968','2027-01-01 06:19:45.777'),('cmyb5l4du002mtqvkg0d9oomw','CLASS_TEACHER','Class Teacher','শ্রেণি শিক্ষক','Daily attendance, diary, remarks for assigned class/section.','/portal/teacher',1,1,'2026-12-31 05:58:41.011','2027-01-01 06:19:45.787'),('cmyb5l4gv002ntqvk7zvp8ney','SUBJECT_TEACHER','Subject Teacher','বিষয় শিক্ষক','Homework, study materials, and marks entry for assigned subjects.','/portal/teacher',1,1,'2026-12-31 05:58:41.119','2027-01-01 06:19:45.818'),('cmyb5l4il002otqvka84gzazf','GATE_SUPPORT_STAFF','Gate / Support Staff','গেট / সাপোর্ট স্টাফ','Read-only authorized pickup QR verification.','/portal/gate',1,1,'2026-12-31 05:58:41.182','2027-01-01 06:19:45.841'),('cmyb5l4j7002ptqvkkabz5y87','PARENT','Parent / Guardian','অভিভাবক','Access to verified children and student portal controls.','/portal/parent',1,1,'2026-12-31 05:58:41.203','2027-01-01 06:19:45.854'),('cmyb5l4l8002qtqvklrbpizbi','STUDENT','Student','শিক্ষার্থী','Age-appropriate, parent-controlled learning corner (Play–Class 5).','/portal/student',1,1,'2026-12-31 05:58:41.277','2027-01-01 06:19:45.890');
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
INSERT INTO `sections` VALUES ('cmyb5l36v000gtqvk8j0hbcnq','cmyb5l33x0000tqvkaj0eke7z','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35g0007tqvk6q8qijc4','Rose',25,'101',1,'2026-12-31 05:58:39.463'),('cmyb5l37b000itqvktxpg1f3j','cmyb5l33x0000tqvkaj0eke7z','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l36e000ctqvk7ahf8084','Shapla',35,'204',1,'2026-12-31 05:58:39.479'),('cmybf9gyf0065tqg0cxh2evzy','cmyb5l33x0000tqvkaj0eke7z','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35n0008tqvkudu5yg6m','Lily',28,'102',1,'2026-12-31 10:29:33.592'),('cmybf9gym0067tqg0y60rg95w','cmyb5l33x0000tqvkaj0eke7z','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35u0009tqvkotauchy3','Tulip',28,'103',1,'2026-12-31 10:29:33.598'),('cmybf9gyr0069tqg0x11cvfi9','cmyb5l33x0000tqvkaj0eke7z','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l361000atqvkkvva00kb','Padma',35,'201',1,'2026-12-31 10:29:33.604'),('cmybf9gyy006btqg09mfmfuy5','cmyb5l33x0000tqvkaj0eke7z','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l35a0006tqvkksxg0z18','cmyb5l36p000etqvk6e5p6wfs','Meghna',35,'302',1,'2026-12-31 10:29:33.611');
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
INSERT INTO `staff_leave_requests` VALUES ('cmybf9iia00odtqg0zmpwxsa0','cmybf9h7d006dtqg0s64t35cw','CASUAL','2027-01-05','2027-01-06','Family program in Sylhet','PENDING',NULL,NULL,NULL,'2026-12-31 10:29:35.602'),('cmybf9iia00oetqg0g5w1oa9r','cmybf9h980071tqg00t0ii1pc','SICK','2026-12-22','2026-12-23','Viral fever recovery','APPROVED','Get well soon. Substitute assigned.','cmyb5l4v00038tqvkqgdhrexl','2026-12-21 00:00:00.000','2026-12-31 10:29:35.602');
/*!40000 ALTER TABLE `staff_leave_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `staff_profiles`
--

DROP TABLE IF EXISTS `staff_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `staff_profiles` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `userId` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `employeeCode` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `designation` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `department` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `joiningDate` date DEFAULT NULL,
  `qualification` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nid` varchar(25) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bloodGroup` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `emergencyContact` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `presentAddress` text COLLATE utf8mb4_unicode_ci,
  `permanentAddress` text COLLATE utf8mb4_unicode_ci,
  `signatureUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bio` text COLLATE utf8mb4_unicode_ci,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `staff_profiles_userId_key` (`userId`),
  UNIQUE KEY `staff_profiles_employeeCode_key` (`employeeCode`),
  CONSTRAINT `staff_profiles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `staff_profiles`
--

LOCK TABLES `staff_profiles` WRITE;
/*!40000 ALTER TABLE `staff_profiles` DISABLE KEYS */;
INSERT INTO `staff_profiles` VALUES ('cmyd1dqnc0003tqw4uobsrvag','cmyb5l4v00038tqvkqgdhrexl',NULL,NULL,NULL,NULL,'M.Sc. in Education Management',NULL,'O+',NULL,'Uttara Sector 7, Dhaka',NULL,NULL,NULL,'2027-01-01 13:36:30.504','2027-01-01 13:36:40.596'),('cmyd1dqug0009tqw489pmx1eg','cmybcp5kg005rtqlcji76d3dv','AIS-EMP-001','Principal','Administration','2020-01-01',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2027-01-01 13:36:30.760','2027-01-01 13:42:30.929'),('cmyd1dqvv000htqw4nlvu0pp1','cmyb5wp4c003ftq94mzc8oank','AIS-TCH-001','Class Teacher','Bangla Version','2022-03-01',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'2027-01-01 13:36:30.811','2027-01-01 13:36:40.881');
/*!40000 ALTER TABLE `staff_profiles` ENABLE KEYS */;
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
  KEY `student_attendances_date_status_idx` (`date`,`status`),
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
INSERT INTO `student_attendances` VALUES ('cmyb9t9ym0059tq6w95kglmv2','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 07:56:59.950','2026-12-31 07:56:59.950'),('cmyb9t9ys005btq6w83pnof8o','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l36v000gtqvk8j0hbcnq','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 07:56:59.956','2026-12-31 07:56:59.956'),('cmybf9hqk00dqtqg0k7snad2b','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.604','2026-12-31 10:29:34.604'),('cmybf9hqp00dstqg033emz2y2','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.610','2026-12-31 10:29:34.610'),('cmybf9hqu00dutqg02lhwrbdj','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.614','2026-12-31 10:29:34.614'),('cmybf9hqz00dwtqg0xecp7qwf','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.619','2026-12-31 10:29:34.619'),('cmybf9hr700e0tqg0npeb28wl','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l36v000gtqvk8j0hbcnq','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.627','2026-12-31 10:29:34.627'),('cmybf9hrb00e2tqg0jx7tws1h','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l36v000gtqvk8j0hbcnq','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.631','2026-12-31 10:29:34.631'),('cmybf9hrf00e4tqg0wxaoiv9c','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l36v000gtqvk8j0hbcnq','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.636','2026-12-31 10:29:34.636'),('cmybf9hrm00e6tqg08dkj1tnc','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l36v000gtqvk8j0hbcnq','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.643','2026-12-31 10:29:34.643'),('cmybf9hrv00eatqg05d1klyzy','cmybf9hf20091tqg08r2k63v3','cmyb5l36v000gtqvk8j0hbcnq','2026-12-27','LEAVE','Sick leave note submitted','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.651','2026-12-31 10:29:34.651'),('cmybf9hs100ectqg0t7i99sn2','cmybf9hf20091tqg08r2k63v3','cmyb5l36v000gtqvk8j0hbcnq','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.658','2026-12-31 10:29:34.658'),('cmybf9hs800eetqg0o1s01olk','cmybf9hf20091tqg08r2k63v3','cmyb5l36v000gtqvk8j0hbcnq','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.665','2026-12-31 10:29:34.665'),('cmybf9hsf00egtqg0mel2m45t','cmybf9hf20091tqg08r2k63v3','cmyb5l36v000gtqvk8j0hbcnq','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.671','2026-12-31 10:29:34.671'),('cmybf9hsl00eitqg0fbxuz66z','cmybf9hf20091tqg08r2k63v3','cmyb5l36v000gtqvk8j0hbcnq','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.677','2026-12-31 10:29:34.677'),('cmybf9hsq00ektqg0tueory6r','cmybf9hfw0099tqg0nb962h2y','cmyb5l36v000gtqvk8j0hbcnq','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.682','2026-12-31 10:29:34.682'),('cmybf9hsx00emtqg05nfnrh6u','cmybf9hfw0099tqg0nb962h2y','cmyb5l36v000gtqvk8j0hbcnq','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.689','2026-12-31 10:29:34.689'),('cmybf9ht200eotqg0xet5f2f1','cmybf9hfw0099tqg0nb962h2y','cmyb5l36v000gtqvk8j0hbcnq','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.694','2026-12-31 10:29:34.694'),('cmybf9ht700eqtqg0pjkqk1me','cmybf9hfw0099tqg0nb962h2y','cmyb5l36v000gtqvk8j0hbcnq','2026-12-30','LATE','Traffic jam at Uttara','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.700','2026-12-31 10:29:34.700'),('cmybf9htd00estqg0yidgvqm4','cmybf9hfw0099tqg0nb962h2y','cmyb5l36v000gtqvk8j0hbcnq','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.705','2026-12-31 10:29:34.705'),('cmybf9htj00eutqg06abbfk8s','cmybf9hgq009htqg01j288fym','cmybf9gyf0065tqg0cxh2evzy','2026-12-27','ABSENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.711','2026-12-31 10:29:34.711'),('cmybf9hto00ewtqg092xgjrr7','cmybf9hgq009htqg01j288fym','cmybf9gyf0065tqg0cxh2evzy','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.716','2026-12-31 10:29:34.716'),('cmybf9htu00eytqg0pntevk64','cmybf9hgq009htqg01j288fym','cmybf9gyf0065tqg0cxh2evzy','2026-12-29','LEAVE','Sick leave note submitted','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.722','2026-12-31 10:29:34.722'),('cmybf9hu000f0tqg0jwlaobdl','cmybf9hgq009htqg01j288fym','cmybf9gyf0065tqg0cxh2evzy','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.728','2026-12-31 10:29:34.728'),('cmybf9hu600f2tqg0tuwybn0p','cmybf9hgq009htqg01j288fym','cmybf9gyf0065tqg0cxh2evzy','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.734','2026-12-31 10:29:34.734'),('cmybf9hub00f4tqg0hrr33emv','cmybf9hhi009ptqg0mp8e3zht','cmybf9gyf0065tqg0cxh2evzy','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.739','2026-12-31 10:29:34.739'),('cmybf9huh00f6tqg0owzk85s6','cmybf9hhi009ptqg0mp8e3zht','cmybf9gyf0065tqg0cxh2evzy','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.745','2026-12-31 10:29:34.745'),('cmybf9hun00f8tqg0gu9m3thl','cmybf9hhi009ptqg0mp8e3zht','cmybf9gyf0065tqg0cxh2evzy','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.751','2026-12-31 10:29:34.751'),('cmybf9hus00fatqg0syxvce1h','cmybf9hhi009ptqg0mp8e3zht','cmybf9gyf0065tqg0cxh2evzy','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.757','2026-12-31 10:29:34.757'),('cmybf9huz00fctqg0nrsk6cjh','cmybf9hhi009ptqg0mp8e3zht','cmybf9gyf0065tqg0cxh2evzy','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.763','2026-12-31 10:29:34.763'),('cmybf9hv400fetqg01llkuey2','cmybf9hi5009xtqg0zy6h9e1d','cmybf9gyf0065tqg0cxh2evzy','2026-12-27','LATE','Traffic jam at Uttara','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.768','2026-12-31 10:29:34.768'),('cmybf9hv900fgtqg080unib08','cmybf9hi5009xtqg0zy6h9e1d','cmybf9gyf0065tqg0cxh2evzy','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.773','2026-12-31 10:29:34.773'),('cmybf9hvg00fitqg01foj257t','cmybf9hi5009xtqg0zy6h9e1d','cmybf9gyf0065tqg0cxh2evzy','2026-12-29','ABSENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.780','2026-12-31 10:29:34.780'),('cmybf9hvl00fktqg0cg9bsb9u','cmybf9hi5009xtqg0zy6h9e1d','cmybf9gyf0065tqg0cxh2evzy','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.785','2026-12-31 10:29:34.785'),('cmybf9hvr00fmtqg01a9rdmxr','cmybf9hi5009xtqg0zy6h9e1d','cmybf9gyf0065tqg0cxh2evzy','2026-12-31','LEAVE','Sick leave note submitted','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.791','2026-12-31 10:29:34.791'),('cmybf9hvw00fotqg0crzwsr7u','cmybf9hiu00a5tqg0ndqa3m8r','cmybf9gym0067tqg0y60rg95w','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.797','2026-12-31 10:29:34.797'),('cmybf9hw100fqtqg0gyfl8llf','cmybf9hiu00a5tqg0ndqa3m8r','cmybf9gym0067tqg0y60rg95w','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.802','2026-12-31 10:29:34.802'),('cmybf9hw700fstqg0jurtwy95','cmybf9hiu00a5tqg0ndqa3m8r','cmybf9gym0067tqg0y60rg95w','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.807','2026-12-31 10:29:34.807'),('cmybf9hwd00futqg0sp6cfrmm','cmybf9hiu00a5tqg0ndqa3m8r','cmybf9gym0067tqg0y60rg95w','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.813','2026-12-31 10:29:34.813'),('cmybf9hwj00fwtqg0ysyez9wk','cmybf9hiu00a5tqg0ndqa3m8r','cmybf9gym0067tqg0y60rg95w','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.819','2026-12-31 10:29:34.819'),('cmybf9hwp00fytqg0u44jvtnj','cmybf9hji00adtqg045mhifhb','cmybf9gym0067tqg0y60rg95w','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.825','2026-12-31 10:29:34.825'),('cmybf9hwu00g0tqg0fy547enx','cmybf9hji00adtqg045mhifhb','cmybf9gym0067tqg0y60rg95w','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.830','2026-12-31 10:29:34.830'),('cmybf9hx000g2tqg09bbxqgri','cmybf9hji00adtqg045mhifhb','cmybf9gym0067tqg0y60rg95w','2026-12-29','LATE','Traffic jam at Uttara','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.836','2026-12-31 10:29:34.836'),('cmybf9hx500g4tqg04guhmhg7','cmybf9hji00adtqg045mhifhb','cmybf9gym0067tqg0y60rg95w','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.841','2026-12-31 10:29:34.841'),('cmybf9hxb00g6tqg0dpug6kxp','cmybf9hji00adtqg045mhifhb','cmybf9gym0067tqg0y60rg95w','2026-12-31','ABSENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.847','2026-12-31 10:29:34.847'),('cmybf9hxg00g8tqg0fla391cw','cmybf9hk800altqg0g30fx67r','cmybf9gym0067tqg0y60rg95w','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.853','2026-12-31 10:29:34.853'),('cmybf9hxm00gatqg0kuvh5qb7','cmybf9hk800altqg0g30fx67r','cmybf9gym0067tqg0y60rg95w','2026-12-28','LEAVE','Sick leave note submitted','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.859','2026-12-31 10:29:34.859'),('cmybf9hxr00gctqg0bjuq6z16','cmybf9hk800altqg0g30fx67r','cmybf9gym0067tqg0y60rg95w','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.864','2026-12-31 10:29:34.864'),('cmybf9hxx00getqg04qnrs7xd','cmybf9hk800altqg0g30fx67r','cmybf9gym0067tqg0y60rg95w','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.869','2026-12-31 10:29:34.869'),('cmybf9hy200ggtqg057dcs6qq','cmybf9hk800altqg0g30fx67r','cmybf9gym0067tqg0y60rg95w','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.874','2026-12-31 10:29:34.874'),('cmybf9hy700gitqg0tpme3a30','cmybf9hkt00attqg0sqv19mb0','cmybf9gyr0069tqg0x11cvfi9','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.880','2026-12-31 10:29:34.880'),('cmybf9hyd00gktqg0t388kw9b','cmybf9hkt00attqg0sqv19mb0','cmybf9gyr0069tqg0x11cvfi9','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.885','2026-12-31 10:29:34.885'),('cmybf9hyj00gmtqg0qsdlq0hm','cmybf9hkt00attqg0sqv19mb0','cmybf9gyr0069tqg0x11cvfi9','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.891','2026-12-31 10:29:34.891'),('cmybf9hyo00gotqg0uz52o0kx','cmybf9hkt00attqg0sqv19mb0','cmybf9gyr0069tqg0x11cvfi9','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.897','2026-12-31 10:29:34.897'),('cmybf9hyu00gqtqg01z5cmskr','cmybf9hkt00attqg0sqv19mb0','cmybf9gyr0069tqg0x11cvfi9','2026-12-31','LATE','Traffic jam at Uttara','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.902','2026-12-31 10:29:34.902'),('cmybf9hyz00gstqg0587cybe4','cmybf9hle00b1tqg0gick1lw5','cmybf9gyr0069tqg0x11cvfi9','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.907','2026-12-31 10:29:34.907'),('cmybf9hz400gutqg0vldmypsu','cmybf9hle00b1tqg0gick1lw5','cmybf9gyr0069tqg0x11cvfi9','2026-12-28','ABSENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.912','2026-12-31 10:29:34.912'),('cmybf9hz900gwtqg0k0elqlxp','cmybf9hle00b1tqg0gick1lw5','cmybf9gyr0069tqg0x11cvfi9','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.918','2026-12-31 10:29:34.918'),('cmybf9hzf00gytqg0x78tz3rt','cmybf9hle00b1tqg0gick1lw5','cmybf9gyr0069tqg0x11cvfi9','2026-12-30','LEAVE','Sick leave note submitted','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.923','2026-12-31 10:29:34.923'),('cmybf9hzk00h0tqg0hepoyig1','cmybf9hle00b1tqg0gick1lw5','cmybf9gyr0069tqg0x11cvfi9','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.928','2026-12-31 10:29:34.928'),('cmybf9hzq00h2tqg0ii6fcxjd','cmybf9hm000b9tqg0zscjt41q','cmybf9gyr0069tqg0x11cvfi9','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.934','2026-12-31 10:29:34.934'),('cmybf9hzw00h4tqg0nv3wdngd','cmybf9hm000b9tqg0zscjt41q','cmybf9gyr0069tqg0x11cvfi9','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.940','2026-12-31 10:29:34.940'),('cmybf9i0100h6tqg0sen9386m','cmybf9hm000b9tqg0zscjt41q','cmybf9gyr0069tqg0x11cvfi9','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.945','2026-12-31 10:29:34.945'),('cmybf9i0600h8tqg0jxxhrwrt','cmybf9hm000b9tqg0zscjt41q','cmybf9gyr0069tqg0x11cvfi9','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.950','2026-12-31 10:29:34.950'),('cmybf9i0b00hatqg0g9cvp6cw','cmybf9hm000b9tqg0zscjt41q','cmybf9gyr0069tqg0x11cvfi9','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.955','2026-12-31 10:29:34.955'),('cmybf9i0g00hctqg061yx4nxc','cmybf9hml00bhtqg0zkwk3d2q','cmyb5l37b000itqvktxpg1f3j','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.960','2026-12-31 10:29:34.960'),('cmybf9i0k00hetqg0ojtc9xfy','cmybf9hml00bhtqg0zkwk3d2q','cmyb5l37b000itqvktxpg1f3j','2026-12-28','LATE','Traffic jam at Uttara','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.965','2026-12-31 10:29:34.965'),('cmybf9i0p00hgtqg0be7sryn7','cmybf9hml00bhtqg0zkwk3d2q','cmyb5l37b000itqvktxpg1f3j','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.969','2026-12-31 10:29:34.969'),('cmybf9i0v00hitqg0qqwxfrhh','cmybf9hml00bhtqg0zkwk3d2q','cmyb5l37b000itqvktxpg1f3j','2026-12-30','ABSENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.975','2026-12-31 10:29:34.975'),('cmybf9i1000hktqg03oz8425h','cmybf9hml00bhtqg0zkwk3d2q','cmyb5l37b000itqvktxpg1f3j','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.981','2026-12-31 10:29:34.981'),('cmybf9i1600hmtqg0qt9sra8h','cmybf9hn800bptqg04kleyb8w','cmyb5l37b000itqvktxpg1f3j','2026-12-27','LEAVE','Sick leave note submitted','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.986','2026-12-31 10:29:34.986'),('cmybf9i1b00hotqg0sumvylnx','cmybf9hn800bptqg04kleyb8w','cmyb5l37b000itqvktxpg1f3j','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.991','2026-12-31 10:29:34.991'),('cmybf9i1g00hqtqg0s6swb2y7','cmybf9hn800bptqg04kleyb8w','cmyb5l37b000itqvktxpg1f3j','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:34.996','2026-12-31 10:29:34.996'),('cmybf9i1m00hstqg0zmg43e5z','cmybf9hn800bptqg04kleyb8w','cmyb5l37b000itqvktxpg1f3j','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.002','2026-12-31 10:29:35.002'),('cmybf9i1t00hutqg0i77uozi5','cmybf9hn800bptqg04kleyb8w','cmyb5l37b000itqvktxpg1f3j','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.009','2026-12-31 10:29:35.009'),('cmybf9i1z00hwtqg0on67cgix','cmybf9hnx00bxtqg0bvi1oqi6','cmybf9gyy006btqg09mfmfuy5','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.015','2026-12-31 10:29:35.015'),('cmybf9i2400hytqg0b98rf6r2','cmybf9hnx00bxtqg0bvi1oqi6','cmybf9gyy006btqg09mfmfuy5','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.020','2026-12-31 10:29:35.020'),('cmybf9i2a00i0tqg05d2ot9qw','cmybf9hnx00bxtqg0bvi1oqi6','cmybf9gyy006btqg09mfmfuy5','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.026','2026-12-31 10:29:35.026'),('cmybf9i2f00i2tqg0fb4wruf3','cmybf9hnx00bxtqg0bvi1oqi6','cmybf9gyy006btqg09mfmfuy5','2026-12-30','LATE','Traffic jam at Uttara','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.031','2026-12-31 10:29:35.031'),('cmybf9i2j00i4tqg00y41jpzx','cmybf9hnx00bxtqg0bvi1oqi6','cmybf9gyy006btqg09mfmfuy5','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.035','2026-12-31 10:29:35.035'),('cmybf9i2n00i6tqg05tu6ckbn','cmybf9hok00c5tqg0kmz00a9y','cmybf9gyy006btqg09mfmfuy5','2026-12-27','ABSENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.039','2026-12-31 10:29:35.039'),('cmybf9i2r00i8tqg0rijl0mes','cmybf9hok00c5tqg0kmz00a9y','cmybf9gyy006btqg09mfmfuy5','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.044','2026-12-31 10:29:35.044'),('cmybf9i2w00iatqg0ird7hi4r','cmybf9hok00c5tqg0kmz00a9y','cmybf9gyy006btqg09mfmfuy5','2026-12-29','LEAVE','Sick leave note submitted','cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.048','2026-12-31 10:29:35.048'),('cmybf9i3000ictqg05zxp0rfa','cmybf9hok00c5tqg0kmz00a9y','cmybf9gyy006btqg09mfmfuy5','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.052','2026-12-31 10:29:35.052'),('cmybf9i3500ietqg0c1vnhz2w','cmybf9hok00c5tqg0kmz00a9y','cmybf9gyy006btqg09mfmfuy5','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.057','2026-12-31 10:29:35.057'),('cmybf9i3a00igtqg0n33x4j5f','cmybf9hp700cdtqg0hzbpo7mm','cmybf9gyy006btqg09mfmfuy5','2026-12-27','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.062','2026-12-31 10:29:35.062'),('cmybf9i3j00iitqg0cfqy27b5','cmybf9hp700cdtqg0hzbpo7mm','cmybf9gyy006btqg09mfmfuy5','2026-12-28','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.071','2026-12-31 10:29:35.071'),('cmybf9i3o00iktqg0hc0kyx6e','cmybf9hp700cdtqg0hzbpo7mm','cmybf9gyy006btqg09mfmfuy5','2026-12-29','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.076','2026-12-31 10:29:35.076'),('cmybf9i3s00imtqg0wftupkb0','cmybf9hp700cdtqg0hzbpo7mm','cmybf9gyy006btqg09mfmfuy5','2026-12-30','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.080','2026-12-31 10:29:35.080'),('cmybf9i3w00iotqg0z0gb8e2z','cmybf9hp700cdtqg0hzbpo7mm','cmybf9gyy006btqg09mfmfuy5','2026-12-31','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2026-12-31 10:29:35.084','2026-12-31 10:29:35.084'),('cmycls3o9005ntq08klwp21e3','cmyb5l4wv003ntqvkz42nykzn','cmyb5l37b000itqvktxpg1f3j','2027-01-01','PRESENT',NULL,'cmyb5wp4c003ftq94mzc8oank','2027-01-01 06:19:46.713','2027-01-01 06:19:46.713'),('cmycls3ot005ptq08ps2mdger','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l36v000gtqvk8j0hbcnq','2027-01-01','PRESENT',NULL,'cmyb5l4v00038tqvkqgdhrexl','2027-01-01 06:19:46.734','2027-01-01 09:59:11.961'),('cmyctma1n000otqbw1nnabn0z','cmycrrol30009tqnol5xw87hb','cmyb5l36v000gtqvk8j0hbcnq','2027-01-01','ABSENT',NULL,'cmyb5l4v00038tqvkqgdhrexl','2027-01-01 09:59:11.961','2027-01-01 09:59:11.961'),('cmyctma1o000qtqbw3hs2ilw6','cmybf9hf20091tqg08r2k63v3','cmyb5l36v000gtqvk8j0hbcnq','2027-01-01','LATE',NULL,'cmyb5l4v00038tqvkqgdhrexl','2027-01-01 09:59:11.961','2027-01-01 09:59:11.961'),('cmyctma1p000stqbw4306sg66','cmybf9hfw0099tqg0nb962h2y','cmyb5l36v000gtqvk8j0hbcnq','2027-01-01','PRESENT',NULL,'cmyb5l4v00038tqvkqgdhrexl','2027-01-01 09:59:11.961','2027-01-01 09:59:11.961');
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
  KEY `student_enrollments_sectionId_status_idx` (`sectionId`,`status`),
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
INSERT INTO `student_enrollments` VALUES ('cmyb5l4wf003ltqvkgxq7qfqj','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l34d0002tqvktz3oscsz','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35g0007tqvk6q8qijc4','cmyb5l36v000gtqvk8j0hbcnq',1,'ACTIVE','2026-12-31 05:58:41.679','2026-12-31 05:58:41.679'),('cmyb5l4x1003ptqvko9l3f4vl','cmyb5l4wv003ntqvkz42nykzn','cmyb5l34d0002tqvktz3oscsz','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l36e000ctqvk7ahf8084','cmyb5l37b000itqvktxpg1f3j',5,'ACTIVE','2026-12-31 05:58:41.701','2026-12-31 05:58:41.701'),('cmybf9hf90093tqg0nxl1pcqq','cmybf9hf20091tqg08r2k63v3','cmyb5l34d0002tqvktz3oscsz','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35g0007tqvk6q8qijc4','cmyb5l36v000gtqvk8j0hbcnq',2,'ACTIVE','2026-12-31 10:29:34.197','2026-12-31 10:29:34.197'),('cmybf9hg2009btqg094c3lb9w','cmybf9hfw0099tqg0nb962h2y','cmyb5l34d0002tqvktz3oscsz','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35g0007tqvk6q8qijc4','cmyb5l36v000gtqvk8j0hbcnq',3,'ACTIVE','2026-12-31 10:29:34.227','2026-12-31 10:29:34.227'),('cmybf9hgx009jtqg0xfe8myim','cmybf9hgq009htqg01j288fym','cmyb5l34d0002tqvktz3oscsz','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35n0008tqvkudu5yg6m','cmybf9gyf0065tqg0cxh2evzy',1,'ACTIVE','2026-12-31 10:29:34.257','2026-12-31 10:29:34.257'),('cmybf9hhn009rtqg05t4tlhjr','cmybf9hhi009ptqg0mp8e3zht','cmyb5l34d0002tqvktz3oscsz','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35n0008tqvkudu5yg6m','cmybf9gyf0065tqg0cxh2evzy',2,'ACTIVE','2026-12-31 10:29:34.283','2026-12-31 10:29:34.283'),('cmybf9hia009ztqg0jz3glplp','cmybf9hi5009xtqg0zy6h9e1d','cmyb5l34d0002tqvktz3oscsz','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35n0008tqvkudu5yg6m','cmybf9gyf0065tqg0cxh2evzy',3,'ACTIVE','2026-12-31 10:29:34.307','2026-12-31 10:29:34.307'),('cmybf9hiz00a7tqg0joy32vni','cmybf9hiu00a5tqg0ndqa3m8r','cmyb5l34d0002tqvktz3oscsz','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35u0009tqvkotauchy3','cmybf9gym0067tqg0y60rg95w',1,'ACTIVE','2026-12-31 10:29:34.331','2026-12-31 10:29:34.331'),('cmybf9hjp00aftqg0ajozkcf2','cmybf9hji00adtqg045mhifhb','cmyb5l34d0002tqvktz3oscsz','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35u0009tqvkotauchy3','cmybf9gym0067tqg0y60rg95w',2,'ACTIVE','2026-12-31 10:29:34.357','2026-12-31 10:29:34.357'),('cmybf9hkc00antqg0wj9fl5e7','cmybf9hk800altqg0g30fx67r','cmyb5l34d0002tqvktz3oscsz','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35u0009tqvkotauchy3','cmybf9gym0067tqg0y60rg95w',3,'ACTIVE','2026-12-31 10:29:34.380','2026-12-31 10:29:34.380'),('cmybf9hkx00avtqg0d06gtbel','cmybf9hkt00attqg0sqv19mb0','cmyb5l34d0002tqvktz3oscsz','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l361000atqvkkvva00kb','cmybf9gyr0069tqg0x11cvfi9',1,'ACTIVE','2026-12-31 10:29:34.401','2026-12-31 10:29:34.401'),('cmybf9hli00b3tqg0ez2kzpnz','cmybf9hle00b1tqg0gick1lw5','cmyb5l34d0002tqvktz3oscsz','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l361000atqvkkvva00kb','cmybf9gyr0069tqg0x11cvfi9',2,'ACTIVE','2026-12-31 10:29:34.423','2026-12-31 10:29:34.423'),('cmybf9hm400bbtqg0akvtau8r','cmybf9hm000b9tqg0zscjt41q','cmyb5l34d0002tqvktz3oscsz','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l361000atqvkkvva00kb','cmybf9gyr0069tqg0x11cvfi9',3,'ACTIVE','2026-12-31 10:29:34.444','2026-12-31 10:29:34.444'),('cmybf9hmq00bjtqg0gt1gbp1d','cmybf9hml00bhtqg0zkwk3d2q','cmyb5l34d0002tqvktz3oscsz','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l36e000ctqvk7ahf8084','cmyb5l37b000itqvktxpg1f3j',1,'ACTIVE','2026-12-31 10:29:34.466','2026-12-31 10:29:34.466'),('cmybf9hnd00brtqg0xwwle2ql','cmybf9hn800bptqg04kleyb8w','cmyb5l34d0002tqvktz3oscsz','cmyb5l34n0003tqvkmvgssgqc','cmyb5l3520005tqvkwm5fxbe5','cmyb5l36e000ctqvk7ahf8084','cmyb5l37b000itqvktxpg1f3j',2,'ACTIVE','2026-12-31 10:29:34.489','2026-12-31 10:29:34.489'),('cmybf9ho100bztqg00wk4qdz7','cmybf9hnx00bxtqg0bvi1oqi6','cmyb5l34d0002tqvktz3oscsz','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l35a0006tqvkksxg0z18','cmyb5l36p000etqvk6e5p6wfs','cmybf9gyy006btqg09mfmfuy5',1,'ACTIVE','2026-12-31 10:29:34.514','2026-12-31 10:29:34.514'),('cmybf9hop00c7tqg05me8n735','cmybf9hok00c5tqg0kmz00a9y','cmyb5l34d0002tqvktz3oscsz','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l35a0006tqvkksxg0z18','cmyb5l36p000etqvk6e5p6wfs','cmybf9gyy006btqg09mfmfuy5',2,'ACTIVE','2026-12-31 10:29:34.537','2026-12-31 10:29:34.537'),('cmybf9hpc00cftqg0qvnwztrl','cmybf9hp700cdtqg0hzbpo7mm','cmyb5l34d0002tqvktz3oscsz','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l35a0006tqvkksxg0z18','cmyb5l36p000etqvk6e5p6wfs','cmybf9gyy006btqg09mfmfuy5',3,'ACTIVE','2026-12-31 10:29:34.560','2026-12-31 10:29:34.560'),('cmycrrola000btqnodfq8lvj4','cmycrrol30009tqnol5xw87hb','cmyb5l34d0002tqvktz3oscsz','cmyb5l34w0004tqvk3a0fp4e9','cmyb5l3520005tqvkwm5fxbe5','cmyb5l35g0007tqvk6q8qijc4','cmyb5l36v000gtqvk8j0hbcnq',1,'ACTIVE','2027-01-01 09:07:24.862','2027-01-01 09:07:24.862');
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
INSERT INTO `student_guardians` VALUES ('cmyb5l4xc003rtqvkfhsccizf','cmyb5l4w5003jtqvkqtanw6rv','cmyb5l4vu003htqvk2k8coqij','FATHER',1,1,1,1,1,1,'2026-12-31 05:58:41.712'),('cmyb5l4xi003ttqvk9i6qv7mf','cmyb5l4wv003ntqvkz42nykzn','cmyb5l4vu003htqvk2k8coqij','FATHER',1,1,1,1,1,1,'2026-12-31 05:58:41.718'),('cmybf9hff0095tqg0brf85f4s','cmybf9hf20091tqg08r2k63v3','cmybf9hbl007vtqg0r78p1x19','MOTHER',1,1,1,1,1,1,'2026-12-31 10:29:34.203'),('cmybf9hg8009dtqg0mzkpcebq','cmybf9hfw0099tqg0nb962h2y','cmybf9hc60083tqg0jrxp8lul','FATHER',1,1,1,1,1,1,'2026-12-31 10:29:34.232'),('cmybf9hh2009ltqg0d2pckj51','cmybf9hgq009htqg01j288fym','cmybf9hcr008btqg02kdbfz0w','FATHER',1,1,1,1,1,1,'2026-12-31 10:29:34.262'),('cmybf9hhs009ttqg0ibmkunkp','cmybf9hhi009ptqg0mp8e3zht','cmybf9hdi008jtqg0cuth5v5q','MOTHER',1,1,1,1,1,1,'2026-12-31 10:29:34.289'),('cmybf9hif00a1tqg091vypqe2','cmybf9hi5009xtqg0zy6h9e1d','cmybf9he7008rtqg0cdngv5ls','FATHER',1,1,1,1,1,1,'2026-12-31 10:29:34.311'),('cmybf9hj300a9tqg0inaz334v','cmybf9hiu00a5tqg0ndqa3m8r','cmybf9hbl007vtqg0r78p1x19','MOTHER',1,1,1,1,1,1,'2026-12-31 10:29:34.336'),('cmybf9hju00ahtqg0y7rd1q4w','cmybf9hji00adtqg045mhifhb','cmybf9het008ztqg0h03jvv6c','FATHER',1,1,1,1,1,1,'2026-12-31 10:29:34.363'),('cmybf9hkg00aptqg0lznp4zk4','cmybf9hk800altqg0g30fx67r','cmybf9hc60083tqg0jrxp8lul','FATHER',1,1,1,1,1,1,'2026-12-31 10:29:34.384'),('cmybf9hl200axtqg0s3pvt5rj','cmybf9hkt00attqg0sqv19mb0','cmybf9hcr008btqg02kdbfz0w','FATHER',1,1,1,1,1,1,'2026-12-31 10:29:34.406'),('cmybf9hlm00b5tqg00i1tibmk','cmybf9hle00b1tqg0gick1lw5','cmybf9hdi008jtqg0cuth5v5q','MOTHER',1,1,1,1,1,1,'2026-12-31 10:29:34.427'),('cmybf9hm800bdtqg057zsonb8','cmybf9hm000b9tqg0zscjt41q','cmybf9he7008rtqg0cdngv5ls','FATHER',1,1,1,1,1,1,'2026-12-31 10:29:34.448'),('cmybf9hmu00bltqg0k8yqgwdq','cmybf9hml00bhtqg0zkwk3d2q','cmybf9het008ztqg0h03jvv6c','FATHER',1,1,1,1,1,1,'2026-12-31 10:29:34.470'),('cmybf9hni00bttqg0ltqj7frl','cmybf9hn800bptqg04kleyb8w','cmybf9hcr008btqg02kdbfz0w','FATHER',1,1,1,1,1,1,'2026-12-31 10:29:34.494'),('cmybf9ho600c1tqg0z87331ol','cmybf9hnx00bxtqg0bvi1oqi6','cmybf9hbl007vtqg0r78p1x19','MOTHER',1,1,1,1,1,1,'2026-12-31 10:29:34.518'),('cmybf9hou00c9tqg0jk15d6mm','cmybf9hok00c5tqg0kmz00a9y','cmybf9hc60083tqg0jrxp8lul','FATHER',1,1,1,1,1,1,'2026-12-31 10:29:34.543'),('cmybf9hpg00chtqg0qqbq6p88','cmybf9hp700cdtqg0hzbpo7mm','cmybf9he7008rtqg0cdngv5ls','FATHER',1,1,1,1,1,1,'2026-12-31 10:29:34.565'),('cmycrrolj000etqnonggb2xzj','cmycrrol30009tqnol5xw87hb','cmycrrolf000ctqnogk4o7m4j','FATHER',1,1,1,1,1,1,'2027-01-01 09:07:24.872');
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
INSERT INTO `student_portal_controls` VALUES ('cmyb5l4w5003jtqvkqtanw6rv',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"ATTENDANCE_BADGES\"]',0,NULL,NULL,'cmyb5l4vu003htqvk2k8coqij','2026-12-31 05:58:41.688'),('cmyb5l4wv003ntqvkz42nykzn',1,'$2a$10$Ef30XQIyrNP8nCjZch4nBO6peQmku8l1KHBOr1/ti5sFKXRUaK8SK','[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,'2027-01-01 13:42:30.425','cmyb5l4vu003htqvk2k8coqij','2027-01-01 13:42:30.426'),('cmybf9hf20091tqg08r2k63v3',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9hbl007vtqg0r78p1x19','2026-12-31 10:29:34.209'),('cmybf9hfw0099tqg0nb962h2y',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9hc60083tqg0jrxp8lul','2026-12-31 10:29:34.238'),('cmybf9hgq009htqg01j288fym',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9hcr008btqg02kdbfz0w','2026-12-31 10:29:34.267'),('cmybf9hhi009ptqg0mp8e3zht',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9hdi008jtqg0cuth5v5q','2026-12-31 10:29:34.293'),('cmybf9hi5009xtqg0zy6h9e1d',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9he7008rtqg0cdngv5ls','2026-12-31 10:29:34.316'),('cmybf9hiu00a5tqg0ndqa3m8r',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9hbl007vtqg0r78p1x19','2026-12-31 10:29:34.340'),('cmybf9hji00adtqg045mhifhb',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9het008ztqg0h03jvv6c','2026-12-31 10:29:34.367'),('cmybf9hk800altqg0g30fx67r',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9hc60083tqg0jrxp8lul','2026-12-31 10:29:34.389'),('cmybf9hkt00attqg0sqv19mb0',1,'$2a$10$YEA622PxVPsnWVwyeSm1muGSSggcp9Fau0N/2SCky/rvGrz2atvkm','[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9hcr008btqg02kdbfz0w','2026-12-31 10:29:34.410'),('cmybf9hle00b1tqg0gick1lw5',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9hdi008jtqg0cuth5v5q','2026-12-31 10:29:34.431'),('cmybf9hm000b9tqg0zscjt41q',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9he7008rtqg0cdngv5ls','2026-12-31 10:29:34.452'),('cmybf9hml00bhtqg0zkwk3d2q',1,'$2a$10$YEA622PxVPsnWVwyeSm1muGSSggcp9Fau0N/2SCky/rvGrz2atvkm','[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9het008ztqg0h03jvv6c','2026-12-31 10:29:34.475'),('cmybf9hn800bptqg04kleyb8w',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9hcr008btqg02kdbfz0w','2026-12-31 10:29:34.499'),('cmybf9hnx00bxtqg0bvi1oqi6',1,'$2a$10$YEA622PxVPsnWVwyeSm1muGSSggcp9Fau0N/2SCky/rvGrz2atvkm','[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,'2026-12-31 10:31:30.529','cmybf9hbl007vtqg0r78p1x19','2026-12-31 10:31:30.530'),('cmybf9hok00c5tqg0kmz00a9y',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9hc60083tqg0jrxp8lul','2026-12-31 10:29:34.547'),('cmybf9hp700cdtqg0hzbpo7mm',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"RESULTS\", \"NOTICES\"]',0,NULL,NULL,'cmybf9he7008rtqg0cdngv5ls','2026-12-31 10:29:34.568'),('cmycrrol30009tqnol5xw87hb',0,NULL,'[\"MY_DAY\", \"HOMEWORK\", \"STUDY_MATERIALS\", \"ATTENDANCE_BADGES\", \"NOTICES\"]',0,NULL,NULL,NULL,'2027-01-01 09:07:24.875');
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
  KEY `students_campusId_deletedAt_isActive_idx` (`campusId`,`deletedAt`,`isActive`),
  CONSTRAINT `students_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `students_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `students`
--

LOCK TABLES `students` WRITE;
/*!40000 ALTER TABLE `students` DISABLE KEYS */;
INSERT INTO `students` VALUES ('cmyb5l4w5003jtqvkqtanw6rv','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-EV-001','Ayaan Rahman','আয়ান রহমান','MALE','2022-05-12','20222612345678901','O+','Islam',NULL,NULL,NULL,NULL,'2027-01-01',1,NULL,'2026-12-31 05:58:41.669','2027-01-01 13:42:30.919'),('cmyb5l4wv003ntqvkz42nykzn','cmyb5l33x0000tqvkaj0eke7z','cmyb5lf6g0005tqhg09yabnul','AIS-2027-BV-301','Tasnim Rahman','তাসনিম রহমান','FEMALE','2018-03-18','20182698765432109','B+','Islam',NULL,NULL,NULL,NULL,'2025-01-01',1,NULL,'2026-12-31 05:58:41.695','2026-12-31 05:58:55.006'),('cmybf9hf20091tqg08r2k63v3','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-EV-002','Zoya Tabassum','জোয়া তাবাসসুম','FEMALE','2022-07-19','20222611100000002','A+','Islam',NULL,NULL,'Sector 7, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.190','2026-12-31 10:29:34.190'),('cmybf9hfw0099tqg0nb962h2y','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-EV-003','Rafid Mahmud','রাফিদ মাহমুদ','MALE','2022-03-04','20222611100000003','B+','Islam',NULL,NULL,'Sector 4, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.220','2026-12-31 10:29:34.220'),('cmybf9hgq009htqg01j288fym','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-BV-101','Nusrat Jahan Mim','নুসরাত জাহান মিম','FEMALE','2021-02-14','20212611100000101','O+','Islam',NULL,NULL,'Sector 11, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.250','2026-12-31 10:29:34.250'),('cmybf9hhi009ptqg0mp8e3zht','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-BV-102','Fahim Ahmed','ফাহিম আহমেদ','MALE','2021-09-22','20212611100000102','AB+','Islam',NULL,NULL,'Sector 10, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.278','2026-12-31 10:29:34.278'),('cmybf9hi5009xtqg0zy6h9e1d','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-BV-103','Samiha Chowdhury','সামিহা চৌধুরী','FEMALE','2021-11-08','20212611100000103','A+','Islam',NULL,NULL,'Dakshinkhan, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.302','2026-12-31 10:29:34.302'),('cmybf9hiu00a5tqg0ndqa3m8r','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-EV-201','Rayyan Siddiqui','রাইয়ান সিদ্দিকী','MALE','2020-04-11','20202611100000201','O+','Islam',NULL,NULL,'Sector 7, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.326','2026-12-31 10:29:34.326'),('cmybf9hji00adtqg045mhifhb','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-EV-202','Lamia Islam','লামিয়া ইসলাম','FEMALE','2020-06-27','20202611100000202','B-','Islam',NULL,NULL,'Sector 13, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.351','2026-12-31 10:29:34.351'),('cmybf9hk800altqg0g30fx67r','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-EV-203','Arian Karim','আরিয়ান করিম','MALE','2020-10-05','20202611100000203','A+','Islam',NULL,NULL,'Sector 4, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.376','2026-12-31 10:29:34.376'),('cmybf9hkt00attqg0sqv19mb0','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-BV-111','Tahmid Hasan','তাহমিদ হাসান','MALE','2019-01-16','20192611100000111','B+','Islam',NULL,NULL,'Sector 11, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.397','2026-12-31 10:29:34.397'),('cmybf9hle00b1tqg0gick1lw5','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-BV-112','Maliha Noor','মালিহা নূর','FEMALE','2019-08-30','20192611100000112','O+','Islam',NULL,NULL,'Sector 10, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.418','2026-12-31 10:29:34.418'),('cmybf9hm000b9tqg0zscjt41q','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-BV-113','Sadman Sakib','সাদমান সাকিব','MALE','2019-12-12','20192611100000113','A+','Islam',NULL,NULL,'Dakshinkhan, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.440','2026-12-31 10:29:34.440'),('cmybf9hml00bhtqg0zkwk3d2q','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-BV-302','Nafis Iqbal','নাফিস ইকবাল','MALE','2017-05-21','20172611100000302','O-','Islam',NULL,NULL,'Sector 13, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.461','2026-12-31 10:29:34.461'),('cmybf9hn800bptqg04kleyb8w','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-BV-303','Anika Rahman','আনিকা রহমান','FEMALE','2017-09-03','20172611100000303','B+','Islam',NULL,NULL,'Sector 11, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.484','2026-12-31 10:29:34.484'),('cmybf9hnx00bxtqg0bvi1oqi6','cmyb5l33x0000tqvkaj0eke7z','cmybfbz66000htqgwv45vfak3','AIS-2027-EV-501','Zarif Hossain','জারিফ হোসেন','MALE','2015-02-09','20152611100000501','A+','Islam',NULL,NULL,'Sector 7, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.509','2026-12-31 10:31:30.519'),('cmybf9hok00c5tqg0kmz00a9y','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-EV-502','Sumaiya Akter Ritu','সুমাইয়া আক্তার রিতু','FEMALE','2015-06-15','20152611100000502','O+','Islam',NULL,NULL,'Sector 4, Uttara, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.532','2026-12-31 10:29:34.532'),('cmybf9hp700cdtqg0hzbpo7mm','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-EV-503','Mahin Islam','মাহিন ইসলাম','MALE','2015-11-28','20152611100000503','B+','Islam',NULL,NULL,'Dakshinkhan, Dhaka',NULL,'2027-01-01',1,NULL,'2026-12-31 10:29:34.555','2026-12-31 10:29:34.555'),('cmycrrol30009tqnol5xw87hb','cmyb5l33x0000tqvkaj0eke7z',NULL,'AIS-2027-EV-504','Marium Akter','মরিয়ম আক্তার','FEMALE','2018-07-07',NULL,NULL,NULL,NULL,NULL,'Ashkona, Dhaka',NULL,'2027-01-01',1,NULL,'2027-01-01 09:07:24.855','2027-01-01 09:07:24.855');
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
INSERT INTO `subjects` VALUES ('cmyb8jsl8004wtqqobncjwxby','BAN','Bangla','বাংলা',0,NULL,1,'2026-12-31 07:21:37.916'),('cmyb8jslf004xtqqoik7deixi','ENG','English','ইংরেজি',0,NULL,1,'2026-12-31 07:21:37.923'),('cmyb8jslj004ytqqorzl7cbuq','MATH','Mathematics','গণিত',0,NULL,1,'2026-12-31 07:21:37.928'),('cmyb8jslo004ztqqoy8zk02m7','SCI','General Science','প্রাথমিক বিজ্ঞান',0,NULL,1,'2026-12-31 07:21:37.932'),('cmyb8jsls0050tqqo5tdwu87v','REL_ISLAM','Islam & Moral Education','ইসলাম ও নৈতিক শিক্ষা',0,'Islam',1,'2026-12-31 07:21:37.936'),('cmyb8jslx0051tqqonrbt43qv','ART','Drawing & Art','চারু ও কারুকলা',0,NULL,1,'2026-12-31 07:21:37.941'),('cmybf9gy00062tqg0dw5q6xgo','BGS','Bangladesh & Global Studies','বাংলাদেশ ও বিশ্বপরিচয়',0,NULL,1,'2026-12-31 10:29:33.576'),('cmybf9gy60063tqg0hh9saf6o','ICT','ICT & Computer Basics','তথ্য ও যোগাযোগ প্রযুক্তি',0,NULL,1,'2026-12-31 10:29:33.582');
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
INSERT INTO `teacher_assignments` VALUES ('cmyb5wp4s003ltq94su16qeb8','cmyb5l34d0002tqvktz3oscsz','cmyb5wp4c003ftq94mzc8oank','cmyb5l37b000itqvktxpg1f3j',NULL,1,'2026-12-31 06:07:41.117'),('cmybf9h7y006jtqg0ay4brzfq','cmyb5l34d0002tqvktz3oscsz','cmybf9h7d006dtqg0s64t35cw','cmyb5l36v000gtqvk8j0hbcnq',NULL,1,'2026-12-31 10:29:33.934'),('cmybf9h8j006rtqg0plq3qujx','cmyb5l34d0002tqvktz3oscsz','cmybf9h83006ltqg0au9msamt','cmybf9gyf0065tqg0cxh2evzy',NULL,1,'2026-12-31 10:29:33.955'),('cmybf9h92006ztqg05nl3k3t5','cmyb5l34d0002tqvktz3oscsz','cmybf9h8n006ttqg0uyuj4z4s','cmybf9gym0067tqg0y60rg95w',NULL,1,'2026-12-31 10:29:33.975'),('cmybf9h9o0077tqg04wa61c3k','cmyb5l34d0002tqvktz3oscsz','cmybf9h980071tqg00t0ii1pc','cmybf9gyr0069tqg0x11cvfi9',NULL,1,'2026-12-31 10:29:33.997'),('cmybf9ha9007ftqg0y8w0ofb9','cmyb5l34d0002tqvktz3oscsz','cmybf9h9t0079tqg0ugf773c3','cmybf9gyy006btqg09mfmfuy5',NULL,1,'2026-12-31 10:29:34.018');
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
INSERT INTO `user_roles` VALUES ('cmyb5l4va003atqvkdul8mk7h','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0',1,NULL,'2026-12-31 05:58:41.638'),('cmyb5l4vp003ftqvkrnd7rdlu','cmyb5l4vk003dtqvku7qtijpv','cmyb5l4j7002ptqvkkabz5y87',1,NULL,'2026-12-31 05:58:41.654'),('cmyb5lf6i0007tqhgbrrsaeur','cmyb5lf6g0005tqhg09yabnul','cmyb5l4l8002qtqvklrbpizbi',1,NULL,'2026-12-31 05:58:55.002'),('cmyb5wp4h003htq94l521j3cb','cmyb5wp4c003ftq94mzc8oank','cmyb5l4du002mtqvkg0d9oomw',1,NULL,'2026-12-31 06:07:41.105'),('cmyb8jsl2004vtqqot3hbzjyo','cmyb8jskw004ttqqorp3bdh6o','cmyb5l4ab002ktqvk15qfpumv',1,NULL,'2026-12-31 07:21:37.911'),('cmybcp5kl005ttqlca341f5cy','cmybcp5kg005rtqlcji76d3dv','cmyb5l3tt002ftqvk1n96sxkj',1,NULL,'2026-12-31 09:17:46.486'),('cmybcp5mn005xtqlcnthfs603','cmybcp5mh005vtqlcaekqfw48','cmyb5l461002itqvk49a74k9s',1,NULL,'2026-12-31 09:17:46.559'),('cmybcp5oq0061tqlceo8qzkzl','cmybcp5ol005ztqlco39o6c5o','cmyb5l4il002otqvka84gzazf',1,NULL,'2026-12-31 09:17:46.635'),('cmybf9h7j006ftqg06jqoia1c','cmybf9h7d006dtqg0s64t35cw','cmyb5l4du002mtqvkg0d9oomw',1,NULL,'2026-12-31 10:29:33.919'),('cmybf9h88006ntqg0iw2jsevl','cmybf9h83006ltqg0au9msamt','cmyb5l4du002mtqvkg0d9oomw',1,NULL,'2026-12-31 10:29:33.944'),('cmybf9h8s006vtqg03rqs15ww','cmybf9h8n006ttqg0uyuj4z4s','cmyb5l4du002mtqvkg0d9oomw',1,NULL,'2026-12-31 10:29:33.964'),('cmybf9h9d0073tqg0qqt3w2ij','cmybf9h980071tqg00t0ii1pc','cmyb5l4du002mtqvkg0d9oomw',1,NULL,'2026-12-31 10:29:33.985'),('cmybf9h9z007btqg0czn5mutk','cmybf9h9t0079tqg0ugf773c3','cmyb5l4du002mtqvkg0d9oomw',1,NULL,'2026-12-31 10:29:34.007'),('cmybf9hak007jtqg0bh8ya3fn','cmybf9hae007htqg04fi2qpv0','cmyb5l48g002jtqvkmy435wb4',1,NULL,'2026-12-31 10:29:34.028'),('cmybf9haw007ntqg02va407bc','cmybf9haq007ltqg0jqklhsms','cmyb5l4co002ltqvk06ij9dy4',1,NULL,'2026-12-31 10:29:34.040'),('cmybf9hba007rtqg0vjjls9c2','cmybf9hb3007ptqg0n5l3z3ky','cmyb5l4j7002ptqvkkabz5y87',1,NULL,'2026-12-31 10:29:34.054'),('cmybf9hbw007ztqg0ippcjfab','cmybf9hbr007xtqg0je4jkw3r','cmyb5l4j7002ptqvkkabz5y87',1,NULL,'2026-12-31 10:29:34.076'),('cmybf9hcg0087tqg0wxtfjxj6','cmybf9hcb0085tqg0vecplk75','cmyb5l4j7002ptqvkkabz5y87',1,NULL,'2026-12-31 10:29:34.097'),('cmybf9hd4008ftqg0d4yyabdn','cmybf9hcx008dtqg06cba5hin','cmyb5l4j7002ptqvkkabz5y87',1,NULL,'2026-12-31 10:29:34.120'),('cmybf9hdv008ntqg0agi4trfs','cmybf9hdq008ltqg0z9bfzj8w','cmyb5l4j7002ptqvkkabz5y87',1,NULL,'2026-12-31 10:29:34.148'),('cmybf9hei008vtqg05pfvvfvo','cmybf9hec008ttqg0ba0v2x4y','cmyb5l4j7002ptqvkkabz5y87',1,NULL,'2026-12-31 10:29:34.170'),('cmybfbz6a000jtqgw9xg1keyi','cmybfbz66000htqgwv45vfak3','cmyb5l4l8002qtqvklrbpizbi',1,NULL,'2026-12-31 10:31:30.514');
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
INSERT INTO `user_scopes` VALUES ('cmyb5l4vg003btqvk03hn34vw','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 05:58:41.644'),('cmyb5lf6k0009tqhgg2y7teph','cmyb5lf6g0005tqhg09yabnul','cmyb5l4l8002qtqvklrbpizbi','SELF','cmyb5l4wv003ntqvkz42nykzn','2026-12-31 05:58:55.004'),('cmyb5wp47003dtq94hpf0cv9x','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 06:07:41.096'),('cmyb5wp4n003jtq94ynsfis6i','cmyb5wp4c003ftq94mzc8oank','cmyb5l4du002mtqvkg0d9oomw','ASSIGNED_SECTIONS','cmyb5l37b000itqvktxpg1f3j','2026-12-31 06:07:41.112'),('cmyb7wfnq003dtql43qjz577m','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 07:03:28.071'),('cmyb89g7m003htqb45a8u34yb','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 07:13:35.314'),('cmyb8jshv003ztqqom1yybzle','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 07:21:37.795'),('cmyb9t9ur0043tq6wr95t9789','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 07:56:59.812'),('cmybbrndo004htqzgkybpn2db','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 08:51:43.261'),('cmybcp5en004htqlc7t9x2j4s','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 09:17:46.272'),('cmybdqq8k004htqjk6vqrb8wh','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 09:46:59.541'),('cmybf9gle004htqg0wfh5jnq7','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 10:29:33.123'),('cmybf9h7r006htqg0zqtzxbcd','cmybf9h7d006dtqg0s64t35cw','cmyb5l4du002mtqvkg0d9oomw','ASSIGNED_SECTIONS','cmyb5l36v000gtqvk8j0hbcnq','2026-12-31 10:29:33.927'),('cmybf9h8e006ptqg0elmqz4rz','cmybf9h83006ltqg0au9msamt','cmyb5l4du002mtqvkg0d9oomw','ASSIGNED_SECTIONS','cmybf9gyf0065tqg0cxh2evzy','2026-12-31 10:29:33.951'),('cmybf9h8x006xtqg0bt076msk','cmybf9h8n006ttqg0uyuj4z4s','cmyb5l4du002mtqvkg0d9oomw','ASSIGNED_SECTIONS','cmybf9gym0067tqg0y60rg95w','2026-12-31 10:29:33.970'),('cmybf9h9j0075tqg0dov123fw','cmybf9h980071tqg00t0ii1pc','cmyb5l4du002mtqvkg0d9oomw','ASSIGNED_SECTIONS','cmybf9gyr0069tqg0x11cvfi9','2026-12-31 10:29:33.991'),('cmybf9ha4007dtqg0xivhiewk','cmybf9h9t0079tqg0ugf773c3','cmyb5l4du002mtqvkg0d9oomw','ASSIGNED_SECTIONS','cmybf9gyy006btqg09mfmfuy5','2026-12-31 10:29:34.012'),('cmybf9hbh007ttqg0cpua2fdc','cmybf9hb3007ptqg0n5l3z3ky','cmyb5l4j7002ptqvkkabz5y87','LINKED_CHILDREN',NULL,'2026-12-31 10:29:34.061'),('cmybf9hc20081tqg05a43zub5','cmybf9hbr007xtqg0je4jkw3r','cmyb5l4j7002ptqvkkabz5y87','LINKED_CHILDREN',NULL,'2026-12-31 10:29:34.082'),('cmybf9hcm0089tqg0aowhe836','cmybf9hcb0085tqg0vecplk75','cmyb5l4j7002ptqvkkabz5y87','LINKED_CHILDREN',NULL,'2026-12-31 10:29:34.102'),('cmybf9hdb008htqg0btzfcbx8','cmybf9hcx008dtqg06cba5hin','cmyb5l4j7002ptqvkkabz5y87','LINKED_CHILDREN',NULL,'2026-12-31 10:29:34.127'),('cmybf9he2008ptqg0m27ijdgp','cmybf9hdq008ltqg0z9bfzj8w','cmyb5l4j7002ptqvkkabz5y87','LINKED_CHILDREN',NULL,'2026-12-31 10:29:34.154'),('cmybf9hep008xtqg071jnw47n','cmybf9hec008ttqg0ba0v2x4y','cmyb5l4j7002ptqvkkabz5y87','LINKED_CHILDREN',NULL,'2026-12-31 10:29:34.177'),('cmybf9nn3004htqlsm54ksbgu','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2026-12-31 10:29:42.256'),('cmybfbz6d000ltqgwflridjip','cmybfbz66000htqgwv45vfak3','cmyb5l4l8002qtqvklrbpizbi','SELF','cmybf9hnx00bxtqg0bvi1oqi6','2026-12-31 10:31:30.517'),('cmycls3f8004htq08axozo66d','cmyb5l4v00038tqvkqgdhrexl','cmyb5l3ir002etqvk6ze3aqp0','ALL',NULL,'2027-01-01 06:19:46.389');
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
  `bloodGroup` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `dateOfBirth` date DEFAULT NULL,
  `emergencyPhone` varchar(25) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gender` enum('MALE','FEMALE','OTHER') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `photoUrl` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `presentAddress` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_key` (`email`),
  UNIQUE KEY `users_phone_key` (`phone`),
  KEY `users_campusId_accountType_deletedAt_isActive_idx` (`campusId`,`accountType`,`deletedAt`,`isActive`),
  CONSTRAINT `users_campusId_fkey` FOREIGN KEY (`campusId`) REFERENCES `campuses` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('cmyb5l4v00038tqvkqgdhrexl','cmyb5l33x0000tqvkaj0eke7z','STAFF','AIS Super Admin','admin@ais.edu.bd','01700000001','$2a$10$JAQISDIuYU4KUvTY/fyyLeLI6bA84xMlsSpdAv9GVlPuYvgJFfJNG','en',1,1,'2027-01-01 13:42:29.968',NULL,'2026-12-31 05:58:41.628','2027-01-01 13:42:30.904','O+',NULL,'01700009999','MALE',NULL,'Uttara Sector 7, Dhaka'),('cmyb5l4vk003dtqvku7qtijpv','cmyb5l33x0000tqvkaj0eke7z','PARENT','Md. Karim Rahman','parent@ais.edu.bd','01711000001','$2a$10$0QHlNDFnfH2iyxg.U8iu3ex8D/687kCq5TKfj95UDJ.GWmrpExjSG','bn',1,1,'2027-01-01 13:42:30.216',NULL,'2026-12-31 05:58:41.648','2027-01-01 13:42:30.218',NULL,NULL,NULL,NULL,NULL,NULL),('cmyb5lf6g0005tqhg09yabnul','cmyb5l33x0000tqvkaj0eke7z','STUDENT','Tasnim Rahman',NULL,NULL,'$2a$10$Ef30XQIyrNP8nCjZch4nBO6peQmku8l1KHBOr1/ti5sFKXRUaK8SK','en',1,1,NULL,NULL,'2026-12-31 05:58:55.000','2026-12-31 05:58:55.000',NULL,NULL,NULL,NULL,NULL,NULL),('cmyb5wp4c003ftq94mzc8oank','cmyb5l33x0000tqvkaj0eke7z','STAFF','Ms. Nusrat Jahan','teacher@ais.edu.bd','01722000001','$2a$10$lc/8Qg8U5SOEm5pG.llqn.attjWe1LFoFMtZgy0hykkQ5QIYgAbtK','bn',1,1,'2027-01-01 13:36:41.466',NULL,'2026-12-31 06:07:41.100','2027-01-01 13:36:41.467',NULL,NULL,NULL,NULL,NULL,NULL),('cmyb8jskw004ttqqorp3bdh6o','cmyb5l33x0000tqvkaj0eke7z','STAFF','Mr. Rafiqul Islam','accountant@ais.edu.bd','01733000001','$2a$10$VAtA/gDbiWvas58pFy4poOaX7SO56nThWSS4hOtJ6fqnrEhxqzTWC','en',1,1,'2027-01-01 11:31:15.304',NULL,'2026-12-31 07:21:37.904','2027-01-01 11:31:15.306',NULL,NULL,NULL,NULL,NULL,NULL),('cmybcp5kg005rtqlcji76d3dv','cmyb5l33x0000tqvkaj0eke7z','STAFF','Dr. Farzana Hossain (Principal)','principal@ais.edu.bd','01744000001','$2a$10$YcDmlD.ck2axjZZHx5943u8DoLm.jJbxd.Xn6muuX0ZaqHLQmPvP.','en',1,1,'2027-01-01 13:42:30.106',NULL,'2026-12-31 09:17:46.480','2027-01-01 13:42:30.107',NULL,NULL,NULL,NULL,NULL,NULL),('cmybcp5mh005vtqlcaekqfw48','cmyb5l33x0000tqvkaj0eke7z','STAFF','Md. Tanvir Alam (Office)','office@ais.edu.bd','01755000001','$2a$10$FYBE3K.pqQcRIMwq1pHUqevNUk5qtYj.xPRDR9QFXBkkvBt0mO7vS','en',1,3,'2027-01-01 11:30:14.977',NULL,'2026-12-31 09:17:46.553','2027-01-01 11:30:14.979',NULL,NULL,NULL,NULL,NULL,NULL),('cmybcp5ol005ztqlco39o6c5o','cmyb5l33x0000tqvkaj0eke7z','STAFF','Md. Jalal Uddin (Gate)','gate@ais.edu.bd','01766000001','$2a$10$yXBZWFMESE1LbSvo0oJBNOIxN8Qoz67znQd66bE2qUSTxEZpPVbUW','en',1,1,'2027-01-01 11:31:40.542',NULL,'2026-12-31 09:17:46.628','2027-01-01 11:31:40.543',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9h7d006dtqg0s64t35cw','cmyb5l33x0000tqvkaj0eke7z','STAFF','Ms. Shirin Akter','shirin@ais.edu.bd','01722000002','$2a$10$xvcNP/3lbziWq68wD.Rg8u5ENiXvbnPFmIBCBY1rXKzuqQ0n0WLiG','en',1,1,'2027-01-01 09:31:52.045',NULL,'2026-12-31 10:29:33.913','2027-01-01 09:31:52.046',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9h83006ltqg0au9msamt','cmyb5l33x0000tqvkaj0eke7z','STAFF','Mr. Rashidul Hasan','rashid@ais.edu.bd','01722000003','$2a$10$xvcNP/3lbziWq68wD.Rg8u5ENiXvbnPFmIBCBY1rXKzuqQ0n0WLiG','bn',1,1,NULL,NULL,'2026-12-31 10:29:33.939','2026-12-31 10:29:33.939',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9h8n006ttqg0uyuj4z4s','cmyb5l33x0000tqvkaj0eke7z','STAFF','Ms. Sumaiya Islam','sumaiya@ais.edu.bd','01722000004','$2a$10$xvcNP/3lbziWq68wD.Rg8u5ENiXvbnPFmIBCBY1rXKzuqQ0n0WLiG','en',1,1,NULL,NULL,'2026-12-31 10:29:33.959','2026-12-31 10:29:33.959',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9h980071tqg00t0ii1pc','cmyb5l33x0000tqvkaj0eke7z','STAFF','Mr. Imran Kabir','imran@ais.edu.bd','01722000005','$2a$10$xvcNP/3lbziWq68wD.Rg8u5ENiXvbnPFmIBCBY1rXKzuqQ0n0WLiG','bn',1,1,NULL,NULL,'2026-12-31 10:29:33.979','2026-12-31 10:29:33.979',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9h9t0079tqg0ugf773c3','cmyb5l33x0000tqvkaj0eke7z','STAFF','Ms. Mehreen Chowdhury','mehreen@ais.edu.bd','01722000006','$2a$10$xvcNP/3lbziWq68wD.Rg8u5ENiXvbnPFmIBCBY1rXKzuqQ0n0WLiG','en',1,1,NULL,NULL,'2026-12-31 10:29:34.001','2026-12-31 10:29:34.001',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9hae007htqg04fi2qpv0','cmyb5l33x0000tqvkaj0eke7z','STAFF','Prof. Delwar Hossain','exam@ais.edu.bd','01777000001','$2a$10$VTnJR6yfA/yhW9djtO8hyOFmcNOOrEo83Kn.IfCLXPNk8j4J713l.','en',1,1,'2027-01-01 11:30:39.479',NULL,'2026-12-31 10:29:34.022','2027-01-01 11:30:39.481',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9haq007ltqg0jqklhsms','cmyb5l33x0000tqvkaj0eke7z','STAFF','Ms. Tania Sultana','hr@ais.edu.bd','01788000001','$2a$10$VTnJR6yfA/yhW9djtO8hyOFmcNOOrEo83Kn.IfCLXPNk8j4J713l.','bn',1,1,'2027-01-01 11:31:30.688',NULL,'2026-12-31 10:29:34.034','2027-01-01 11:31:30.690',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9hb3007ptqg0n5l3z3ky','cmyb5l33x0000tqvkaj0eke7z','PARENT','Mrs. Nargis Sultana','nargis@ais.edu.bd','01711000002','$2a$10$tSQMa3GM9Brb2EC6eBhqOuxodmLu542MR91h8Nr1JDnE.rQ66h99u','bn',1,1,'2027-01-01 13:42:30.326',NULL,'2026-12-31 10:29:34.047','2027-01-01 13:42:30.327',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9hbr007xtqg0je4jkw3r','cmyb5l33x0000tqvkaj0eke7z','PARENT','Mr. Tareq Mahmud','tareq@ais.edu.bd','01711000003','$2a$10$tSQMa3GM9Brb2EC6eBhqOuxodmLu542MR91h8Nr1JDnE.rQ66h99u','bn',1,1,NULL,NULL,'2026-12-31 10:29:34.071','2026-12-31 10:29:34.071',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9hcb0085tqg0vecplk75','cmyb5l33x0000tqvkaj0eke7z','PARENT','Md. Ashraf Ali','ashraf@ais.edu.bd','01711000004','$2a$10$tSQMa3GM9Brb2EC6eBhqOuxodmLu542MR91h8Nr1JDnE.rQ66h99u','bn',1,1,NULL,NULL,'2026-12-31 10:29:34.091','2026-12-31 10:29:34.091',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9hcx008dtqg06cba5hin','cmyb5l33x0000tqvkaj0eke7z','PARENT','Mrs. Fatema Begum','fatema@ais.edu.bd','01711000005','$2a$10$tSQMa3GM9Brb2EC6eBhqOuxodmLu542MR91h8Nr1JDnE.rQ66h99u','bn',1,1,NULL,NULL,'2026-12-31 10:29:34.113','2026-12-31 10:29:34.113',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9hdq008ltqg0z9bfzj8w','cmyb5l33x0000tqvkaj0eke7z','PARENT','Mr. Mizanur Rahman','mizanur@ais.edu.bd','01711000006','$2a$10$tSQMa3GM9Brb2EC6eBhqOuxodmLu542MR91h8Nr1JDnE.rQ66h99u','bn',1,1,NULL,NULL,'2026-12-31 10:29:34.142','2026-12-31 10:29:34.142',NULL,NULL,NULL,NULL,NULL,NULL),('cmybf9hec008ttqg0ba0v2x4y','cmyb5l33x0000tqvkaj0eke7z','PARENT','Mr. Zahidul Islam','zahidul@ais.edu.bd','01711000007','$2a$10$tSQMa3GM9Brb2EC6eBhqOuxodmLu542MR91h8Nr1JDnE.rQ66h99u','bn',1,1,NULL,NULL,'2026-12-31 10:29:34.164','2026-12-31 10:29:34.164',NULL,NULL,NULL,NULL,NULL,NULL),('cmybfbz66000htqgwv45vfak3','cmyb5l33x0000tqvkaj0eke7z','STUDENT','Zarif Hossain',NULL,NULL,'$2a$10$YEA622PxVPsnWVwyeSm1muGSSggcp9Fau0N/2SCky/rvGrz2atvkm','en',1,1,NULL,NULL,'2026-12-31 10:31:30.509','2026-12-31 10:31:30.509',NULL,NULL,NULL,NULL,NULL,NULL);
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

-- Dump completed on 2027-01-01 19:44:02
