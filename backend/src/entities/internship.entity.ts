import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from "typeorm";
import { Hospital } from "./hospital.entity";
import { HospitalService } from "./hospitalService.entity";
import { InternshipApplication } from "./internshipApplication.entity";

@Entity('internships')
export class Internship {
  @PrimaryGeneratedColumn()
  id?: number;

  @Column()
  title?: string;

  @Column("text")
  description?: string;

  @Column()
  duration?: string;

  @ManyToOne(() => HospitalService, service => service.internships, { eager: true })
  hospitalService?: HospitalService;

  @Column({ type: "int" })
  slots?: number;

  @ManyToOne(() => Hospital, hospital => hospital.internships)
  hospital?: Hospital;

  @CreateDateColumn()
  createdAt?: Date;

  @UpdateDateColumn()
  updatedAt?: Date;

  @OneToMany(() => InternshipApplication, app => app.internship)
  applications?: InternshipApplication[];
}