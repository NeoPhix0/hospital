import { AppDataSource } from "../config/data-source";
import { Student } from "../entities/student.entity";
import { User } from "../entities/user.entity";
import { InternshipApplication, ApplicationStatus } from "../entities/internshipApplication.entity";
import { Evaluation } from "../entities/evaluation.entity";

export const getStudentProfile = async (userId: number) => {
  const studentRepo = AppDataSource.getRepository(Student);
  const student = await studentRepo.findOne({
    where: { user: { id: userId } },
    relations: ['user', 'applications', 'evaluations'],
  });
  return student;
};

export const updateStudentProfile = async (userId: number, data: { firstName: string; lastName: string }) => {
  const studentRepo = AppDataSource.getRepository(Student);
  const student = await studentRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  student.firstName = data.firstName;
  student.lastName = data.lastName;
  return studentRepo.save(student);
};

export const addPiecesJustificatives = async (userId: number, files: string[]) => {
  const studentRepo = AppDataSource.getRepository(Student);
  const student = await studentRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  student.piecesJustificatives = files;
  return studentRepo.save(student);
};

export const getStudentApplications = async (userId: number) => {
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);
  const applications = await applicationRepo.find({
    where: { student: { user: { id: userId } } },
    relations: ['internship', 'internship.hospital'],
  });
  return applications;
};

export const getStudentEvaluations = async (userId: number) => {
  const evaluationRepo = AppDataSource.getRepository(Evaluation);
  const evaluations = await evaluationRepo.find({
    where: { student: { user: { id: userId } } },
    relations: ['doctor'],
  });
  return evaluations;
};

export const applyToInternship = async (userId: number, internshipId: number) => {
  const studentRepo = AppDataSource.getRepository(Student);
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);

  const student = await studentRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!student) {
    throw new Error("Student not found");
  }

  const existingApplication = await applicationRepo.findOne({
    where: { student: { id: student.id }, internship: { id: internshipId } },
  });

  if (existingApplication) {
    throw new Error("Student has already applied to this internship");
  }

  const newApplication = applicationRepo.create({
    student,
    internship: { id: internshipId },
    status: ApplicationStatus.PENDING,
  });

  return applicationRepo.save(newApplication);
};
