import { IUseCase } from "@/core/@shared/application/use-case.interface";
import { IProposalRepository } from "../../domain/repository/proposal.repository";
import { Proposal } from "../../domain/entities/proposal.entity";
import { ProposalOutput, ProposalOutputMapper } from "../common/proposal-output";
import { IProponenteRepository } from "../../domain/repository/proponente.repository";
import { IActorRepository } from "../../domain/repository/actor.repository";
import { ActorType } from "../../domain/entities/actor.entity";
import { Operator } from "../../domain/entities/operator.entity";
import { Corban } from "../../domain/entities/corban.entity";

export type CreateProposalInput = {
  proponenteId: string;
  requestedAmount: number;
  numberOfInstallments: number;
  proposalCreatorId: string;
};

export type CreateProposalOutput = ProposalOutput;

export class CreateProposalUseCase
  implements IUseCase<CreateProposalInput, CreateProposalOutput>
{
  constructor(
    private readonly proposalRepository: IProposalRepository, 
    private readonly actorRepository: IActorRepository, 
    private readonly proponenteRepository: IProponenteRepository) {}

  //SRP, DI
  async execute(input: CreateProposalInput): Promise<CreateProposalOutput> {
    
    const proponente = await this.proponenteRepository.findById(input.proponenteId)
    if (!proponente) {
      throw new Error("Proponente not found");
    }

    let proposalCreator = await this.actorRepository.findById(input.proposalCreatorId);
    if (!proposalCreator || proposalCreator.actorType !== ActorType.OPERATOR && proposalCreator.actorType !== ActorType.CORBAN) {
      throw new Error("You are not authorized to create a proposal");
    }

    if (proposalCreator.actorType === ActorType.OPERATOR) {
      proposalCreator = Operator.hydrate(proposalCreator);
    } else if (proposalCreator.actorType === ActorType.CORBAN) {
      proposalCreator = Corban.hydrate(proposalCreator);
    }
    

    const entity = Proposal.create(
      {
        proponenteId: proponente.id,
        requestedAmount: input.requestedAmount,
        numberOfInstallments: input.numberOfInstallments,
        ownerId: proposalCreator.id,
      },
      proposalCreator,
      proponente
    );

    await this.proposalRepository.insert(entity);

    return ProposalOutputMapper.toOutput(entity);
  }
}
