import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToOne, OneToOne, JoinColumn, ManyToMany, JoinTable } from "typeorm";
import { Hospital } from "./hospital.entity";
import { HospitalService } from "./hospitalService.entity";
import { Evaluation } from "./evaluation.entity";
import { User } from "./user.entity";

@Entity('doctors')
export class Doctor {
  @PrimaryGeneratedColumn()
  id!: number;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user!: User;

  @Column()
  firstName!: string;

  @Column()
  lastName!: string;

  @ManyToOne(() => Hospital, hospital => hospital.doctors)
  hospital!: Hospital;

  // Relation ManyToMany avec les services hospitaliers
  @ManyToMany(() => HospitalService, service => service.doctors)
  @JoinTable({ name: "doctor_hospital_service" })
  services?: HospitalService[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => Evaluation, evaluation => evaluation.doctor)
  evaluations?: Evaluation[];
}