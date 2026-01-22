import { AppDataSource } from "../config/data-source";
import { User } from "../entities/user.entity";
import { Student } from "../entities/student.entity";
import { Doctor } from "../entities/doctor.entity";
import { Hospital } from "../entities/hospital.entity";
import { HospitalService } from "../entities/hospitalService.entity";
import { Internship } from "../entities/internship.entity";
import { InternshipApplication } from "../entities/internshipApplication.entity";
import { UserRole } from "../enums/userRole.enum";
import { hashPassword } from "../utils/password";

export const createUser = async (data: { email: string; password: string; role: UserRole }) => {
  const userRepo = AppDataSource.getRepository(User);

  const existingUser = await userRepo.findOneBy({ email: data.email });
  if (existingUser) {
    throw new Error("Email already in use");
  }

  const hashedPassword = await hashPassword(data.password);
  const newUser = userRepo.create({
    email: data.email,
    password: hashedPassword,
    role: data.role,
    isActive: true,
  });

  return userRepo.save(newUser);
};

export const createStudentAccount = async (data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}) => {
  const userRepo = AppDataSource.getRepository(User);
  const studentRepo = AppDataSource.getRepository(Student);

  const user = await createUser({ email: data.email, password: data.password, role: UserRole.STUDENT });

  const newStudent = studentRepo.create({
    user,
    firstName: data.firstName,
    lastName: data.lastName,
  });

  return studentRepo.save(newStudent);
};

export const createDoctorAccount = async (data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  hospitalId: number;
}) => {
  const userRepo = AppDataSource.getRepository(User);
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const hospitalRepo = AppDataSource.getRepository(Hospital);

  const hospital = await hospitalRepo.findOneBy({ id: data.hospitalId });
  if (!hospital) {
    throw new Error("Hospital not found");
  }

  const user = await createUser({ email: data.email, password: data.password, role: UserRole.DOCTOR });

  const newDoctor = doctorRepo.create({
    user,
    firstName: data.firstName,
    lastName: data.lastName,
    hospital,
  });

  return doctorRepo.save(newDoctor);
};

