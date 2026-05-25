import { v4 as uuidv4, validate as uuidValidate } from "uuid";
import { Actor, ActorType } from "./actor.entity";
import { Proponente } from "./proponente.entity";
import { Operator } from "./operator.entity";
import { Corban } from "./corban.entity";

export enum ProposalStatus {
  DRAFT = 'DRAFT',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELED = 'CANCELED',
}

type ProposalConstructorProps = {
  id: string,
  proponenteId: string,
  requestedAmount: number,
  numberOfInstallments: number,
  status: ProposalStatus,
  createdAt: Date,
  updatedAt?: Date | null,
  rejectionReason?: string | null,
  ownerId: string
};

export type ProposalCreateProps = {
  proponenteId: string,
  requestedAmount: number,
  numberOfInstallments: number,
  ownerId: string
};

type ProposalHydrateProps = {
  id: string,
  proponenteId: string,
  requestedAmount: number,
  numberOfInstallments: number,
  status: ProposalStatus,
  createdAt: Date,
  updatedAt?: Date | null,
  rejectionReason?: string | null,
  ownerId: string
};

export class Proposal {
  private readonly _id: string;

  private _proponenteId: string;
  private _requestedAmount: number;
  private _numberOfInstallments: number;

  private _interestRate!: number;
  private _installmentValue!: number;
  private _totalToPay!: number;

  private _status: ProposalStatus;

  private _createdAt: Date;
  private _updatedAt?: Date | null;

  private _rejectionReason?: string | null;

  private _ownerId: string;

  private constructor(props: ProposalConstructorProps) {
    this._id = props.id;
    
    this._proponenteId = props.proponenteId;
    this._requestedAmount = props.requestedAmount;
    this._numberOfInstallments = props.numberOfInstallments;
    
    this._status = props.status;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt ?? null;
    this._rejectionReason = props.rejectionReason ?? null;
    this._ownerId = props.ownerId;

    this.validate()
    this.calculateProposal()
  }

  static create(
    props: ProposalCreateProps,
    proposalCreator: Corban | Operator,
    proponente: Proponente
  ): Proposal {
    if (
      proposalCreator.actorType === ActorType.OPERATOR
      || (proposalCreator.actorType === ActorType.CORBAN && proponente.ownerId === proposalCreator.id)
    ) {
      const proposal = new Proposal({
        id: uuidv4(),
        proponenteId: proponente.id,
        requestedAmount: props.requestedAmount,
        numberOfInstallments: props.numberOfInstallments,
        status: ProposalStatus.DRAFT,
        createdAt: new Date(),
        ownerId: proposalCreator.id,
      });

      return proposal;
    }

    throw new Error("Not authorized to create proposal");
  }

  static hydrate(props: ProposalHydrateProps): Proposal {
    const proposal = new Proposal(props);
    return proposal
  }

  private calculateProposal() {
    this._interestRate = this.calculateInterestRate(this._requestedAmount, this._numberOfInstallments);
    this._installmentValue = this.calculateInstallmentValue(this._requestedAmount, this._interestRate, this._numberOfInstallments);
    this._totalToPay = this._installmentValue * this._numberOfInstallments;
  }

  private calculateInterestRate(requestedAmount: number, numberOfInstallments: number): number {
    let percentage: number;

    if (requestedAmount <= 5000) {
      switch (numberOfInstallments) {
        case 6: percentage = 1.99; break;
        case 12: percentage = 2.49; break;
        case 18: percentage = 2.99; break;
        case 24: percentage = 3.49; break;
        case 36: percentage = 3.99; break;
        default: throw new Error('Invalid number of installments');
      }
    } else if (requestedAmount <= 15000) {
      switch (numberOfInstallments) {
        case 6: percentage = 1.49; break;
        case 12: percentage = 1.89; break;
        case 18: percentage = 2.29; break;
        case 24: percentage = 2.79; break;
        case 36: percentage = 3.29; break;
        default: throw new Error('Invalid number of installments');
      }
    } else {
      switch (numberOfInstallments) {
        case 6: percentage = 1.09; break;
        case 12: percentage = 1.39; break;
        case 18: percentage = 1.79; break;
        case 24: percentage = 2.19; break;
        case 36: percentage = 2.79; break;
        default: throw new Error('Invalid number of installments');
      }
    }

    return percentage;
  }

  private calculateInstallmentValue(requestedAmount: number, interestRate: number, numberOfInstallments: number): number {
    const rate = interestRate / 100;
    const pow = Math.pow(1 + rate, numberOfInstallments);
    const installmentValue = requestedAmount * (rate * pow) / (pow - 1);
    return +installmentValue.toFixed(2); 
  }

