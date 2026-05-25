import { InMemoryRepository } from "@/core/@shared/infra/db/in-memory/in-memory.repository";
import { Actor } from "../../../domain/entities/actor.entity";
import { IActorRepository } from "../../../domain/repository/actor.repository";

export class ActorInMemoryRepository extends InMemoryRepository<Actor> 
implements IActorRepository {}