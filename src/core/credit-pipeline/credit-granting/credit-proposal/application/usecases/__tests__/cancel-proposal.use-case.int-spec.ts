import { DeleteProposalUseCase } from "../cancel-proposal.use-case";
import { ProposalStatus } from "../../../domain/entities/proposal.entity";
import {
  seedDraftProposal,
  setupProposalUseCaseFixture,
} from "./helpers/proposal-use-case.fixture";

describe("DeleteProposalUseCase Integration", () => {
  it("should cancel a proposal using in-memory repositories", async () => {
    const fixture = await setupProposalUseCaseFixture();
    const created = await seedDraftProposal(fixture);

    const sut = new DeleteProposalUseCase(
      fixture.proposalRepository,
      fixture.actorRepository,
    );

    await sut.execute({
      id: created.id,
      requesterId: fixture.operator.id,
    });

    const stored = await fixture.proposalRepository.findById(created.id);
    expect(stored?.status).toBe(ProposalStatus.CANCELED);
    expect(stored?.updatedAt).toBeInstanceOf(Date);
  });
});
