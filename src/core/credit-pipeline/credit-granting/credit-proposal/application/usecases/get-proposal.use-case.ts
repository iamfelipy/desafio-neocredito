import { IUseCase } from "@/core/@shared/application/use-case.interface";
import { IProposalRepository } from "../../domain/repository/proposal.repository";
import { IActorRepository } from "../../domain/repository/actor.repository";
import { ProposalOutput, ProposalOutputMapper } from "../common/proposal-output";
import { ActorType } from "../../domain/entities/actor.entity";
import { Operator } from "../../domain/entities/operator.entity";
import { Corban } from "../../domain/entities/corban.entity";

export type GetProposalInput = {
  id: string;
  requesterId: string;
};

export type GetProposalOutput = ProposalOutput;

export class GetProposalUseCase
  implements IUseCase<GetProposalInput, GetProposalOutput>
{
  constructor(
    private readonly proposalRepository: IProposalRepository,
    private readonly actorRepository: IActorRepository
  ) {}

  async execute(input: GetProposalInput): Promise<GetProposalOutput> {
    const proposal = await this.proposalRepository.findById(input.id);

    if (!proposal) {
      throw new Error("Proposal not found");
    }

    let actor = await this.actorRepository.findById(input.requesterId);
    if (!actor || actor.actorType !== ActorType.OPERATOR && actor.actorType !== ActorType.CORBAN) {
      throw new Error("You are not authorized to view this proposal");
    }

    if (actor.actorType === ActorType.OPERATOR) {
      actor = Operator.hydrate(actor);
    } else if (actor.actorType === ActorType.CORBAN) {
      actor = Corban.hydrate(actor);
    }

    if (!proposal.isProposalAccessibleBy(actor)) {
      throw new Error("You are not authorized to view this proposal");
    }

    return ProposalOutputMapper.toOutput(proposal);
  }
}
