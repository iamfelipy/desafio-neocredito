import { InMemoryRepository } from "@/core/@shared/infra/db/in-memory/in-memory.repository";
import { Proponente } from "../../../domain/entities/proponente.entity";
import { IProponenteRepository } from "../../../domain/repository/proponente.repository";

export class ProposalInMemoryRepository extends InMemoryRepository<Proponente> implements IProponenteRepository {}