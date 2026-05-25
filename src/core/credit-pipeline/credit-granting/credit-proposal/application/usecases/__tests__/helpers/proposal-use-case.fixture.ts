import { ActorInMemoryRepository } from "../../../../infra/db/in-memory/actor-in-memory.repository";
import { ProposalInMemoryRepository as ProponenteInMemoryRepository } from "../../../../infra/db/in-memory/proponente-in-memory.repository";
import { ProposalInMemoryRepository } from "../../../../infra/db/in-memory/proposal-in-memory.repository";
import { Operator } from "../../../../domain/entities/operator.entity";
import { Proponente } from "../../../../domain/entities/proponente.entity";
import { Proposal } from "../../../../domain/entities/proposal.entity";
import { CreateProposalUseCase } from "../../create-proposal.use-case";
import { ProposalStatus } from "../../../../domain/entities/proposal.entity";

const TEST_PROPONENTE_ID = "123e4567-e89b-12d3-a456-426614174001";

export type ProposalUseCaseFixture = {
  actorRepository: ActorInMemoryRepository;
  proponenteRepository: ProponenteInMemoryRepository;
  proposalRepository: ProposalInMemoryRepository;
  operator: Operator;
  proponente: Proponente;
};

function createTestProponente(): Proponente {
  return { id: TEST_PROPONENTE_ID, ownerId: null } as Proponente;
}

export async function setupProposalUseCaseFixture(): Promise<ProposalUseCaseFixture> {
  const proponenteRepository = new ProponenteInMemoryRepository();
  const actorRepository = new ActorInMemoryRepository();
  const proposalRepository = new ProposalInMemoryRepository(proponenteRepository);

  const operator = Operator.create({
    name: "Operator Integration",
    cpf: "12345678901",
  });
  await actorRepository.insert(operator);

  const proponente = createTestProponente();
  await proponenteRepository.insert(proponente);

  return {
    actorRepository,
    proponenteRepository,
    proposalRepository,
    operator,
    proponente,
  };
}

export async function seedDraftProposal(fixture: ProposalUseCaseFixture) {
  const proposal = Proposal.create(
    {
      proponenteId: fixture.proponente.id,
      requestedAmount: 10000,
      numberOfInstallments: 12,
      ownerId: fixture.operator.id,
    },
    fixture.operator,
    fixture.proponente,
  );

  await fixture.proposalRepository.insert(proposal);

  return {
    id: proposal.id,
    proponenteId: proposal.proponenteId,
    requestedAmount: proposal.requestedAmount,
    numberOfInstallments: proposal.numberOfInstallments,
    status: proposal.status,
    ownerId: proposal.ownerId,
  };
}

export async function seedDraftProposalViaUseCase(fixture: ProposalUseCaseFixture) {
  const createUseCase = new CreateProposalUseCase(
    fixture.proposalRepository,
    fixture.actorRepository,
    fixture.proponenteRepository,
  );

  return createUseCase.execute({
    proponenteId: fixture.proponente.id,
    requestedAmount: 10000,
    numberOfInstallments: 12,
    proposalCreatorId: fixture.operator.id,
  });
}

export { ProposalStatus };