  validate() {
    if (!this._id || !uuidValidate(this._id)) {
      throw new Error('id is invalid');
    }
    
    if (!this._proponenteId || this._proponenteId.trim() === '') {
      throw new Error('Proponente is invalid');
    }

    if (
      typeof this._requestedAmount !== "number" ||
      isNaN(this._requestedAmount) ||
      this._requestedAmount < 500 ||
      this._requestedAmount > 50000
    ) {
      throw new Error('Requested amount must be between 500 and 50000');
    }

    const allowedInstallments = [6, 12, 18, 24, 36];
    if (!allowedInstallments.includes(this._numberOfInstallments)) {
      throw new Error('Number of installments is invalid');
    }

    if (!Object.values(ProposalStatus).includes(this._status)) {
      throw new Error('Status is invalid');
    }
    if (this._status === ProposalStatus.REJECTED && (!this._rejectionReason || this._rejectionReason.trim() === '')) {
      throw new Error('Rejection reason is required when status is REJECTED');
    }

    if (!this._createdAt || isNaN(this._createdAt?.getTime())) {
      throw new Error('createdAt is invalid');
    }

    if (this._updatedAt !== undefined && this._updatedAt !== null && isNaN(this._updatedAt?.getTime())) {
      throw new Error('updatedAt is invalid');
    }

    if (!this._ownerId || this._ownerId.trim() === '') {
      throw new Error('OwnerId is invalid');
    }
  }

  get id() {
    return this._id;
  }

  get proponenteId() {
    return this._proponenteId;
  }

  get requestedAmount() {
    return this._requestedAmount;
  }

  get numberOfInstallments() {
    return this._numberOfInstallments;
  }

  get interestRate() {
    return this._interestRate;
  }

  get installmentValue() {
    return this._installmentValue;
  }

  get totalToPay() {
    return this._totalToPay;
  }

  get status() {
    return this._status;
  }

  get ownerId() {
    return this._ownerId;
  }

  changeStatus(status: ProposalStatus, updater: Actor, rejectionReason?: string | null) {
    if (
      this._status === ProposalStatus.APPROVED ||
      this._status === ProposalStatus.REJECTED
    ) {
      throw new Error('No transitions are allowed from APPROVED or REJECTED status');
    }

    if (status === ProposalStatus.CANCELED) {
      // @ts-expect-error
      if (this._status === ProposalStatus.APPROVED) {
        throw new Error('Cannot cancel a proposal that is already APPROVED');
      }
      if (
        updater.actorType === ActorType.OPERATOR ||
        (updater.actorType === ActorType.CORBAN && this._status === ProposalStatus.DRAFT && this.ownerId === updater.id)
      ) {
        this._status = ProposalStatus.CANCELED;
        this._updatedAt = new Date();
        return;
      }
      throw new Error('Only OPERATOR can cancel any proposal. CORBAN can only cancel their own DRAFT proposals.');
    }

    // Other transitions: Only OPERATOR can change status
    if (updater.actorType !== ActorType.OPERATOR) {
      throw new Error('Only OPERATOR can update the proposal status');
    }

    if (this._status === ProposalStatus.DRAFT) {
      if (status === ProposalStatus.UNDER_REVIEW) {
        this._status = status;
        this._updatedAt = new Date();
        return;
      } else {
        throw new Error('DRAFT proposals can only transition to UNDER_REVIEW');
      }
    }

    if (this._status === ProposalStatus.UNDER_REVIEW) {
      if (status === ProposalStatus.APPROVED) {
        this._status = status;
        this._updatedAt = new Date();
        return;
      }
      if (status === ProposalStatus.REJECTED) {
        if (!rejectionReason || rejectionReason.trim() === "") {
          throw new Error("Rejection reason is required when status is REJECTED");
        }
        this._rejectionReason = rejectionReason;
        this._status = status;
        this._updatedAt = new Date();
        return;
      }
      throw new Error('UNDER_REVIEW proposals can only transition to APPROVED or REJECTED');
    }

    throw new Error(`Invalid status transition from ${this._status} to ${status}`);
  }

  get rejectionReason() {
    return this._rejectionReason;
  }

  get createdAt() {
    return this._createdAt;
  }

  get updatedAt() {
    return this._updatedAt;
  }

  isProposalAccessibleBy(actor: Corban | Operator): boolean {
    if (actor.actorType === ActorType.OPERATOR) {
      return true;
    }
    if (actor.actorType === ActorType.CORBAN) {
      return this.ownerId === actor.id;
    }
    return false;
  }

  // toJSON helper to serialize for DTO/output
  toJSON() {
    return {
      id: this.id,
      proponenteId: this.proponenteId,
      requestedAmount: this.requestedAmount,
      numberOfInstallments: this.numberOfInstallments,
      interestRate: this.interestRate,
      installmentValue: this.installmentValue,
      totalToPay: this.totalToPay,
      status: this.status,
      rejectionReason: this.rejectionReason,
      ownerId: this.ownerId,
      createdAt: this.createdAt?.toISOString?.() ?? null,
      updatedAt: this.updatedAt?.toISOString?.() ?? null,
    };
  }
}