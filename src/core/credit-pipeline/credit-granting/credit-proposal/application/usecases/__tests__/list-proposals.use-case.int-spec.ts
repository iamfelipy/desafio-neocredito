import { ListProposalsUseCase } from "../list-proposals.use-case";
import {
  seedDraftProposal,
  setupProposalUseCaseFixture,
} from "./helpers/proposal-use-case.fixture";

describe("ListProposalsUseCase Integration", () => {
  it("should list accessible proposals using in-memory repositories", async () => {
    const fixture = await setupProposalUseCaseFixture();
    const created = await seedDraftProposal(fixture);

    const sut = new ListProposalsUseCase(
      fixture.proposalRepository,
      fixture.actorRepository,
    );

    const output = await sut.execute({
      requesterId: fixture.operator.id,
      page: 1,
      per_page: 10,
    });

    expect(output.items).toHaveLength(1);
    expect(output.items[0].id).toBe(created.id);
    expect(output.total).toBe(1);
    expect(output.current_page).toBe(1);
  });
});
