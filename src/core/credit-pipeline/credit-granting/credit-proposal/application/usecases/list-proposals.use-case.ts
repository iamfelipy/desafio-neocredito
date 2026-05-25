import { IUseCase } from "@/core/@shared/application/use-case.interface";
import {
  PaginationOutput,
  PaginationOutputMapper,
} from "@/core/@shared/application/pagination-output";
import { SortDirection } from "@/core/@shared/domain/repository/search-params";
import {
  IProposalRepository,
  ProposalFilter,
  ProposalSearchParams,
  ProposalSearchResult,
} from "../../domain/repository/proposal.repository";
import { IActorRepository } from "../../domain/repository/actor.repository";
import { Corban } from "../../domain/entities/corban.entity";
import { Operator } from "../../domain/entities/operator.entity";
import { ProposalOutput, ProposalOutputMapper } from "../common/proposal-output";
import { Actor, ActorType } from "../../domain/entities/actor.entity";

export type ListProposalsInput = {
  page?: number;
  per_page?: number;
  sort?: string | null;
  sort_dir?: SortDirection | null;
  filter?: ProposalFilter | null;
  requesterId: string;
};
  
export type ListProposalsOutput = PaginationOutput<ProposalOutput>;

export class ListProposalsUseCase
  implements IUseCase<ListProposalsInput, ListProposalsOutput>
{
  constructor(
    private readonly proposalRepository: IProposalRepository,
    private readonly actorRepository: IActorRepository
  ) {}

  async execute(input: ListProposalsInput): Promise<ListProposalsOutput> {
    let actor = await this.actorRepository.findById(input.requesterId);
    if (!actor || actor.actorType !== ActorType.OPERATOR && actor.actorType !== ActorType.CORBAN) {
      throw new Error("You are not authorized to list proposals");
    }

    if (actor.actorType === ActorType.OPERATOR) {
      actor = Operator.hydrate(actor);
    } else if (actor.actorType === ActorType.CORBAN) {
      actor = Corban.hydrate(actor);
    }

    const params = new ProposalSearchParams({
      page: input.page,
      per_page: input.per_page,
      sort: input.sort,
      sort_dir: input.sort_dir,
      filter: input.filter,
    });

    const searchResult = await this.proposalRepository.search(params);

    return this.toOutput(searchResult, actor);
  }

  private toOutput(
    searchResult: ProposalSearchResult,
    actor: Actor
  ): ListProposalsOutput {
    const accessibleItems = searchResult.items.filter((proposal) =>
      proposal.isProposalAccessibleBy(actor)
    );

    const items = accessibleItems.map((proposal) =>
      ProposalOutputMapper.toOutput(proposal)
    );

    return PaginationOutputMapper.toOutput(items, {
      total: accessibleItems.length,
      current_page: searchResult.current_page,
      last_page: Math.ceil(accessibleItems.length / searchResult.per_page) || 1,
      per_page: searchResult.per_page,
    });
  }


}