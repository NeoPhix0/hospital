import { AppDataSource } from "../config/data-source";
import { InternshipApplication } from "../entities/internshipApplication.entity";
import { Hospital } from "../entities/hospital.entity";

export const getHospitalApplicationsWithPagination = async (userId: number, query: any) => {
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);
  const hospitalRepo = AppDataSource.getRepository(Hospital);

  // Récupérer l'hôpital de l'utilisateur connecté
  const hospital = await hospitalRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  console.log('Applications for userId:', userId, '-> hospitalId:', hospital.id);

  const page = parseInt(query.page as string) || 1;
  const limit = parseInt(query.limit as string) || 10;
  const status = query.status as string;

  const queryBuilder = applicationRepo
    .createQueryBuilder('application')
    .leftJoinAndSelect('application.student', 'student')
    .leftJoinAndSelect('student.user', 'user')
    .leftJoinAndSelect('application.internship', 'internship')
    .leftJoinAndSelect('internship.hospitalService', 'service')
    .leftJoinAndSelect('service.hospital', 'hospital')
    .where('service.hospital.id = :hospitalId', { hospitalId: hospital.id })
    .orderBy('application.createdAt', 'DESC');

  // Filtrer par statut si spécifié
  if (status && status !== 'ALL') {
    queryBuilder.andWhere('application.status = :status', { status });
  }

  const offset = (page - 1) * limit;

  const [applications, total] = await queryBuilder
    .skip(offset)
    .take(limit)
    .getManyAndCount();

  return {
    data: applications,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};