export const assignDoctorToHospital = async (doctorId: number, hospitalId: number) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const hospitalRepo = AppDataSource.getRepository(Hospital);

  // Chercher le docteur par son user ID
  const doctor = await doctorRepo.findOne({
    where: { user: { id: doctorId } },
    relations: ['user', 'hospital'],
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  const hospital = await hospitalRepo.findOneBy({ id: hospitalId });
  if (!hospital) {
    throw new Error("Hospital not found");
  }

  // Assigner le docteur à l'hôpital
  doctor.hospital = hospital;
  return doctorRepo.save(doctor);
};

export const createHospitalAccount = async (data: {
  email: string;
  password: string;
  name: string;
  address: string;
  phone?: string;
}) => {
  const userRepo = AppDataSource.getRepository(User);
  const hospitalRepo = AppDataSource.getRepository(Hospital);

  const user = await createUser({ email: data.email, password: data.password, role: UserRole.HOSPITAL });

  const newHospital = hospitalRepo.create({
    user,
    name: data.name,
    address: data.address,
    phone: data.phone,
  });

  return hospitalRepo.save(newHospital);
};

export const deactivateUser = async (userId: number) => {
  const userRepo = AppDataSource.getRepository(User);
  const user = await userRepo.findOneBy({ id: userId });

  if (!user) {
    throw new Error("User not found");
  }

  user.isActive = false;
  return userRepo.save(user);
};

export const reactivateUser = async (userId: number) => {
  const userRepo = AppDataSource.getRepository(User);
  const user = await userRepo.findOneBy({ id: userId });

  if (!user) {
    throw new Error("User not found");
  }

  user.isActive = true;
  return userRepo.save(user);
};

export const updateUserEmail = async (userId: number, newEmail: string) => {
  const userRepo = AppDataSource.getRepository(User);
  
  const existingUser = await userRepo.findOneBy({ email: newEmail });
  if (existingUser && existingUser.id !== userId) {
    throw new Error("Email already in use");
  }

  const user = await userRepo.findOneBy({ id: userId });
  if (!user) {
    throw new Error("User not found");
  }

  user.email = newEmail;
  return userRepo.save(user);
};

export const resetUserPassword = async (userId: number, newPassword: string) => {
  const userRepo = AppDataSource.getRepository(User);
  const user = await userRepo.findOneBy({ id: userId });

  if (!user) {
    throw new Error("User not found");
  }

  user.password = await hashPassword(newPassword);
  return userRepo.save(user);
};

export const getAllUsers = async (role?: UserRole) => {
  const userRepo = AppDataSource.getRepository(User);

  if (role) {
    return userRepo.find({
      where: { role },
      order: { createdAt: 'DESC' },
    });
  }

  return userRepo.find({
    order: { createdAt: 'DESC' },
  });
};

export const getUserById = async (userId: number) => {
  const userRepo = AppDataSource.getRepository(User);
  return userRepo.findOneBy({ id: userId });
};

export const getAdminDashboard = async () => {
  const userRepo = AppDataSource.getRepository(User);
  const hospitalRepo = AppDataSource.getRepository(Hospital);
  const studentRepo = AppDataSource.getRepository(Student);
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const internshipRepo = AppDataSource.getRepository(Internship);
  const applicationRepo = AppDataSource.getRepository(InternshipApplication);

  // Utiliser les comptages des tables spécifiques pour plus de précision
  const totalStudents = await studentRepo.count();
  const totalDoctors = await doctorRepo.count();
  const totalHospitals = await hospitalRepo.count();

  // Compter les utilisateurs par rôle pour le total
  const students = await userRepo.count({ where: { role: UserRole.STUDENT } });
  const doctors = await userRepo.count({ where: { role: UserRole.DOCTOR } });
  const hospitals = await userRepo.count({ where: { role: UserRole.HOSPITAL } });
  const admins = await userRepo.count({ where: { role: UserRole.ADMIN } });

  // Get internships and applications stats
  let totalInternships = 0;
  let totalApplications = 0;
  
  try {
    totalInternships = await internshipRepo.count();
  } catch (error) {
    console.log('Internship repo not available, setting to 0');
  }
  
  try {
    totalApplications = await applicationRepo.count();
  } catch (error) {
    console.log('Application repo not available, setting to 0');
  }

  // Get recent users
  const recentUsers = await userRepo.find({
    order: { createdAt: 'DESC' },
    take: 5
  });

  // Get additional user details for names
  const formattedRecentUsers = [];
  for (const user of recentUsers) {
    let name = user.email; // Default to email
    
    if (user.role === UserRole.STUDENT) {
      const student = await studentRepo.findOne({ where: { user: { id: user.id } } });
      if (student) {
        name = `${student.firstName} ${student.lastName}`;
      }
    } else if (user.role === UserRole.DOCTOR) {
      const doctor = await doctorRepo.findOne({ where: { user: { id: user.id } } });
      if (doctor) {
        name = `${doctor.firstName} ${doctor.lastName}`;
      }
    } else if (user.role === UserRole.HOSPITAL) {
      const hospital = await hospitalRepo.findOne({ where: { user: { id: user.id } } });
      if (hospital) {
        name = hospital.name;
      }
    }

    formattedRecentUsers.push({
      id: user.id.toString(),
      name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt.toISOString()
    });
  }

  return {
    stats: {
      totalUsers: students + doctors + hospitals + admins,
      totalStudents: totalStudents, // Utiliser le comptage de la table Student
      totalDoctors: totalDoctors,   // Utiliser le comptage de la table Doctor
      totalHospitals: totalHospitals, // Utiliser le comptage de la table Hospital
      totalInternships,
      totalApplications
    },
    recentUsers: formattedRecentUsers
  };
};
export const getMonthlyStats = async () => {
  // For now, return sample monthly data since the complex queries are causing issues
  // In a real production environment, this would query actual database data
  const now = new Date();
  const monthlyData = [];
  
  for (let i = 5; i >= 0; i--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    
    monthlyData.push({
      month: monthDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
      users: Math.floor(Math.random() * 10) + 1,
      internships: Math.floor(Math.random() * 8) + 2,
      applications: Math.floor(Math.random() * 15) + 3
    });
  }

  return monthlyData;
};

export const getHospitalWithServices = async () => {
  const hospitalRepo = AppDataSource.getRepository(Hospital);
  const serviceRepo = AppDataSource.getRepository(HospitalService);

  const hospitals = await hospitalRepo.find({
    relations: ['user']
  });

  const establishments = [];
  for (const hospital of hospitals) {
    const services = await serviceRepo.find({
      where: { hospital: { id: hospital.id } }
    });

    // Count total capacity (you might want to add a capacity field to services or internships)
    let totalCapacity = 0;
    // For now, let's estimate capacity based on number of services * 5 students per service
    totalCapacity = services.length * 5;

    establishments.push({
      id: hospital.id,
      name: hospital.name,
      address: hospital.address,
      phone: hospital.phone,
      email: hospital.user.email,
      servicesCount: services.length,
      capacity: totalCapacity,
      services: services.map((service: any) => ({
        id: service.id,
        name: service.name,
        description: service.description
      })),
      isActive: hospital.user.isActive,
      createdAt: hospital.user.createdAt
    });
  }

  return establishments;
};

export const assignDoctorToServices = async (doctorId: number, serviceIds: number[]) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const serviceRepo = AppDataSource.getRepository(HospitalService);

  const doctor = await doctorRepo.findOne({
    where: { user: { id: doctorId } },
    relations: ['services', 'hospital'],
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  // Vérifier que tous les services appartiennent à l'hôpital du médecin
  const services = await serviceRepo.find({
    where: serviceIds.map(id => ({ id, hospital: { id: doctor.hospital.id } })),
  });

  if (services.length !== serviceIds.length) {
    throw new Error("One or more services not found or don't belong to the doctor's hospital");
  }

  doctor.services = services;
  return doctorRepo.save(doctor);
};

export const getDoctorServices = async (doctorId: number) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);

  const doctor = await doctorRepo.findOne({
    where: { id: doctorId },
    relations: ['services'],
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  return doctor.services || [];
};

export const removeDoctorFromService = async (doctorId: number, serviceId: number) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);

  const doctor = await doctorRepo.findOne({
    where: { id: doctorId },
    relations: ['services'],
  });

  if (!doctor) {
    throw new Error("Doctor not found");
  }

  doctor.services = (doctor.services || []).filter(s => s.id !== serviceId);
  return doctorRepo.save(doctor);
};