import { SearchParams } from "./search-params";
import { SearchResult } from "./search-result";

export interface IRepository<E> {
  insert(entity: E): Promise<void>;
  bulkInsert(entities: E[]): Promise<void>;
  update(entity: E): Promise<void>;
  delete(entity_id: string): Promise<void>;

  findById(entity_id: string): Promise<E | null>;
  findAll(): Promise<E[]>;
}

export interface ISearchableRepository<
  E,
  Filter = string | string[],
  SearchInput = SearchParams<Filter>,
  SearchOutput = SearchResult<E>
> extends IRepository<E> {
  sortableFields: string[];
  search(props: SearchInput): Promise<SearchOutput>;
}