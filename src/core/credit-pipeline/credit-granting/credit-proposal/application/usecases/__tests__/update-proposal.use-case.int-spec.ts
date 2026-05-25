import { UpdateProposalUseCase } from "../update-proposal.use-case";
import { ProposalStatus } from "../../../domain/entities/proposal.entity";
import {
  seedDraftProposal,
  setupProposalUseCaseFixture,
} from "./helpers/proposal-use-case.fixture";

describe("UpdateProposalUseCase Integration", () => {
  it("should update proposal status using in-memory repositories", async () => {
    const fixture = await setupProposalUseCaseFixture();
    const created = await seedDraftProposal(fixture);

    const sut = new UpdateProposalUseCase(
      fixture.proposalRepository,
      fixture.actorRepository,
    );

    const output = await sut.execute({
      id: created.id,
      status: ProposalStatus.UNDER_REVIEW,
      updaterId: fixture.operator.id,
    });

    expect(output.id).toBe(created.id);
    expect(output.status).toBe(ProposalStatus.UNDER_REVIEW);
    expect(output.updatedAt).not.toBeNull();

    const stored = await fixture.proposalRepository.findById(created.id);
    expect(stored?.status).toBe(ProposalStatus.UNDER_REVIEW);
  });
});
