import { Entity, PrimaryGeneratedColumn, ManyToOne, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { Student } from "./student.entity";
import { Doctor } from "./doctor.entity";

@Entity("evaluations")
export class Evaluation {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Student, student => student.evaluations, { nullable: false })
  student?: Student;

  @ManyToOne(() => Doctor, doctor => doctor.evaluations, { nullable: false })
  doctor?: Doctor;

  @Column({ type: "int" })
  score!: number; // note globale

  @Column("text", { nullable: true })
  comments?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
