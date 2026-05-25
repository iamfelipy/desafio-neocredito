import { ISearchableRepository } from "@/core/@shared/domain/repository/repository-interface";
import { SearchParams } from "@/core/@shared/domain/repository/search-params";
import { SearchResult } from "@/core/@shared/domain/repository/search-result";
import { Proposal } from "../entities/proposal.entity";

export type ProposalFilter = string | string[];

export class ProposalSearchParams extends SearchParams<ProposalFilter> {}

export class ProposalSearchResult extends SearchResult<Proposal> {}

export interface IProposalRepository
  extends ISearchableRepository<
    Proposal,
    ProposalFilter,
    ProposalSearchParams,
    ProposalSearchResult
  > {
    cancel(proposal: Proposal): Promise<void>;
  }