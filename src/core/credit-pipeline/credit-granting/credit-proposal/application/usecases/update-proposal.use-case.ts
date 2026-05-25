import { IUseCase } from "@/core/@shared/application/use-case.interface";
import { IProposalRepository } from "../../domain/repository/proposal.repository";
import { IActorRepository } from "../../domain/repository/actor.repository";
import { ProposalStatus } from "../../domain/entities/proposal.entity";
import { ProposalOutput, ProposalOutputMapper } from "../common/proposal-output";
import { ActorType } from "../../domain/entities/actor.entity";
import { Operator } from "../../domain/entities/operator.entity";

export type UpdateProposalInput = {
  id: string;
  status: ProposalStatus;
  updaterId: string;
  rejectionReason?: string | null;
};

export type UpdateProposalOutput = ProposalOutput;

export class UpdateProposalUseCase
  implements IUseCase<UpdateProposalInput, UpdateProposalOutput>
{
  constructor(
    private readonly proposalRepository: IProposalRepository,
    private readonly actorRepository: IActorRepository
  ) {}

  async execute(input: UpdateProposalInput): Promise<UpdateProposalOutput> {
    const proposal = await this.proposalRepository.findById(input.id);

    if (!proposal) {
      throw new Error("Proposal not found");
    }

    let actor = await this.actorRepository.findById(input.updaterId);
    if (!actor || actor.actorType !== ActorType.OPERATOR) {
      throw new Error("You are not authorized to update this proposal");
    }

    if (actor.actorType === ActorType.OPERATOR) {
      actor = Operator.hydrate(actor);
    }

    if (!proposal.isProposalAccessibleBy(actor)) {
      throw new Error("You are not authorized to update this proposal");
    }

    proposal.changeStatus(input.status, actor, input?.rejectionReason);

    await this.proposalRepository.update(proposal);

    return ProposalOutputMapper.toOutput(proposal);
  }
}
