import { AppDataSource } from "../config/data-source";
import { Hospital } from "../entities/hospital.entity";
import { Internship } from "../entities/internship.entity";
import { InternshipApplication, ApplicationStatus } from "../entities/internshipApplication.entity";
import { User } from "../entities/user.entity";

export const getHospitalProfile = async (userId: number) => {
  const hospitalRepo = AppDataSource.getRepository(Hospital);
  const hospital = await hospitalRepo.findOne({
    where: { user: { id: userId } },
    relations: ['user', 'internships'],
  });
  return hospital;
};

export const updateHospitalProfile = async (userId: number, data: { name?: string; address?: string; phone?: string }) => {
  const hospitalRepo = AppDataSource.getRepository(Hospital);
  const hospital = await hospitalRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  if (data.name) hospital.name = data.name;
  if (data.address) hospital.address = data.address;
  if (data.phone) hospital.phone = data.phone;

  return hospitalRepo.save(hospital);
};

export const createInternshipAnnouncement = async (
  userId: number,
  data: { title: string; description: string; duration: string; service: string; slots: number }
) => {
  const hospitalRepo = AppDataSource.getRepository(Hospital);
  const internshipRepo = AppDataSource.getRepository(Internship);

  const hospital = await hospitalRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  const newInternship = internshipRepo.create({
    title: data.title,
    description: data.description,
    duration: data.duration,
    slots: data.slots,
    hospital,
  } as any);

  return internshipRepo.save(newInternship);
};

export const updateInternshipAnnouncement = async (
  userId: number,
  internshipId: number,
  data: { title?: string; description?: string; duration?: string; service?: string; slots?: number }
) => {
  const hospitalRepo = AppDataSource.getRepository(Hospital);
  const internshipRepo = AppDataSource.getRepository(Internship);

  const hospital = await hospitalRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  const internship = await internshipRepo.findOne({
    where: { id: internshipId, hospital: { id: hospital.id } },
  });

  if (!internship) {
    throw new Error("Internship not found or unauthorized");
  }

  if (data.title) internship.title = data.title;
  if (data.description) internship.description = data.description;
  if (data.duration) internship.duration = data.duration;
  if (data.slots !== undefined) internship.slots = data.slots;

  return internshipRepo.save(internship);
};

export const getInternshipAnnouncements = async (userId: number) => {
  const hospitalRepo = AppDataSource.getRepository(Hospital);
  const hospital = await hospitalRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  const internshipRepo = AppDataSource.getRepository(Internship);
  return internshipRepo.find({
    where: { hospital: { id: hospital.id } },
    relations: ['applications'],
  });
};

export const getApplicationsForHospital = async (userId: number) => {
  const hospitalRepo = AppDataSource.getRepository(Hospital);
  const hospital = await hospitalRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  const applicationRepo = AppDataSource.getRepository(InternshipApplication);
  return applicationRepo.find({
    where: { internship: { hospital: { id: hospital.id } } },
    relations: ['student', 'student.user', 'internship'],
  });
};

export const getHospitalDashboard = async (userId: number) => {
  const hospitalRepo = AppDataSource.getRepository(Hospital);
  const hospital = await hospitalRepo.findOne({
    where: { user: { id: userId } },
    relations: ['internships'],
  });

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  const applicationRepo = AppDataSource.getRepository(InternshipApplication);
  const acceptedApplications = await applicationRepo.count({
    where: { internship: { hospital: { id: hospital.id } }, status: ApplicationStatus.ACCEPTED },
  });

  const pendingApplications = await applicationRepo.count({
    where: { internship: { hospital: { id: hospital.id } }, status: ApplicationStatus.PENDING },
  });

  return {
    totalServices: hospital.internships?.length || 0,
    totalInternships: hospital.internships?.length || 0,
    acceptedStudents: acceptedApplications,
    pendingApplications,
  };
};
