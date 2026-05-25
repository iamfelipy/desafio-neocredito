import { InMemorySearchableRepository } from "@/core/@shared/infra/db/in-memory/in-memory.repository";
import { Proposal, ProposalStatus } from "../../../domain/entities/proposal.entity";
import { IProposalRepository, ProposalFilter } from "../../../domain/repository/proposal.repository";
import { SortDirection } from "@/core/@shared/domain/repository/search-params";
import { IProponenteRepository } from "../../../domain/repository/proponente.repository";

export class ProposalInMemoryRepository
extends InMemorySearchableRepository<Proposal>
implements IProposalRepository
{

  constructor(private proponenteInMemoryRepository: IProponenteRepository){
    super()
  }

  sortableFields: string[] = ["createdAt"];

  async cancel(proposal: Proposal): Promise<void> {
    const index = this.items.findIndex((item) => item.id === proposal.id);
    if (index === -1) {
      throw new Error('The record does not exist');
    }

    this.items[index] = proposal
  }

  async delete(entity_id: string): Promise<void> {
    const proposal = this.items.find((item) => item.id === entity_id);
    if (!proposal) {
      throw new Error('The record does not exist');
    }
    if (proposal.status !== ProposalStatus.CANCELED) {
      // Bypass domain rule and force set CANCELED directly
      // since we do not have an updater (actor) in a repository
      (proposal as any)._status = ProposalStatus.CANCELED;
      (proposal as any)._updatedAt = new Date();
    }
  }

  protected async applyFilter(
    items: Proposal[],
    filter: ProposalFilter
  ): Promise<Proposal[]> {
    if (!filter) {
      return items;
    }

    const result: Proposal[] = [];

    if (Array.isArray(filter)) {
      for (const proposal of items) {
        const proponente = await this.proponenteInMemoryRepository.findById(proposal.proponenteId);

        // If any filter value matches either status or proponente.cpf, include the proposal
        if (
          filter.some((f) => {
            const filterValue = f?.toLowerCase?.();
            return (
              (proposal.status && proposal.status.toLowerCase?.() === filterValue) ||
              (proponente?.cpf && proponente.cpf.toLowerCase?.() === filterValue)
            );
          })
        ) {
          result.push(proposal);
        }
      }
      return result;
    }

    // If filter is a string, match either status or cpf (case-insensitive)
    const fLower = filter.toLowerCase?.();
    for (const proposal of items) {
      const proponente = await this.proponenteInMemoryRepository.findById(proposal.proponenteId);
      if (
        (proposal.status && proposal.status.toLowerCase?.() === fLower) ||
        (proponente?.cpf && proponente?.cpf.toLowerCase?.() === fLower)
      ) {
        result.push(proposal);
      }
    }
    return result;
  }

  protected applySort(
    items: Proposal[],
    sort: string | null,
    sort_dir: SortDirection | null
  ) {
    return sort
      ? super.applySort(items, sort, sort_dir)
      : super.applySort(items, "createdAt", "desc");
  }
}