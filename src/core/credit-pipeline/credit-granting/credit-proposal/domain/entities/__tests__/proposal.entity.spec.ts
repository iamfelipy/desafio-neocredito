
import { Proposal, ProposalStatus } from '../proposal.entity';
import { Operator } from '../operator.entity';
import { Proponente } from '../proponente.entity';

const TEST_PROPONENTE_ID = "123e4567-e89b-12d3-a456-426614174001";

function createTestOperator() {
  return Operator.create({
    name: "Operator Test",
    cpf: "12345678901",
  });
}

function createTestProponente(id = TEST_PROPONENTE_ID) {
  return { id, ownerId: null } as Proponente;
}

function createTestProposal(
  props: {
    requestedAmount?: number;
    numberOfInstallments?: number;
  } = {},
  operator = createTestOperator(),
  proponente = createTestProponente(),
) {
  return Proposal.create(
    {
      proponenteId: proponente.id,
      requestedAmount: props.requestedAmount ?? 10000,
      numberOfInstallments: props.numberOfInstallments ?? 12,
      ownerId: operator.id,
    },
    operator,
    proponente,
  );
}

describe("Proposal Unit Tests", () => {
  test("should create a valid proposal with .create()", () => {
    const operator = createTestOperator();
    const proponente = createTestProponente();
    const props = {
      proponenteId: proponente.id,
      requestedAmount: 10000,
      numberOfInstallments: 12,
      ownerId: operator.id,
    };

    const proposal = Proposal.create(props, operator, proponente);

    expect(proposal).toBeInstanceOf(Proposal);
    expect(typeof proposal.id).toBe('string');
    expect(proposal.proponenteId).toBe(proponente.id);
    expect(proposal.requestedAmount).toBe(props.requestedAmount);
    expect(proposal.numberOfInstallments).toBe(props.numberOfInstallments);
    expect(proposal.status).toBe(ProposalStatus.DRAFT);
    expect(proposal.ownerId).toBe(operator.id);
    expect(proposal.createdAt).toBeInstanceOf(Date);
    expect(proposal.updatedAt).toBeNull();
    expect(proposal.rejectionReason).toBeNull();
  });

  test("should throw error for invalid values (empty proponente, amount out of bounds, invalid installments)", () => {
    const operator = createTestOperator();
    const proponente = createTestProponente();

    expect(() => Proposal.hydrate({
      id: "123e4567-e89b-12d3-a456-426614174000",
      proponenteId: "",
      requestedAmount: 1000,
      numberOfInstallments: 12,
      status: ProposalStatus.DRAFT,
      createdAt: new Date(),
      ownerId: operator.id,
    })).toThrow(/Proponente is invalid/);

    expect(() => Proposal.create({
      proponenteId: proponente.id,
      requestedAmount: 50,
      numberOfInstallments: 12,
      ownerId: operator.id,
    }, operator, proponente)).toThrow(/Requested amount must be between 500 and 50000/);

    expect(() => Proposal.create({
      proponenteId: proponente.id,
      requestedAmount: 5000,
      numberOfInstallments: 5,
      ownerId: operator.id,
    }, operator, proponente)).toThrow(/Number of installments is invalid/);
  });

  test("should calculate interestRate, installment and total correctly", () => {
    const proposal = createTestProposal({
      requestedAmount: 6000,
      numberOfInstallments: 12,
    });

    expect(typeof proposal.interestRate).toBe('number');
    expect(typeof proposal.installmentValue).toBe('number');
    expect(typeof proposal.totalToPay).toBe('number');
    expect(proposal.installmentValue * proposal.numberOfInstallments).toBeCloseTo(proposal.totalToPay, 2);
  });

  test("should allow valid status transitions", () => {
    const operator = createTestOperator();
    const proposal = createTestProposal({}, operator);

    expect(proposal.status).toBe(ProposalStatus.DRAFT);

    proposal.changeStatus(ProposalStatus.UNDER_REVIEW, operator);
    expect(proposal.status).toBe(ProposalStatus.UNDER_REVIEW);

    proposal.changeStatus(ProposalStatus.APPROVED, operator);
    expect(proposal.status).toBe(ProposalStatus.APPROVED);
    expect(proposal.updatedAt).toBeInstanceOf(Date);
  });

  test("should block invalid status transitions and rejected needs reason", () => {
    const operator = createTestOperator();
    const proposal = createTestProposal({}, operator);

    expect(() => proposal.changeStatus(ProposalStatus.APPROVED, operator)).toThrow(/DRAFT proposals can only transition to UNDER_REVIEW/);

    proposal.changeStatus(ProposalStatus.UNDER_REVIEW, operator);

    expect(() => {
      Proposal.hydrate({
        id: "123e4567-e89b-12d3-a456-426614174000",
        proponenteId: "proponente-id",
        requestedAmount: 10000,
        numberOfInstallments: 12,
        status: ProposalStatus.REJECTED,
        createdAt: new Date(),
        rejectionReason: "",
        ownerId: operator.id,
      });
    }).toThrow(/Rejection reason is required/);

    proposal.changeStatus(ProposalStatus.APPROVED, operator);
    expect(() => proposal.changeStatus(ProposalStatus.DRAFT, operator)).toThrow(/No transitions are allowed/);
  });
});
