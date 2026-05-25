import { InMemoryRepository } from "@/core/@shared/infra/db/in-memory/in-memory.repository";
import { Corban } from "../../../domain/entities/corban.entity";
import { ICorbanRepository } from "../../../domain/repository/corban.repository";

export class CorbanInMemoryRepository extends InMemoryRepository<Corban> 
implements ICorbanRepository {}