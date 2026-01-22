import { AppDataSource } from "../config/data-source";
import { Doctor } from "../entities/doctor.entity";
import { InternshipApplication, ApplicationStatus } from "../entities/internshipApplication.entity";
import { Evaluation } from "../entities/evaluation.entity";
import { User } from "../entities/user.entity";

export const getDoctorProfile = async (userId: number) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const doctor = await doctorRepo.findOne({
    where: { user: { id: userId } },
    relations: ['user', 'hospital', 'services', 'evaluations'],
  });
  return doctor;
};

export const updateDoctorProfile = async (userId: number, data: { firstName: string; lastName: string }) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const doctor = await doctorRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  doctor.firstName = data.firstName;
  doctor.lastName = data.lastName;
  return doctorRepo.save(doctor);
};

export const getApplicationsForDoctor = async (userId: number) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const doctor = await doctorRepo.findOne({
    where: { user: { id: userId } },
    relations: ['services'],
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  // Si le médecin n'a pas de services assignés, retourner un tableau vide
  if (!doctor.services || doctor.services.length === 0) {
    return [];
  }

  const serviceIds = doctor.services.map(s => s.id);
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);
  
  // Chercher les candidatures seulement pour les services du médecin
  return applicationRepo
    .createQueryBuilder('app')
    .leftJoinAndSelect('app.student', 'student')
    .leftJoinAndSelect('student.user', 'user')
    .leftJoinAndSelect('app.internship', 'internship')
    .leftJoinAndSelect('internship.hospitalService', 'service')
    .where('internship.hospitalService.id IN (:...serviceIds)', { serviceIds })
    .getMany();
};

export const acceptApplication = async (userId: number, applicationId: number) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);

  const doctor = await doctorRepo.findOne({
    where: { user: { id: userId } },
    relations: ['services'],
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  if (!doctor.services || doctor.services.length === 0) {
    throw new Error("Doctor has no services assigned");
  }

  const application = await applicationRepo.findOne({
    where: { id: applicationId },
    relations: ['internship', 'internship.hospitalService'],
  });

  if (!application) {
    throw new Error("Application not found");
  }

  // Vérifier que le médecin a le droit de valider cette candidature
  const isAuthorized = doctor.services.some(service => service.id === application.internship?.hospitalService?.id);
  if (!isAuthorized) {
    throw new Error("Application not found or unauthorized");
  }

  application.status = ApplicationStatus.ACCEPTED;
  return applicationRepo.save(application);
};

export const rejectApplication = async (userId: number, applicationId: number) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);

  const doctor = await doctorRepo.findOne({
    where: { user: { id: userId } },
    relations: ['services'],
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  if (!doctor.services || doctor.services.length === 0) {
    throw new Error("Doctor has no services assigned");
  }

  const application = await applicationRepo.findOne({
    where: { id: applicationId },
    relations: ['internship', 'internship.hospitalService'],
  });

  if (!application) {
    throw new Error("Application not found");
  }

  // Vérifier que le médecin a le droit de rejeter cette candidature
  const isAuthorized = doctor.services.some(service => service.id === application.internship?.hospitalService?.id);
  if (!isAuthorized) {
    throw new Error("Application not found or unauthorized");
  }

  application.status = ApplicationStatus.REJECTED;
  return applicationRepo.save(application);
};

export const createEvaluation = async (
  userId: number,
  data: { studentId: number; score: number; comments?: string }
) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const evaluationRepo = AppDataSource.getRepository(Evaluation);

  const doctor = await doctorRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  if (data.score < 0 || data.score > 20) {
    throw new Error("Score must be between 0 and 20");
  }

  const newEvaluation = evaluationRepo.create({
    doctor,
    student: { id: data.studentId },
    score: data.score,
    comments: data.comments,
  });

  return evaluationRepo.save(newEvaluation);
};

export const updateEvaluation = async (userId: number, evaluationId: number, data: { score?: number; comments?: string }) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const evaluationRepo = AppDataSource.getRepository(Evaluation);

  const doctor = await doctorRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  const evaluation = await evaluationRepo.findOne({
    where: { id: evaluationId, doctor: { id: doctor.id } },
  });

  if (!evaluation) {
    throw new Error("Evaluation not found or unauthorized");
  }

  if (data.score !== undefined) {
    if (data.score < 0 || data.score > 20) {
      throw new Error("Score must be between 0 and 20");
    }
    evaluation.score = data.score;
  }

  if (data.comments !== undefined) {
    evaluation.comments = data.comments;
  }

  return evaluationRepo.save(evaluation);
};

export const getDoctorEvaluations = async (userId: number) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const doctor = await doctorRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  const evaluationRepo = AppDataSource.getRepository(Evaluation);
  return evaluationRepo.find({
    where: { doctor: { id: doctor.id } },
    relations: ['student', 'student.user'],
  });
};

export const getDoctorDashboard = async (userId: number) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);
  const evaluationRepo = AppDataSource.getRepository(Evaluation);
  
  const doctor = await doctorRepo.findOne({
    where: { user: { id: userId } },
    relations: ['user', 'hospital', 'services'],
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  // Get applications through doctor's services
  let applications: InternshipApplication[] = [];
  if (doctor.services && doctor.services.length > 0) {
    const serviceIds = doctor.services.map(s => s.id);
    
    // Get all applications and filter by service
    const allApplications = await applicationRepo.find({
      relations: ['student', 'student.user', 'internship', 'internship.hospitalService', 'internship.hospital'],
    });
    
    // Filter applications where the internship belongs to doctor's services
    applications = allApplications.filter(app => 
      app.internship && app.internship.hospitalService && serviceIds.includes(app.internship.hospitalService.id)
    );
  }

  const pendingCount = applications.filter(a => a.status === ApplicationStatus.PENDING).length;
  const acceptedCount = applications.filter(a => a.status === ApplicationStatus.ACCEPTED).length;
  const rejectedCount = applications.filter(a => a.status === ApplicationStatus.REJECTED).length;

  // Get recent applications (latest 5)
  const recentApplications = applications
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
    .slice(0, 5)
    .map(app => ({
      id: app.id,
      studentName: `${app.student?.firstName || ''} ${app.student?.lastName || ''}`,
      service: app.internship?.hospitalService?.name || 'Unknown',
      internshipTitle: app.internship?.title || 'Unknown',
      status: app.status,
      appliedDate: app.createdAt,
    }));

  // Get evaluations count
  const evaluations = await evaluationRepo.find({
    where: { doctor: { id: doctor.id } },
  });

  return {
    doctorName: `${doctor.firstName} ${doctor.lastName}`,
    service: doctor.services?.map(s => s.name).join(', ') || 'No service assigned',
    applicationStats: {
      total: applications.length,
      pending: pendingCount,
      accepted: acceptedCount,
      rejected: rejectedCount,
    },
    recentApplications,
    evaluationsCount: evaluations.length,
  };
};
