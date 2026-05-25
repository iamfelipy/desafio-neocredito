import { Actor, ActorConstructorProps, ActorHydrateProps, ActorType, ActorCreateProps } from "./actor.entity";

type CorbanConstructorProps = ActorConstructorProps & {
};

export type CorbanHydrateProps = ActorHydrateProps & {
};

type CorbanCreateProps = Omit<ActorCreateProps, 'actorType'> & {
};

export class Corban extends Actor {

  private constructor(props: CorbanConstructorProps) {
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

  static create(props: CorbanCreateProps): Corban {
    const instance = new Corban({
      actorType: ActorType.CORBAN,
      name: props.name,
      cpf: props.cpf,
    });
    return instance;
  }

  static hydrate(props: CorbanHydrateProps): Corban {
    return new Corban(props);
  }

}
