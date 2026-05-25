import { IRepository } from "@/core/@shared/domain/repository/repository-interface";
import { Corban } from "../entities/corban.entity";

export interface ICorbanRepository
  extends IRepository<Corban> {}