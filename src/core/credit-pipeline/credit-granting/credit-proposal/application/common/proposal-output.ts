import { Proposal, ProposalStatus } from "../../domain/entities/proposal.entity";

export type ProposalOutput = {
  id: string;
  proponenteId: string;
  requestedAmount: number;
  numberOfInstallments: number;
  interestRate: number;
  installmentValue: number;
  totalToPay: number;
  status: ProposalStatus;
  rejectionReason: string | null | undefined;
  ownerId: string;
  createdAt: string;
  updatedAt: string | null;
};

export class ProposalOutputMapper {
  static toOutput(proposal: Proposal): ProposalOutput {
    return {
      id: proposal.id,
      proponenteId: proposal.proponenteId,
      requestedAmount: proposal.requestedAmount,
      numberOfInstallments: proposal.numberOfInstallments,
      interestRate: proposal.interestRate,
      installmentValue: proposal.installmentValue,
      totalToPay: proposal.totalToPay,
      status: proposal.status,
      rejectionReason: proposal.rejectionReason,
      ownerId: proposal.ownerId,
      createdAt: proposal.createdAt.toISOString(),
      updatedAt: proposal.updatedAt ? proposal.updatedAt.toISOString() : null,
    };
  }
}
