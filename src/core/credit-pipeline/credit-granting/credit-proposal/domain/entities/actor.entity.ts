import { v4 as uuidv4, validate as uuidValidate } from "uuid";

export enum ActorType {
  PROPONENTE = 'PROPONENTE',
  CORBAN = 'CORBAN',
  OPERATOR = 'OPERATOR',
  ANALYSIS = 'ANALYSIS',
  RISK = 'RISK',
}

export type ActorConstructorProps = {
  id?: string
  actorType: ActorType,
  name: string
  cpf: string
  createdAt?: Date
  updatedAt?: Date | null
};

export type ActorHydrateProps = {
  id: string
  actorType: ActorType,
  name: string
  cpf: string
  createdAt: Date
  updatedAt?: Date | null
};

export type ActorCreateProps = {
  actorType: ActorType,
  name: string
  cpf: string
};

export class Actor {
  private _id: string;
  private _actorType: ActorType;
  private _name: string;
  private _cpf: string;
  private _createdAt: Date;
  private _updatedAt?: Date | null;

  protected constructor(props: ActorConstructorProps) {
    this._id = props.id ?? uuidv4();
    this._actorType = props.actorType;
    this._name = props.name;
    this._cpf = props.cpf;
    this._createdAt = props.createdAt ?? new Date();
    this._updatedAt = props.updatedAt;
    this.validate();
  }

  get id() {
    return this._id;
  }

  get actorType() {
    return this._actorType;
  }

  get name() {
    return this._name;
  }

  get cpf() {
    return this._cpf;
  }

  get createdAt() {
    return this._createdAt;
  }

  get updatedAt() {
    return this._updatedAt;
  }

  validate() {
    if (!uuidValidate(this._id)) {
      throw new Error('Id is invalid');
    }

    if (!this._name || this._name.trim() === '') {
      throw new Error('Name is invalid');
    }

    if (
      !this._cpf ||
      this._cpf.trim() === '' ||
      !/^(\d{3}\.\d{3}\.\d{3}-\d{2}|\d{11})$/.test(this._cpf.trim())
    ) {
      throw new Error('CPF is invalid');
    }

    if (
      this._actorType !== ActorType.PROPONENTE &&
      this._actorType !== ActorType.CORBAN &&
      this._actorType !== ActorType.OPERATOR &&
      this._actorType !== ActorType.ANALYSIS &&
      this._actorType !== ActorType.RISK
    ) {
      throw new Error('ActorType is invalid');
    }
  }
}