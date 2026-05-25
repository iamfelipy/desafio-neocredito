import { Actor, ActorConstructorProps, ActorHydrateProps, ActorType, ActorCreateProps } from "./actor.entity";

type ProponenteConstructorProps = ActorConstructorProps & {
  income: number;
  ownerId?: string | null;
};

export type ProponenteHydrateProps = ActorHydrateProps & {
  income: number;
  ownerId?: string | null;
};

type ProponenteCreateProps = Omit<ActorCreateProps, 'actorType'> & {
  income: number;
  ownerId?: string | null;
};

export class Proponente extends Actor {
  private _income: number;
  private _ownerId?: string | null;

  private constructor(props: ProponenteConstructorProps) {
    super({
      id: props.id,
      actorType: props.actorType,
      name: props.name,
      cpf: props.cpf,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    });
    this._income = props.income;
    this._ownerId = props.ownerId ?? null;

    this.validate();
  }

  static create(props: ProponenteCreateProps): Proponente {
    const instance = new Proponente({
      actorType: ActorType.PROPONENTE,
      name: props.name,
      cpf: props.cpf,
      income: props.income,
      ownerId: props.ownerId ?? null,
    });
    return instance;
  }

  static hydrate(props: ProponenteHydrateProps): Proponente {
    return new Proponente(props);
  }

  get income() {
    return this._income;
  }

  get ownerId() {
    return this._ownerId;
  }

  validate() {
    super.validate();
    if (this._income === undefined || this._income === null) {
      throw new Error('Income is invalid');
    }
  }
}