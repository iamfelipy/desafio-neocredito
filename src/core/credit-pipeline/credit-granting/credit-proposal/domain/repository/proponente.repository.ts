import { IRepository } from "@/core/@shared/domain/repository/repository-interface";
import { Proponente } from "../entities/proponente.entity";

export interface IProponenteRepository
  extends IRepository<Proponente> {}