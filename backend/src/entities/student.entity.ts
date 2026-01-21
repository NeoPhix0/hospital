import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, OneToOne, JoinColumn } from "typeorm";
import { InternshipApplication } from "./internshipApplication.entity";
import { Evaluation } from "./evaluation.entity";
import { User } from "./user.entity";

@Entity("students")
export class Student {
  @PrimaryGeneratedColumn()
  id!: number;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user!: User;

  @Column()
  firstName!: string;

  @Column()
  lastName!: string;

  @Column("text", { array: true, nullable: true })
  piecesJustificatives?: string[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => InternshipApplication, application => application.student)
  applications?: InternshipApplication[];

  @OneToMany(() => Evaluation, evaluation => evaluation.student)
  evaluations?: Evaluation[];
}
