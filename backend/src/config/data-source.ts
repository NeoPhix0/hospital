import { DataSource } from "typeorm";
import { Student } from "../entities/student.entity";
import { Doctor } from "../entities/doctor.entity";
import { Hospital } from "../entities/hospital.entity";
import { HospitalService } from "../entities/hospitalService.entity";
import { Internship } from "../entities/internship.entity";
import { InternshipApplication } from "../entities/internshipApplication.entity";
import { Evaluation } from "../entities/evaluation.entity";
import { User } from "../entities/user.entity";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  synchronize: true, // ⚠️ dev seulement
  logging: false,

  entities: [
    User,
    Student,
    Doctor,
    Hospital,
    HospitalService,
    Internship,
    InternshipApplication,
    Evaluation,
  ],});