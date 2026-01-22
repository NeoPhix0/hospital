import { AppDataSource } from "../config/data-source";
import { Hospital } from "../entities/hospital.entity";
import { Internship } from "../entities/internship.entity";
import { InternshipApplication, ApplicationStatus } from "../entities/internshipApplication.entity";
import { HospitalService } from "../entities/hospitalService.entity";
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
  const serviceRepo = AppDataSource.getRepository(HospitalService);

  const hospital = await hospitalRepo.findOne({
    where: { user: { id: userId } },
  });

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  // Trouver le service par nom
  const hospitalService = await serviceRepo.findOne({
    where: { name: data.service, hospital: { id: hospital.id } },
  });

  if (!hospitalService) {
    throw new Error(`Service "${data.service}" not found for this hospital`);
  }

  const newInternship = internshipRepo.create({
    title: data.title,
    description: data.description,
    duration: data.duration,
    slots: data.slots,
    hospital,
    hospitalService,
  });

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
    relations: ['internships', 'services'],
  });

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  console.log('Dashboard for userId:', userId, '-> hospitalId:', hospital.id, '-> hospitalName:', hospital.name);

  const applicationRepo = AppDataSource.getRepository(InternshipApplication);
  
  // Vérifier les stages avec hospitalServiceId null
  const internshipRepo = AppDataSource.getRepository(Internship);
  const internshipsWithNullService = await internshipRepo
    .createQueryBuilder('internship')
    .where('internship.hospitalId = :hospitalId', { hospitalId: hospital.id })
    .andWhere('internship.hospitalServiceId IS NULL')
    .getMany();
  
  console.log('Internships with null hospitalService:', internshipsWithNullService.length);
  console.log('Null service internship IDs:', internshipsWithNullService.map(i => ({ id: i.id, title: i.title })));

  // Compter les stages qui ont des candidatures (en ignorant les services null)
  const internshipsWithApplications = await applicationRepo
    .createQueryBuilder('app')
    .select('COUNT(DISTINCT app.internshipId)', 'count')
    .leftJoin('app.internship', 'internship')
    .leftJoin('internship.hospital', 'hospital')
    .where('hospital.id = :hospitalId', { hospitalId: hospital.id })
    .getRawOne();

  const internshipsWithApplicationsCount = parseInt(internshipsWithApplications?.count || '0');
  
  // Compter directement avec des requêtes simples
  const acceptedApplications = await applicationRepo
    .createQueryBuilder('app')
    .leftJoin('app.internship', 'internship')
    .leftJoin('internship.hospital', 'hospital')
    .where('hospital.id = :hospitalId', { hospitalId: hospital.id })
    .andWhere('app.status = :status', { status: ApplicationStatus.ACCEPTED })
    .getCount();

  const pendingApplications = await applicationRepo
    .createQueryBuilder('app')
    .leftJoin('app.internship', 'internship')
    .leftJoin('internship.hospital', 'hospital')
    .where('hospital.id = :hospitalId', { hospitalId: hospital.id })
    .andWhere('app.status = :status', { status: ApplicationStatus.PENDING })
    .getCount();

  const rejectedApplications = await applicationRepo
    .createQueryBuilder('app')
    .leftJoin('app.internship', 'internship')
    .leftJoin('internship.hospital', 'hospital')
    .where('hospital.id = :hospitalId', { hospitalId: hospital.id })
    .andWhere('app.status = :status', { status: ApplicationStatus.REJECTED })
    .getCount();

  const result = {
    hospitalName: hospital.name,
    address: hospital.address,
    totalServices: hospital.services?.length || 0,
    totalInternships: hospital.internships?.length || 0,
    acceptedStudents: acceptedApplications,
    pendingApplications,
    rejectedApplications,
    totalApplications: acceptedApplications + pendingApplications + rejectedApplications,
    internshipsWithNullService: internshipsWithNullService.length, // Pour debug
    recentInternships: hospital.internships?.slice(-3).map(internship => ({
      id: internship.id,
      title: internship.title,
      description: internship.description,
      duration: internship.duration,
      slots: internship.slots,
      hospitalService: internship.hospitalService ? {
        name: internship.hospitalService.name
      } : null
    })) || [],
  };

  console.log('Final dashboard result:', result);
  return result;
};
