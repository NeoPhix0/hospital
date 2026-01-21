// @ts-ignore
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Student } from '../entities/student.entity';
import { InternshipApplication } from '../entities/internshipApplication.entity';
import { Evaluation } from '../entities/evaluation.entity';
import { Internship } from '../entities/internship.entity';

export class ExportService {
  /**
   * Export student profile as PDF
   */
  async exportStudentProfilePDF(studentId: number, res: Response): Promise<void> {
    const studentRepository = AppDataSource.getRepository(Student);
    
    const student = await studentRepository.findOne({
      relations: ['user'],
      where: { id: studentId },
    });
    if (!student) throw new Error('Student not found');

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="student_${studentId}_profile.pdf"`);

    doc.pipe(res);

    // Title
    doc.fontSize(20).font('Helvetica-Bold').text('Student Profile', { align: 'center' });
    doc.moveDown();

    // Student Info
    doc.fontSize(12).font('Helvetica-Bold').text('Personal Information', { underline: true });
    doc.fontSize(10).font('Helvetica').text(`Name: ${student.firstName} ${student.lastName}`);
    doc.text(`Email: ${student.user?.email}`);
    doc.text(`Student ID: ${student.id}`);
    doc.moveDown();

    // Documents
    if (student.piecesJustificatives && student.piecesJustificatives.length > 0) {
      doc.fontSize(12).font('Helvetica-Bold').text('Documents', { underline: true });
      student.piecesJustificatives.forEach((doc_path: string, index: number) => {
        doc.fontSize(10).font('Helvetica').text(`${index + 1}. ${doc_path}`);
      });
    }

    doc.end();
  }

  /**
   * Export student applications as PDF
   */
  async exportApplicationsPDF(studentId: number, res: Response): Promise<void> {
    const applicationRepository = AppDataSource.getRepository(InternshipApplication);
    
    const applications = await applicationRepository.find({
      relations: ['internship', 'internship.hospital', 'internship.hospitalService'],
      where: { student: { id: studentId } },
      order: { createdAt: 'DESC' },
    });

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="applications_${studentId}.pdf"`);

    doc.pipe(res);

    // Title
    doc.fontSize(16).font('Helvetica-Bold').text('Internship Applications', { align: 'center' });
    doc.moveDown();

    if (applications.length === 0) {
      doc.fontSize(10).font('Helvetica').text('No applications found.');
      doc.end();
      return;
    }

    // Applications table
    doc.fontSize(10).font('Helvetica-Bold').text('Application History');
    doc.moveDown(0.3);

    applications.forEach((app, index) => {
      doc.fontSize(9).font('Helvetica-Bold').text(`${index + 1}. ${app.internship?.title}`, { underline: true });
      doc.fontSize(9).font('Helvetica').text(`Hospital: ${app.internship?.hospital?.name}`);
      doc.text(`Service: ${app.internship?.hospitalService?.name}`);
      doc.text(`Status: ${app.status}`);
      doc.text(`Applied: ${new Date(app.createdAt!).toLocaleDateString()}`);
      doc.moveDown(0.3);
    });

    doc.end();
  }

  /**
   * Export students list as Excel
   */
  async exportStudentsExcel(res: Response, limit: number = 1000): Promise<void> {
    const studentRepository = AppDataSource.getRepository(Student);
    
    const students = await studentRepository.find({
      relations: ['user'],
      take: limit,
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
      { header: 'Application ID', key: 'id', width: 12 },
      { header: 'Student', key: 'student', width: 20 },
      { header: 'Internship', key: 'internship', width: 25 },
      { header: 'Hospital', key: 'hospital', width: 20 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Applied Date', key: 'appliedDate', width: 15 },
    ];

    // Add data
    applications.forEach(app => {
      worksheet.addRow({
        id: app.id,
        student: `${app.student?.firstName} ${app.student?.lastName}`,
        internship: app.internship?.title,
        hospital: app.internship?.hospital?.name,
        status: app.status,
        appliedDate: new Date(app.createdAt!).toLocaleDateString(),
      });
    });

    // Style headers
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF366092' } };

    if (!res) throw new Error('Response object required');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="applications.xlsx"');

    await workbook.xlsx.write(res);
  }

  /**
   * Export evaluations as PDF
   */
  async exportEvaluationsPDF(studentId: number, res: Response): Promise<void> {
    const evaluationRepository = AppDataSource.getRepository(Evaluation);
    
    const evaluations = await evaluationRepository.find({
      relations: ['doctor'],
      where: { student: { id: studentId } },
      order: { createdAt: 'DESC' },
    });

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="evaluations_${studentId}.pdf"`);

    doc.pipe(res);

    // Title
    doc.fontSize(16).font('Helvetica-Bold').text('Internship Evaluations', { align: 'center' });
    doc.moveDown();

    if (evaluations.length === 0) {
      doc.fontSize(10).font('Helvetica').text('No evaluations found.');
      doc.end();
      return;
    }

    evaluations.forEach((evaluation, index) => {
      doc.fontSize(10).font('Helvetica-Bold').text(`Evaluation ${index + 1}`, { underline: true });
      doc.fontSize(9).font('Helvetica').text(`Doctor: ${evaluation.doctor?.firstName} ${evaluation.doctor?.lastName || ''}`);
      doc.text(`Score: ${evaluation.score}/20`);
      if (evaluation.comments) {
        doc.text(`Comments: ${evaluation.comments}`);
      }
      doc.text(`Date: ${new Date(evaluation.createdAt!).toLocaleDateString()}`);
      doc.moveDown(0.5);
    });

    doc.end();
  }
}
