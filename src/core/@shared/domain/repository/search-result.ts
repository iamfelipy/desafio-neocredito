
type SearchResultConstructorProps<E> = {
  items: E[];
  total: number;
  current_page: number;
  per_page: number;
};

export class SearchResult<E>{
  readonly items: E[];
  readonly total: number;
  readonly current_page: number;
  readonly per_page: number;
  readonly last_page: number;

  constructor(props: SearchResultConstructorProps<E>) {
    this.items = props.items;
    this.total = props.total;
    this.current_page = props.current_page;
    this.per_page = props.per_page;
    this.last_page = Math.ceil(this.total / this.per_page);
  }
}