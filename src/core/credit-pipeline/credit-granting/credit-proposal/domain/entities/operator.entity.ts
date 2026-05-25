import { Actor, ActorConstructorProps, ActorHydrateProps, ActorType, ActorCreateProps } from "./actor.entity";

type OperatorConstructorProps = ActorConstructorProps & {
};

export type OperatorHydrateProps = ActorHydrateProps & {
};

type OperatorCreateProps = Omit<ActorCreateProps, 'actorType'> & {
};

export class Operator extends Actor {

  private constructor(props: OperatorConstructorProps) {
    super({
      id: props.id,
      actorType: props.actorType,
      name: props.name,
      cpf: props.cpf,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    });

    this.validate()
  }

  static create(props: OperatorCreateProps): Operator {
    const instance = new Operator({
      actorType: ActorType.OPERATOR,
      name: props.name,
      cpf: props.cpf,
    });
    return instance;
  }

  static hydrate(props: OperatorHydrateProps): Operator {
    return new Operator(props);
  }

}
