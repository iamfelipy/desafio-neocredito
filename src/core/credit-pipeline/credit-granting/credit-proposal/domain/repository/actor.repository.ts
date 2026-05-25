import { IRepository } from "@/core/@shared/domain/repository/repository-interface";
import { Actor } from "../entities/actor.entity";

export interface IActorRepository
  extends IRepository<Actor> {}