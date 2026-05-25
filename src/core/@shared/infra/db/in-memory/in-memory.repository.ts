import { Entity } from "../../../domain/entity";
import { IRepository, ISearchableRepository } from "../../../domain/repository/repository-interface";
import { SearchParams, SortDirection } from "../../../domain/repository/search-params";
import { SearchResult } from "../../../domain/repository/search-result";

export abstract class InMemoryRepository<
  E extends Entity,
> implements IRepository<E>
{
  items: E[] = [];
  
  async insert(entity: E): Promise<void> {
    this.items.push(entity);
  }
  async bulkInsert(entities: E[]): Promise<void> {
    this.items.push(...entities);
  }

  async update(entity: E): Promise<void> {
    const indexFound = this.items.findIndex((item) =>
      item.id === entity.id
    );
    if (indexFound === -1) {
      throw new Error('The record does not exist');
 
    }
    this.items[indexFound] = entity;
  }

  async delete(entity_id: string): Promise<void> {
    const indexFound = this.items.findIndex((item) =>
      item.id === entity_id
    );
    if (indexFound === -1) {
      throw new Error('The record does not exist');
    }
    this.items.splice(indexFound, 1);
  }

  async findById(entity_id: string): Promise<E | null> {
    const item = this.items.find((item) => item.id === entity_id);
    return typeof item === "undefined" ? null : item;
  }

  async findAll(): Promise<E[]> {
    return this.items;
  }
}

export abstract class InMemorySearchableRepository<
    E extends Entity,
    Filter = string | string[]
  >
  extends InMemoryRepository<E>
  implements ISearchableRepository<E, Filter>
{
  sortableFields: string[] = [];
  async search(props: SearchParams<Filter>): Promise<SearchResult<E>> {
    const itemsFiltered = await this.applyFilter(this.items, props.filter);
    const itemsSorted = this.applySort(
      itemsFiltered,
      props.sort,
      props.sort_dir
    );
    const itemsPaginated = this.applyPaginate(
      itemsSorted,
      props.page,
      props.per_page
    );
    return new SearchResult({
      items: itemsPaginated,
      total: itemsFiltered.length,
      current_page: props.page,
      per_page: props.per_page,
    });
  }

  protected abstract applyFilter(
    items: E[],
    filter: Filter | null
  ): Promise<E[]>;

  protected applyPaginate(
    items: E[],
    page: SearchParams["page"],
    per_page: SearchParams["per_page"]
  ) {
    const start = (page - 1) * per_page; // 0 * 15 = 0
    const limit = start + per_page; // 0 + 15 = 15
    //se start for um indice maior que length, retorna um array vazio, sem erro.
    return items.slice(start, limit);
  }

  protected applySort(
    items: E[],
    sort: string | null,
    sort_dir: SortDirection | null,
    custom_getter?: (sort: string, item: E) => any
  ) {
    if (!sort || !this.sortableFields.includes(sort)) {
      return items;
    }

    return [...items].sort((a, b) => {
      // O problema é que sort é do tipo string, e TypeScript não garante que esse valor corresponde a uma propriedade existente em Entity, pois falta um index signature no tipo. Isso leva ao erro ao acessar a[sort].
      // Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'Entity'.
      // No index signature with a parameter of type 'string' was found on type 'Entity'.ts(7053)
      //@ts-ignore                                             //erro aqui
      const aValue = custom_getter ? custom_getter(sort, a) : a[sort];
      //@ts-ignore
      const bValue = custom_getter ? custom_getter(sort, b) : b[sort];
      
      if (aValue < bValue) {
        return sort_dir === "asc" ? -1 : 1;
      }

      if (aValue > bValue) {
        return sort_dir === "asc" ? 1 : -1;
      }

      return 0;
    });
  }
}