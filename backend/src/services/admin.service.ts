import { AppDataSource } from "../config/data-source";
import { User } from "../entities/user.entity";
import { Student } from "../entities/student.entity";
import { Doctor } from "../entities/doctor.entity";
import { Hospital } from "../entities/hospital.entity";
import { HospitalService } from "../entities/hospitalService.entity";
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

  const totalStudents = await studentRepo.count();
  const totalDoctors = await doctorRepo.count();
  const totalHospitals = await hospitalRepo.count();

  const students = await userRepo.count({ where: { role: UserRole.STUDENT } });
  const doctors = await userRepo.count({ where: { role: UserRole.DOCTOR } });
  const hospitals = await userRepo.count({ where: { role: UserRole.HOSPITAL } });
  const admins = await userRepo.count({ where: { role: UserRole.ADMIN } });

  return {
    totalUsers: students + doctors + hospitals + admins,
    students,
    doctors,
    hospitals,
    admins,
    totalHospitalsWithServices: totalHospitals,
  };
};
export const assignDoctorToServices = async (doctorId: number, serviceIds: number[]) => {
  const doctorRepo = AppDataSource.getRepository(Doctor);
  const serviceRepo = AppDataSource.getRepository(HospitalService);

  const doctor = await doctorRepo.findOne({
    where: { id: doctorId },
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