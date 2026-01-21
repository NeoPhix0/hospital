import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Hospital } from '../entities/hospital.entity';
import { InternshipApplication, ApplicationStatus } from '../entities/internshipApplication.entity';
import { Student } from '../entities/student.entity';

export const getGlobalStats = async (req: Request, res: Response) => {
  try {
    const hospitalRepo = AppDataSource.getRepository(Hospital);
    const applicationRepo = AppDataSource.getRepository(InternshipApplication);
    const studentRepo = AppDataSource.getRepository(Student);

    const hospitals = await hospitalRepo.find({
      relations: ['internship'],
    });

    const totalStudents = await studentRepo.count();

    const studentsInInternship = await applicationRepo.count({
      where: { status: ApplicationStatus.ACCEPTED },
    });

    const studentsWithoutInsternship = totalStudents - studentsInInternship;

    const repartition = hospitals.map(hospital => ({
      hospital: hospital.name,
      services: hospital.internships?.map(i => i.hospitalService?.name),
      internshipsCount: hospital.internships?.length || 0,
    }));

    return res.status(200).json({
      totalStudents,
      studentsInInternship,
      studentsWithoutInsternship,
      repartition,
    });
  } catch (error) {
    console.error('Error fetching global stats:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}