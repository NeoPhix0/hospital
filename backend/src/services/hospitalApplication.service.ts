import { AppDataSource } from "../config/data-source";
import { InternshipApplication, ApplicationStatus } from "../entities/internshipApplication.entity";
import { Hospital } from "../entities/hospital.entity";

export const acceptHospitalApplication = async (hospitalId: number, applicationId: number) => {
  const hospitalRepo = AppDataSource.getRepository(Hospital);
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);

  const hospital = await hospitalRepo.findOne({
    where: { id: hospitalId },
  });

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  const application = await applicationRepo.findOne({
    where: { id: applicationId },
    relations: ['internship', 'internship.hospitalService', 'internship.hospitalService.hospital'],
  });

  if (!application) {
    throw new Error("Application not found");
  }

  // Vérifier que l'application est pour un stage de cet hôpital
  if (application.internship?.hospitalService?.hospital?.id !== hospitalId) {
    throw new Error("Application does not belong to this hospital");
  }

  application.status = ApplicationStatus.ACCEPTED;
  return applicationRepo.save(application);
};

export const rejectHospitalApplication = async (hospitalId: number, applicationId: number) => {
  const hospitalRepo = AppDataSource.getRepository(Hospital);
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);

  const hospital = await hospitalRepo.findOne({
    where: { id: hospitalId },
  });

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  const application = await applicationRepo.findOne({
    where: { id: applicationId },
    relations: ['internship', 'internship.hospitalService', 'internship.hospitalService.hospital'],
  });

  if (!application) {
    throw new Error("Application not found");
  }

  // Vérifier que l'application est pour un stage de cet hôpital
  if (application.internship?.hospitalService?.hospital?.id !== hospitalId) {
    throw new Error("Application does not belong to this hospital");
  }

  application.status = ApplicationStatus.REJECTED;
  return applicationRepo.save(application);
};
