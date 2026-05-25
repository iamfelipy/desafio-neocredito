import { GetProposalUseCase } from "../get-proposal.use-case";
import {
  seedDraftProposal,
  setupProposalUseCaseFixture,
} from "./helpers/proposal-use-case.fixture";

describe("GetProposalUseCase Integration", () => {
  it("should return a proposal when requester is authorized", async () => {
    const fixture = await setupProposalUseCaseFixture();
    const created = await seedDraftProposal(fixture);

    const sut = new GetProposalUseCase(
      fixture.proposalRepository,
      fixture.actorRepository,
    );

    const output = await sut.execute({
      id: created.id,
      requesterId: fixture.operator.id,
    });

    expect(output.id).toBe(created.id);
    expect(output.proponenteId).toBe(fixture.proponente.id);
    expect(output.ownerId).toBe(fixture.operator.id);
  });
});
