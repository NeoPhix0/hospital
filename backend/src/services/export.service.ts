import PDFDocument from 'pdfkit';
import * as ExcelJS from 'exceljs';
import { Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Student } from '../entities/student.entity';
import { InternshipApplication } from '../entities/internshipApplication.entity';
import { Evaluation } from '../entities/evaluation.entity';
import { Internship } from '../entities/internship.entity';
import { User } from '../entities/user.entity';
import { Doctor } from '../entities/doctor.entity';
import { Hospital } from '../entities/hospital.entity';

export class ExportService {
  /**
   * Export student profile as PDF
   */
  async exportStudentProfilePDF(userId: number, res: Response): Promise<void> {
    try {
      console.log('=== Starting export for user ID:', userId);
      
      const studentRepository = AppDataSource.getRepository(Student);
      console.log('Repository created');
      
      // Find student by user ID (not student ID)
      const student = await studentRepository.findOne({
        relations: ['user'],
        where: { user: { id: userId } },
      });
      console.log('Student query executed, result:', student ? 'found' : 'not found');
      
      if (!student) {
        console.error('Student not found with user ID:', userId);
        res.status(404).json({ message: 'Student not found' });
        return;
      }

      console.log('Student data:', {
        studentId: student.id,
        userId: student.user?.id,
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.user?.email
      });

      // Simple PDF creation test
      const doc = new PDFDocument();
      console.log('PDFDocument created');
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="student_${student.id}_profile.pdf"`);
      console.log('Headers set');

      doc.pipe(res);
      console.log('Pipe created');

      // Add content
      doc.fontSize(20).font('Helvetica-Bold').text('Student Profile', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).font('Helvetica-Bold').text('Personal Information', { underline: true });
      doc.fontSize(10).font('Helvetica').text(`Name: ${student.firstName} ${student.lastName}`);
      doc.text(`Email: ${student.user?.email}`);
      doc.text(`Student ID: ${student.id}`);
      
      doc.end();
      console.log('PDF generation completed');
    } catch (error) {
      console.error('=== ERROR in PDF generation ===');
      console.error('Error type:', typeof error);
      console.error('Error message:', (error as any)?.message);
      console.error('Error stack:', (error as any)?.stack);
      console.error('Full error:', error);
      throw error;
    }
  }

  /**
   * Export students list as Excel
   */
  async exportStudentsExcel(res: Response, limit: number = 1000): Promise<void> {
    const studentRepository = AppDataSource.getRepository(Student);
    
    const students = await studentRepository.find({
      relations: ['user'],
      take: limit,
      order: { createdAt: 'DESC' },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Students');

    // Headers
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'First Name', key: 'firstName', width: 15 },
      { header: 'Last Name', key: 'lastName', width: 15 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Created At', key: 'createdAt', width: 15 },
    ];

    // Add data
    students.forEach(student => {
      worksheet.addRow({
        id: student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.user?.email,
        createdAt: student.createdAt?.toLocaleDateString(),
      });
    });

    // Style headers
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF366092' } };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="students.xlsx"');

    await workbook.xlsx.write(res);
  }

  /**
   * Export applications list as Excel
   */
  async exportApplicationsExcel(hospitalId?: number, res?: Response): Promise<void> {
    if (!res) throw new Error('Response object required');
    
    const applicationRepository = AppDataSource.getRepository(InternshipApplication);
    
    let applications = await applicationRepository.find({
      relations: ['student', 'internship', 'internship.hospital'],
      order: { createdAt: 'DESC' },
    });

    if (hospitalId) {
      applications = applications.filter(app => app.internship?.hospital?.id === hospitalId);
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Applications');

    // Headers
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Student', key: 'student', width: 20 },
      { header: 'Internship', key: 'internship', width: 25 },
      { header: 'Hospital', key: 'hospital', width: 20 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Applied Date', key: 'createdAt', width: 15 },
    ];

    // Add data
    applications.forEach(app => {
      worksheet.addRow({
        id: app.id,
        student: `${app.student?.firstName} ${app.student?.lastName}`,
        internship: app.internship?.title,
        hospital: app.internship?.hospital?.name,
        status: app.status,
        createdAt: app.createdAt?.toLocaleDateString(),
      });
    });

    // Style headers
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF366092' } };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="applications.xlsx"');

    await workbook.xlsx.write(res);
  }

  /**
   * Export hospitals list as Excel
   */
  async exportHospitalsExcel(res: Response): Promise<void> {
    const hospitalRepository = AppDataSource.getRepository(Hospital);
    
    const hospitals = await hospitalRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Hospitals');

    // Headers
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Address', key: 'address', width: 30 },
      { header: 'Phone', key: 'phone', width: 15 },
      { header: 'Created At', key: 'createdAt', width: 15 },
    ];

    // Add data
    hospitals.forEach(hospital => {
      worksheet.addRow({
        id: hospital.id,
        name: hospital.name,
        email: hospital.user?.email,
        address: hospital.address,
        phone: hospital.phone,
        createdAt: hospital.createdAt?.toLocaleDateString(),
      });
    });

    // Style headers
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF366092' } };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="hospitals.xlsx"');

    await workbook.xlsx.write(res);
  }

  /**
   * Export doctors list as Excel
   */
  async exportDoctorsExcel(res: Response): Promise<void> {
    const doctorRepository = AppDataSource.getRepository(Doctor);
    
    const doctors = await doctorRepository.find({
      relations: ['user', 'hospital'],
      order: { createdAt: 'DESC' },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Doctors');

    // Headers
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'First Name', key: 'firstName', width: 15 },
      { header: 'Last Name', key: 'lastName', width: 15 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Hospital', key: 'hospital', width: 20 },
      { header: 'Created At', key: 'createdAt', width: 15 },
    ];

    // Add data
    doctors.forEach(doctor => {
      worksheet.addRow({
        id: doctor.id,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        email: doctor.user?.email,
        hospital: doctor.hospital?.name,
        createdAt: doctor.createdAt?.toLocaleDateString(),
      });
    });

    // Style headers
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF366092' } };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="doctors.xlsx"');

    await workbook.xlsx.write(res);
  }

  /**
   * Export global statistics as PDF
   */
  async exportGlobalStatsPDF(res: Response): Promise<void> {
    const userRepository = AppDataSource.getRepository(User);
    const studentRepository = AppDataSource.getRepository(Student);
    const doctorRepository = AppDataSource.getRepository(Doctor);
    const hospitalRepository = AppDataSource.getRepository(Hospital);
    const internshipRepository = AppDataSource.getRepository(Internship);
    const applicationRepository = AppDataSource.getRepository(InternshipApplication);

    const totalUsers = await userRepository.count();
    const totalStudents = await studentRepository.count();
    const totalDoctors = await doctorRepository.count();
    const totalHospitals = await hospitalRepository.count();
    const totalInternships = await internshipRepository.count();
    const totalApplications = await applicationRepository.count();

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="global_stats.pdf"');

    doc.pipe(res);

    // Title
    doc.fontSize(20).font('Helvetica-Bold').text('Global Statistics', { align: 'center' });
    doc.moveDown();

    // Statistics
    doc.fontSize(14).font('Helvetica-Bold').text('User Statistics');
    doc.fontSize(12).font('Helvetica').text(`Total Users: ${totalUsers}`);
    doc.text(`Total Students: ${totalStudents}`);
    doc.text(`Total Doctors: ${totalDoctors}`);
    doc.text(`Total Hospitals: ${totalHospitals}`);
    doc.moveDown();

    doc.fontSize(14).font('Helvetica-Bold').text('Activity Statistics');
    doc.fontSize(12).font('Helvetica').text(`Total Internships: ${totalInternships}`);
    doc.text(`Total Applications: ${totalApplications}`);

    if (totalInternships > 0) {
      const applicationRate = ((totalApplications / totalInternships) * 100).toFixed(1);
      doc.text(`Application Rate: ${applicationRate}%`);
    }

    doc.end();
  }

  /**
   * Export student applications as PDF
   */
  async exportApplicationsPDF(userId: number, res: Response): Promise<void> {
    try {
      console.log('=== Starting applications PDF export for user:', userId);
      
      const applicationRepository = AppDataSource.getRepository(InternshipApplication);
      const applications = await applicationRepository.find({
        relations: ['student', 'student.user', 'internship', 'internship.hospital'],
        where: { student: { user: { id: userId } } },
        order: { createdAt: 'DESC' },
      });

      console.log('Found applications:', applications.length);

      const doc = new PDFDocument();
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="student_applications_${userId}.pdf"`);
      
      doc.pipe(res);

      // Header
      doc.fontSize(20).font('Helvetica-Bold').text('Student Applications', { align: 'center' });
      doc.moveDown();
      
      if (applications.length === 0) {
        doc.fontSize(14).font('Helvetica').text('No applications found.', { align: 'center' });
        doc.moveDown();
        doc.end();
        return;
      }

      // Applications list
      applications.forEach((app, index) => {
        doc.fontSize(16).font('Helvetica-Bold').text(`Application ${index + 1}`, { underline: true });
        doc.moveDown();
        
        doc.fontSize(12).font('Helvetica').text(`Student: ${app.student?.firstName || 'N/A'} ${app.student?.lastName || 'N/A'}`);
        doc.text(`Email: ${app.student?.user?.email || 'N/A'}`);
        
        doc.text(`Internship: ${app.internship?.title || 'N/A'}`);
        doc.text(`Hospital: ${app.internship?.hospital?.name || 'N/A'}`);
        doc.text(`Status: ${app.status}`);
        doc.text(`Applied: ${app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'N/A'}`);
        
        doc.moveDown();
        doc.text('');
      });

      doc.end();
    } catch (error) {
      console.error('Error exporting applications PDF:', error);
      throw error;
    }
  }

  /**
   * Export evaluations as PDF
   */
  async exportEvaluationsPDF(userId: number, res: Response): Promise<void> {
    try {
      console.log('=== Starting evaluations PDF export for user:', userId);
      
      const evaluationRepository = AppDataSource.getRepository(Evaluation);
      const evaluations = await evaluationRepository.find({
        relations: ['student', 'student.user', 'doctor', 'doctor.user'],
        where: { student: { user: { id: userId } } },
        order: { createdAt: 'DESC' },
      });

      console.log('Found evaluations:', evaluations.length);

      const doc = new PDFDocument();
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="student_evaluations_${userId}.pdf"`);
      
      doc.pipe(res);

      // Header
      doc.fontSize(20).font('Helvetica-Bold').text('Student Evaluations', { align: 'center' });
      doc.moveDown();
      
      if (evaluations.length === 0) {
        doc.fontSize(14).font('Helvetica').text('No evaluations found.', { align: 'center' });
        doc.moveDown();
        doc.end();
        return;
      }

      // Evaluations list
      evaluations.forEach((evaluation, index) => {
        doc.fontSize(16).font('Helvetica-Bold').text(`Evaluation ${index + 1}`, { underline: true });
        doc.moveDown();
        
        doc.fontSize(12).font('Helvetica').text(`Student: ${evaluation.student?.firstName || 'N/A'} ${evaluation.student?.lastName || 'N/A'}`);
        doc.text(`Email: ${evaluation.student?.user?.email || 'N/A'}`);
        
        doc.text(`Doctor: ${evaluation.doctor?.firstName || 'N/A'} ${evaluation.doctor?.lastName || 'N/A'}`);
        doc.text(`Doctor Email: ${evaluation.doctor?.user?.email || 'N/A'}`);
        doc.text(`Score: ${evaluation.score || 'N/A'}`);
        doc.text(`Comments: ${evaluation.comments || 'N/A'}`);
        doc.text(`Date: ${evaluation.createdAt ? new Date(evaluation.createdAt).toLocaleDateString() : 'N/A'}`);
        
        doc.moveDown();
        doc.text('');
      });

      doc.end();
    } catch (error) {
      console.error('Error exporting evaluations PDF:', error);
      throw error;
    }
  }
}
