import { IUseCase } from "@/core/@shared/application/use-case.interface";
import { IProposalRepository } from "../../domain/repository/proposal.repository";
import { IActorRepository } from "../../domain/repository/actor.repository";
import { ProposalStatus } from "../../domain/entities/proposal.entity";
import { ActorType } from "../../domain/entities/actor.entity";
import { Operator } from "../../domain/entities/operator.entity";
import { Corban } from "../../domain/entities/corban.entity";

export type DeleteProposalInput = {
  id: string;
  requesterId: string;
};

export type DeleteProposalOutput = void;

export class DeleteProposalUseCase
  implements IUseCase<DeleteProposalInput, DeleteProposalOutput>
{
  constructor(
    private readonly proposalRepository: IProposalRepository,
    private readonly actorRepository: IActorRepository
  ) {}

  async execute(input: DeleteProposalInput): Promise<DeleteProposalOutput> {
    const proposal = await this.proposalRepository.findById(input.id);

    if (!proposal) {
      throw new Error("Proposal not found");
    }

    let actor = await this.actorRepository.findById(input.requesterId);
    if (!actor || actor.actorType !== ActorType.OPERATOR && actor.actorType !== ActorType.CORBAN) {
      throw new Error("You are not authorized to delete this proposal");
    }

    if (actor.actorType === ActorType.OPERATOR) {
      actor = Operator.hydrate(actor);
    } else if (actor.actorType === ActorType.CORBAN) {
      actor = Corban.hydrate(actor);
    }

    proposal.changeStatus(ProposalStatus.CANCELED, actor)


    await this.proposalRepository.cancel(proposal);
  }
}
