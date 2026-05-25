import { CreateProposalUseCase } from "../create-proposal.use-case";
import { ProposalStatus } from "../../../domain/entities/proposal.entity";
import { setupProposalUseCaseFixture } from "./helpers/proposal-use-case.fixture";

describe("CreateProposalUseCase Integration", () => {
  it("should create a proposal using in-memory repositories", async () => {
    const fixture = await setupProposalUseCaseFixture();

    const sut = new CreateProposalUseCase(
      fixture.proposalRepository,
      fixture.actorRepository,
      fixture.proponenteRepository,
    );

    const output = await sut.execute({
      proponenteId: fixture.proponente.id,
      requestedAmount: 10000,
      numberOfInstallments: 12,
      proposalCreatorId: fixture.operator.id,
    });

    expect(output.id).toBeDefined();
    expect(output.proponenteId).toBe(fixture.proponente.id);
    expect(output.requestedAmount).toBe(10000);
    expect(output.numberOfInstallments).toBe(12);
    expect(output.status).toBe(ProposalStatus.DRAFT);
    expect(output.ownerId).toBe(fixture.operator.id);

    const stored = await fixture.proposalRepository.findById(output.id);
    expect(stored).not.toBeNull();
    expect(stored?.status).toBe(ProposalStatus.DRAFT);
  });
});
