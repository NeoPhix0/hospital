import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from "typeorm";
import { Student } from "./student.entity";
import { Internship } from "./internship.entity";

export enum ApplicationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED"
}

@Entity('internship_applications')
export class InternshipApplication {
  @PrimaryGeneratedColumn()
  id?: number;

  @ManyToOne(() => Student, student => student.applications)
  student?: Student;

  @ManyToOne(() => Internship, internship => internship.applications)
  internship?: Internship;

  @Column({
    type: "enum",
    enum: ApplicationStatus,
    default: ApplicationStatus.PENDING
  })
  status?: ApplicationStatus;

  @CreateDateColumn()
  createdAt?: Date;

  @UpdateDateColumn()
  updatedAt?: Date;
}