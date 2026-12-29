-- FlyZone adatbázis (MySQL / MariaDB, XAMPP). Importálás: phpMyAdmin > Importálás.
-- FIGYELEM: a meglévő jarmuberles adatbázist törli és újra létrehozza.
-- Minden teszt felhasználó jelszava: Teszt1234  (pl. kovacs.lilla1@example.com)
SET NAMES utf8mb4;
DROP DATABASE IF EXISTS jarmuberles;
CREATE DATABASE jarmuberles CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci;
USE jarmuberles;

CREATE TABLE Pilota (
  Pilota_ID INT AUTO_INCREMENT PRIMARY KEY,
  Pilota_engedely VARCHAR(30) NOT NULL UNIQUE,
  Pilota_Telefonszam VARCHAR(30),
  Nev VARCHAR(100) NOT NULL,
  Pilota_Email_cim VARCHAR(150),
  Pilota_Statusz VARCHAR(20)
) ENGINE=InnoDB;

CREATE TABLE Felhasznalo (
  Felhasznalo_ID INT AUTO_INCREMENT PRIMARY KEY,
  Felhasznalonev VARCHAR(100) NOT NULL UNIQUE,
  Felhasznalo_Email_cim VARCHAR(150) NOT NULL UNIQUE,
  Felhasznalo_Telefonszam VARCHAR(30),
  Jelszo VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE Jarmu (
  Jarmu_ID INT AUTO_INCREMENT PRIMARY KEY,
  Pilota_ID INT UNIQUE,
  Napidij INT NOT NULL,
  Jarmu_Gyartasi_ev INT,
  Jarmu_Gyarto VARCHAR(50),
  Jarmu_Statusz ENUM('Elérhető','Bérelt','Eladva','Karbantartás') NOT NULL DEFAULT 'Elérhető',
  Jarmu_Tipus ENUM('Helikopter','Kisrepülőgép','Vitorlázó repülő','Ultrakönnyű','Hőlégballon') NOT NULL,
  Vetelar BIGINT NOT NULL,
  Modell VARCHAR(50),
  Ferohelyek INT,
  Lajstromjel VARCHAR(10) UNIQUE,
  FOREIGN KEY (Pilota_ID) REFERENCES Pilota(Pilota_ID)
) ENGINE=InnoDB;

CREATE TABLE Alkatresz (
  Alkatresz_ID INT AUTO_INCREMENT PRIMARY KEY,
  Felhasznalo_ID INT NOT NULL,
  Alkatresz_Statusz VARCHAR(20) NOT NULL DEFAULT 'Elérhető',
  Alkatresz_Gyartasi_ev INT,
  Alkatresz_Gyarto VARCHAR(50),
  Alkatresz_Ar INT NOT NULL,
  Alkatresz VARCHAR(100) NOT NULL,
  Allapot VARCHAR(20),
  Alkatresz_Tipus VARCHAR(30),
  FOREIGN KEY (Felhasznalo_ID) REFERENCES Felhasznalo(Felhasznalo_ID)
) ENGINE=InnoDB;

CREATE TABLE Berel (
  Berles_ID INT AUTO_INCREMENT PRIMARY KEY,
  Felhasznalo_ID INT NOT NULL,
  Jarmu_ID INT NOT NULL,
  Kezdo_datum DATE NOT NULL,
  Zaro_datum DATE NOT NULL,
  Napok_szama INT,
  Fizetett_osszeg BIGINT,
  FOREIGN KEY (Felhasznalo_ID) REFERENCES Felhasznalo(Felhasznalo_ID),
  FOREIGN KEY (Jarmu_ID) REFERENCES Jarmu(Jarmu_ID)
) ENGINE=InnoDB;

CREATE TABLE Vasarol (
  Vasarlas_ID INT AUTO_INCREMENT PRIMARY KEY,
  Felhasznalo_ID INT NOT NULL,
  Jarmu_ID INT NOT NULL,
  Vasarlasi_datum DATE,
  Tenyleges_ar BIGINT,
  FOREIGN KEY (Felhasznalo_ID) REFERENCES Felhasznalo(Felhasznalo_ID),
  FOREIGN KEY (Jarmu_ID) REFERENCES Jarmu(Jarmu_ID)
) ENGINE=InnoDB;

CREATE TABLE Elmenyrepules (
  Elmenyrepules_ID INT AUTO_INCREMENT PRIMARY KEY,
  Felhasznalo_ID INT NOT NULL,
  Jarmu_ID INT NOT NULL,
  Elmenyrepules_Ar INT,
  Helyszin VARCHAR(100),
  Idopont DATETIME NOT NULL,
  FOREIGN KEY (Felhasznalo_ID) REFERENCES Felhasznalo(Felhasznalo_ID),
  FOREIGN KEY (Jarmu_ID) REFERENCES Jarmu(Jarmu_ID)
) ENGINE=InnoDB;

INSERT INTO Pilota (Pilota_ID, Pilota_engedely, Pilota_Telefonszam, Nev, Pilota_Email_cim, Pilota_Statusz) VALUES
  (1, 'HU-PPL-1000', '+36301000000', 'Kovács Bence', 'pilota1@flyzone.hu', 'Szabadságon'),
  (2, 'HU-PPL-1001', '+36301000137', 'Szabó Gábor', 'pilota2@flyzone.hu', 'Aktív'),
  (3, 'HU-PPL-1002', '+36301000274', 'Nagy Dóra', 'pilota3@flyzone.hu', 'Aktív'),
  (4, 'HU-PPL-1003', '+36301000411', 'Tóth Ádám', 'pilota4@flyzone.hu', 'Aktív'),
  (5, 'HU-PPL-1004', '+36301000548', 'Varga Lilla', 'pilota5@flyzone.hu', 'Aktív'),
  (6, 'HU-PPL-1005', '+36301000685', 'Kiss Márk', 'pilota6@flyzone.hu', 'Aktív'),
  (7, 'HU-PPL-1006', '+36301000822', 'Molnár Eszter', 'pilota7@flyzone.hu', 'Aktív'),
  (8, 'HU-PPL-1007', '+36301000959', 'Németh Réka', 'pilota8@flyzone.hu', 'Szabadságon'),
  (9, 'HU-PPL-1008', '+36301001096', 'Farkas Anna', 'pilota9@flyzone.hu', 'Aktív'),
  (10, 'HU-PPL-1009', '+36301001233', 'Balogh Péter', 'pilota10@flyzone.hu', 'Aktív'),
  (11, 'HU-PPL-1010', '+36301001370', 'Kovács Réka', 'pilota11@flyzone.hu', 'Aktív'),
  (12, 'HU-PPL-1011', '+36301001507', 'Szabó Anna', 'pilota12@flyzone.hu', 'Aktív'),
  (13, 'HU-PPL-1012', '+36301001644', 'Nagy Péter', 'pilota13@flyzone.hu', 'Aktív'),
  (14, 'HU-PPL-1013', '+36301001781', 'Tóth Bence', 'pilota14@flyzone.hu', 'Aktív'),
  (15, 'HU-PPL-1014', '+36301001918', 'Varga Gábor', 'pilota15@flyzone.hu', 'Szabadságon'),
  (16, 'HU-PPL-1015', '+36301002055', 'Kiss Dóra', 'pilota16@flyzone.hu', 'Aktív'),
  (17, 'HU-PPL-1016', '+36301002192', 'Molnár Ádám', 'pilota17@flyzone.hu', 'Aktív'),
  (18, 'HU-PPL-1017', '+36301002329', 'Németh Lilla', 'pilota18@flyzone.hu', 'Aktív'),
  (19, 'HU-PPL-1018', '+36301002466', 'Farkas Márk', 'pilota19@flyzone.hu', 'Aktív'),
  (20, 'HU-PPL-1019', '+36301002603', 'Balogh Eszter', 'pilota20@flyzone.hu', 'Aktív');

INSERT INTO Felhasznalo (Felhasznalo_ID, Felhasznalonev, Felhasznalo_Email_cim, Felhasznalo_Telefonszam, Jelszo) VALUES
  (1, 'Kovács Lilla', 'kovacs.lilla1@example.com', '+36202000000', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (2, 'Szabó Márk', 'szabo.mark2@example.com', '+36202000211', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (3, 'Nagy Eszter', 'nagy.eszter3@example.com', '+36202000422', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (4, 'Tóth Réka', 'toth.reka4@example.com', '+36202000633', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (5, 'Varga Anna', 'varga.anna5@example.com', '+36202000844', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (6, 'Kiss Péter', 'kiss.peter6@example.com', '+36202001055', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (7, 'Molnár Bence', 'molnar.bence7@example.com', '+36202001266', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (8, 'Németh Gábor', 'nemeth.gabor8@example.com', '+36202001477', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (9, 'Farkas Dóra', 'farkas.dora9@example.com', '+36202001688', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (10, 'Balogh Ádám', 'balogh.adam10@example.com', '+36202001899', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (11, 'Kovács Gábor', 'kovacs.gabor11@example.com', '+36202002110', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (12, 'Szabó Dóra', 'szabo.dora12@example.com', '+36202002321', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (13, 'Nagy Ádám', 'nagy.adam13@example.com', '+36202002532', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (14, 'Tóth Lilla', 'toth.lilla14@example.com', '+36202002743', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (15, 'Varga Márk', 'varga.mark15@example.com', '+36202002954', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (16, 'Kiss Eszter', 'kiss.eszter16@example.com', '+36202003165', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (17, 'Molnár Réka', 'molnar.reka17@example.com', '+36202003376', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (18, 'Németh Anna', 'nemeth.anna18@example.com', '+36202003587', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (19, 'Farkas Péter', 'farkas.peter19@example.com', '+36202003798', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (20, 'Balogh Bence', 'balogh.bence20@example.com', '+36202004009', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (21, 'Kovács Anna', 'kovacs.anna21@example.com', '+36202004220', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (22, 'Szabó Péter', 'szabo.peter22@example.com', '+36202004431', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (23, 'Nagy Bence', 'nagy.bence23@example.com', '+36202004642', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (24, 'Tóth Gábor', 'toth.gabor24@example.com', '+36202004853', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (25, 'Varga Dóra', 'varga.dora25@example.com', '+36202005064', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (26, 'Kiss Ádám', 'kiss.adam26@example.com', '+36202005275', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (27, 'Molnár Lilla', 'molnar.lilla27@example.com', '+36202005486', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (28, 'Németh Márk', 'nemeth.mark28@example.com', '+36202005697', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (29, 'Farkas Eszter', 'farkas.eszter29@example.com', '+36202005908', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui'),
  (30, 'Balogh Réka', 'balogh.reka30@example.com', '+36202006119', '$2a$10$xPsmkuv/78XLWnGdRPTwpupaytfWR8pguF1ZIaQCB0Z.5OHuNZlui');

INSERT INTO Jarmu (Jarmu_ID, Pilota_ID, Napidij, Jarmu_Gyartasi_ev, Jarmu_Gyarto, Jarmu_Statusz, Jarmu_Tipus, Vetelar, Modell, Ferohelyek, Lajstromjel) VALUES
  (1, 1, 180000, 2021, 'Cirrus', 'Elérhető', 'Kisrepülőgép', 245000000, 'SR22', 4, 'HA-FZA'),
  (2, 2, 120000, 2019, 'Cessna', 'Elérhető', 'Kisrepülőgép', 138000000, '172 Skyhawk', 4, 'HA-FZB'),
  (3, 3, 130000, 2016, 'Piper', 'Elérhető', 'Kisrepülőgép', 89000000, 'PA-28 Archer', 4, 'HA-FZC'),
  (4, 4, 170000, 2023, 'Cirrus', 'Elérhető', 'Kisrepülőgép', 198000000, 'SR20 G7', 4, 'HA-FZD'),
  (5, 5, 150000, 2020, 'Diamond', 'Karbantartás', 'Kisrepülőgép', 165000000, 'DA40 NG', 4, 'HA-FZE'),
  (6, 6, 320000, 2020, 'Robinson', 'Elérhető', 'Helikopter', 198000000, 'R44 Raven II', 4, 'HA-FZF'),
  (7, 7, 420000, 2018, 'Robinson', 'Elérhető', 'Helikopter', 320000000, 'R66', 5, 'HA-FZG'),
  (8, 8, 690000, 2022, 'Airbus', 'Bérelt', 'Helikopter', 1150000000, 'H125', 6, 'HA-FZH'),
  (9, 9, 520000, 2017, 'Bell', 'Elérhető', 'Helikopter', 560000000, '505 Jet Ranger X', 5, 'HA-FZI'),
  (10, 10, 95000, 2018, 'Schempp-Hirth', 'Elérhető', 'Vitorlázó repülő', 42000000, 'Discus-2', 1, 'HA-FZJ'),
  (11, 11, 85000, 2021, 'Schleicher', 'Bérelt', 'Vitorlázó repülő', 51000000, 'ASK 21', 2, 'HA-FZK'),
  (12, 12, 60000, 2022, 'Pipistrel', 'Elérhető', 'Ultrakönnyű', 65000000, 'Virus SW', 2, 'HA-FZL'),
  (13, 13, 70000, 2023, 'Tecnam', 'Elérhető', 'Ultrakönnyű', 72000000, 'P2008', 2, 'HA-FZM'),
  (14, 14, 55000, 2020, 'Aeroprakt', 'Eladva', 'Ultrakönnyű', 38000000, 'A-22 Foxbat', 2, 'HA-FZN'),
  (15, 15, 90000, 2017, 'Cameron', 'Elérhető', 'Hőlégballon', 18000000, 'Z-105', 5, 'HA-FZO'),
  (16, 16, 110000, 2019, 'Lindstrand', 'Elérhető', 'Hőlégballon', 24000000, 'LBL 210A', 8, 'HA-FZP'),
  (17, 17, 140000, 2015, 'Cessna', 'Eladva', 'Kisrepülőgép', 75000000, '182 Skylane', 4, 'HA-FZQ'),
  (18, 18, 65000, 2019, 'Flight Design', 'Eladva', 'Ultrakönnyű', 48000000, 'CTLS', 2, 'HA-FZR'),
  (19, 19, 300000, 2012, 'Guimbal', 'Elérhető', 'Helikopter', 140000000, 'Cabri G2', 2, 'HA-FZS'),
  (20, 20, 80000, 2016, 'DG Flugzeugbau', 'Eladva', 'Vitorlázó repülő', 39000000, 'DG-1001', 2, 'HA-FZT');

INSERT INTO Alkatresz (Alkatresz_ID, Felhasznalo_ID, Alkatresz_Statusz, Alkatresz_Gyartasi_ev, Alkatresz_Gyarto, Alkatresz_Ar, Alkatresz, Allapot, Alkatresz_Tipus) VALUES
  (1, 1, 'Elérhető', 2017, 'Lycoming', 14500000, 'Lycoming IO-360 motor', 'Új', 'Motor'),
  (2, 2, 'Elérhető', 2014, 'Continental', 8900000, 'Continental O-200 motor', 'Használt', 'Motor'),
  (3, 3, 'Elérhető', 2018, 'Hartzell', 3200000, 'Hartzell 3 tollú légcsavar', 'Felújított', 'Légcsavar'),
  (4, 4, 'Elérhető', 2022, 'Sensenich', 650000, 'Fa légcsavar', 'Új', 'Légcsavar'),
  (5, 5, 'Elérhető', 2012, 'Garmin', 4800000, 'Garmin G1000 kijelző', 'Használt', 'Avionika'),
  (6, 6, 'Elérhető', 2013, 'Garmin', 1650000, 'GTX 345 transzponder', 'Felújított', 'Avionika'),
  (7, 7, 'Elérhető', 2025, 'Cleveland', 85000, 'Fékbetét készlet', 'Új', 'Futómű'),
  (8, 8, 'Elérhető', 2020, 'Goodyear', 120000, 'Futómű gumiabroncs', 'Használt', 'Futómű'),
  (9, 9, 'Elérhető', 2013, 'Robinson', 6900000, 'R44 rotorlapát', 'Felújított', 'Rotor'),
  (10, 10, 'Eladva', 2017, 'Artex', 420000, 'ELT vészjeladó', 'Új', 'Biztonság'),
  (11, 11, 'Elérhető', 2021, 'BRS', 5200000, 'Mentőernyő rendszer', 'Használt', 'Biztonság'),
  (12, 12, 'Elérhető', 2012, 'Cameron', 1900000, 'Ballonkosár', 'Felújított', 'Ballon'),
  (13, 13, 'Elérhető', 2020, 'Cameron', 1450000, 'Kettős gázégő', 'Új', 'Ballon'),
  (14, 14, 'Elérhető', 2015, 'Champion', 64000, 'Gyújtógyertya készlet (8 db)', 'Használt', 'Motor'),
  (15, 15, 'Elérhető', 2012, 'Bendix', 380000, 'Mágnes gyújtás', 'Felújított', 'Motor'),
  (16, 16, 'Elérhető', 2013, 'Lycoming', 11600000, 'Lycoming IO-360 motor', 'Használt', 'Motor'),
  (17, 17, 'Elérhető', 2018, 'Continental', 7120000, 'Continental O-200 motor', 'Felújított', 'Motor'),
  (18, 18, 'Elérhető', 2018, 'Hartzell', 2560000, 'Hartzell 3 tollú légcsavar', 'Új', 'Légcsavar'),
  (19, 19, 'Elérhető', 2013, 'Sensenich', 520000, 'Fa légcsavar', 'Használt', 'Légcsavar'),
  (20, 20, 'Elérhető', 2015, 'Garmin', 3840000, 'Garmin G1000 kijelző', 'Felújított', 'Avionika'),
  (21, 21, 'Elérhető', 2013, 'Garmin', 1320000, 'GTX 345 transzponder', 'Új', 'Avionika'),
  (22, 22, 'Eladva', 2020, 'Cleveland', 68000, 'Fékbetét készlet', 'Használt', 'Futómű'),
  (23, 23, 'Elérhető', 2018, 'Goodyear', 96000, 'Futómű gumiabroncs', 'Felújított', 'Futómű'),
  (24, 24, 'Elérhető', 2012, 'Robinson', 5520000, 'R44 rotorlapát', 'Új', 'Rotor'),
  (25, 25, 'Elérhető', 2025, 'Artex', 336000, 'ELT vészjeladó', 'Használt', 'Biztonság'),
  (26, 26, 'Elérhető', 2021, 'BRS', 4160000, 'Mentőernyő rendszer', 'Felújított', 'Biztonság'),
  (27, 27, 'Elérhető', 2013, 'Cameron', 1520000, 'Ballonkosár', 'Új', 'Ballon'),
  (28, 28, 'Elérhető', 2015, 'Cameron', 1160000, 'Kettős gázégő', 'Használt', 'Ballon'),
  (29, 29, 'Elérhető', 2022, 'Champion', 51200, 'Gyújtógyertya készlet (8 db)', 'Felújított', 'Motor'),
  (30, 30, 'Elérhető', 2022, 'Bendix', 304000, 'Mágnes gyújtás', 'Új', 'Motor');

INSERT INTO Berel (Berles_ID, Felhasznalo_ID, Jarmu_ID, Kezdo_datum, Zaro_datum, Napok_szama, Fizetett_osszeg) VALUES
  (1, 1, 1, '2026-08-30', '2026-08-30', 1, 180000),
  (2, 2, 2, '2026-08-31', '2026-09-01', 2, 240000),
  (3, 3, 3, '2026-09-01', '2026-09-03', 3, 390000),
  (4, 4, 4, '2026-09-02', '2026-09-05', 4, 680000),
  (5, 5, 6, '2026-09-03', '2026-09-03', 1, 320000),
  (6, 6, 7, '2026-09-04', '2026-09-05', 2, 840000),
  (7, 7, 8, '2026-09-05', '2026-09-07', 3, 2070000),
  (8, 8, 9, '2026-09-06', '2026-09-09', 4, 2080000),
  (9, 9, 10, '2026-09-07', '2026-09-07', 1, 95000),
  (10, 10, 11, '2026-09-08', '2026-09-09', 2, 170000),
  (11, 11, 12, '2026-09-09', '2026-09-11', 3, 180000),
  (12, 12, 13, '2026-09-10', '2026-09-13', 4, 280000),
  (13, 13, 15, '2026-09-11', '2026-09-11', 1, 90000),
  (14, 14, 16, '2026-09-12', '2026-09-13', 2, 220000),
  (15, 15, 19, '2026-09-13', '2026-09-15', 3, 900000),
  (16, 16, 1, '2026-10-29', '2026-11-01', 4, 720000),
  (17, 17, 2, '2026-10-30', '2026-10-30', 1, 120000),
  (18, 18, 3, '2026-10-31', '2026-11-01', 2, 260000),
  (19, 19, 4, '2026-11-01', '2026-11-03', 3, 510000),
  (20, 20, 6, '2026-11-02', '2026-11-05', 4, 1280000),
  (21, 21, 7, '2026-11-03', '2026-11-03', 1, 420000),
  (22, 22, 8, '2026-11-04', '2026-11-05', 2, 1380000),
  (23, 23, 9, '2026-11-05', '2026-11-07', 3, 1560000),
  (24, 24, 10, '2026-11-06', '2026-11-09', 4, 380000),
  (25, 25, 11, '2026-11-07', '2026-11-07', 1, 85000),
  (26, 26, 12, '2026-11-08', '2026-11-09', 2, 120000),
  (27, 27, 13, '2026-11-09', '2026-11-11', 3, 210000),
  (28, 28, 15, '2026-11-10', '2026-11-13', 4, 360000),
  (29, 29, 16, '2026-11-11', '2026-11-11', 1, 110000),
  (30, 30, 19, '2026-11-12', '2026-11-13', 2, 600000),
  (31, 1, 1, '2026-12-28', '2026-12-30', 3, 540000),
  (32, 2, 2, '2026-12-29', '2027-01-01', 4, 480000),
  (33, 3, 3, '2026-12-30', '2026-12-30', 1, 130000),
  (34, 4, 4, '2026-12-31', '2027-01-01', 2, 340000),
  (35, 5, 6, '2027-01-01', '2027-01-03', 3, 960000),
  (36, 6, 7, '2027-01-02', '2027-01-05', 4, 1680000),
  (37, 7, 8, '2027-01-03', '2027-01-03', 1, 690000),
  (38, 8, 9, '2027-01-04', '2027-01-05', 2, 1040000),
  (39, 9, 10, '2027-01-05', '2027-01-07', 3, 285000),
  (40, 10, 11, '2027-01-06', '2027-01-09', 4, 340000);

INSERT INTO Vasarol (Vasarlas_ID, Felhasznalo_ID, Jarmu_ID, Vasarlasi_datum, Tenyleges_ar) VALUES
  (1, 2, 14, '2026-06-11', 38000000),
  (2, 7, 17, '2026-07-11', 75000000),
  (3, 12, 18, '2026-08-10', 48000000),
  (4, 17, 20, '2026-09-09', 39000000);

INSERT INTO Elmenyrepules (Elmenyrepules_ID, Felhasznalo_ID, Jarmu_ID, Elmenyrepules_Ar, Helyszin, Idopont) VALUES
  (1, 1, 1, 54000, 'Budaörs repülőtér', '2026-09-29 09:00:00'),
  (2, 8, 2, 36000, 'Fertőszentmiklós', '2026-10-04 11:00:00'),
  (3, 15, 3, 39000, 'Siófok-Kiliti', '2026-10-09 14:00:00'),
  (4, 22, 4, 51000, 'Budaörs repülőtér', '2026-10-14 16:30:00'),
  (5, 29, 6, 96000, 'Fertőszentmiklós', '2026-10-19 09:00:00'),
  (6, 6, 7, 126000, 'Siófok-Kiliti', '2026-10-24 11:00:00'),
  (7, 13, 9, 156000, 'Budaörs repülőtér', '2026-10-29 14:00:00'),
  (8, 20, 10, 28500, 'Fertőszentmiklós', '2026-11-03 16:30:00'),
  (9, 27, 12, 18000, 'Siófok-Kiliti', '2026-11-08 09:00:00'),
  (10, 4, 13, 21000, 'Budaörs repülőtér', '2026-11-13 11:00:00'),
  (11, 11, 15, 27000, 'Fertőszentmiklós', '2026-11-18 14:00:00'),
  (12, 18, 16, 33000, 'Siófok-Kiliti', '2026-11-23 16:30:00'),
  (13, 25, 19, 90000, 'Budaörs repülőtér', '2026-11-28 09:00:00'),
  (14, 2, 1, 54000, 'Fertőszentmiklós', '2026-12-03 11:00:00'),
  (15, 9, 2, 36000, 'Siófok-Kiliti', '2026-12-08 14:00:00'),
  (16, 16, 3, 39000, 'Budaörs repülőtér', '2026-12-13 16:30:00'),
  (17, 23, 4, 51000, 'Fertőszentmiklós', '2026-12-18 09:00:00'),
  (18, 30, 6, 96000, 'Siófok-Kiliti', '2026-12-23 11:00:00'),
  (19, 7, 7, 126000, 'Budaörs repülőtér', '2026-12-28 14:00:00'),
  (20, 14, 9, 156000, 'Fertőszentmiklós', '2027-01-02 16:30:00'),
  (21, 21, 10, 28500, 'Siófok-Kiliti', '2027-01-07 09:00:00'),
  (22, 28, 12, 18000, 'Budaörs repülőtér', '2027-01-12 11:00:00'),
  (23, 5, 13, 21000, 'Fertőszentmiklós', '2027-01-17 14:00:00'),
  (24, 12, 15, 27000, 'Siófok-Kiliti', '2027-01-22 16:30:00'),
  (25, 19, 16, 33000, 'Budaörs repülőtér', '2027-01-27 09:00:00'),
  (26, 26, 19, 90000, 'Fertőszentmiklós', '2027-02-01 11:00:00'),
  (27, 3, 1, 54000, 'Siófok-Kiliti', '2027-02-06 14:00:00'),
  (28, 10, 2, 36000, 'Budaörs repülőtér', '2027-02-11 16:30:00'),
  (29, 17, 3, 39000, 'Fertőszentmiklós', '2027-02-16 09:00:00'),
  (30, 24, 4, 51000, 'Siófok-Kiliti', '2027-02-21 11:00:00');

