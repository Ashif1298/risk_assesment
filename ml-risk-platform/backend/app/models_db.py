from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.db import Base

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    constitution = Column(String)  # proprietorship, partnership, company
    sector = Column(String)  # manufacturing, services, trading
    turnover = Column(Float)
    vintage_months = Column(Integer)
    gstin = Column(String, nullable=True)
    pan = Column(String, nullable=True)
    banking_surrogate_score = Column(Float)
    segment = Column(String, nullable=True)

    loans = relationship("Loan", back_populates="customer")


class Loan(Base):
    __tablename__ = "loans"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))
    product_type = Column(String)  # term_loan, working_capital
    sanction_amount = Column(Float)
    outstanding_amount = Column(Float)
    tenor_months = Column(Integer)
    secured_flag = Column(Boolean)
    collateral_value = Column(Float)
    scheme = Column(String)
    status = Column(String)  # active, closed, NPA, written_off

    customer = relationship("Customer", back_populates="loans")
    transactions = relationship("Transaction", back_populates="loan")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    loan_id = Column(Integer, ForeignKey("loans.id"))
    amount = Column(Float)
    txn_type = Column(String)  # disbursement, repayment, fee, others
    channel = Column(String)  # branch, fintech_partner, online_portal
    is_fraud = Column(Boolean, default=False) # Helper for monitoring/simulation
    timestamp = Column(DateTime, default=datetime.utcnow)

    loan = relationship("Loan", back_populates="transactions")


class ModelOutput(Base):
    __tablename__ = "model_outputs"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    loan_id = Column(Integer, ForeignKey("loans.id"), nullable=True)
    txn_id = Column(Integer, ForeignKey("transactions.id"), nullable=True)
    
    model_name = Column(String)  # credit_pd_v1, fraud_v1, segment_v1
    output_type = Column(String)  # credit, fraud, segment, experiment
    
    pd = Column(Float, nullable=True)
    lgd = Column(Float, nullable=True)
    ead = Column(Float, nullable=True)
    expected_loss = Column(Float, nullable=True)
    score = Column(Float, nullable=True)
    extra = Column(JSON, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)


class BatchEvaluation(Base):
    __tablename__ = "batch_evaluations"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    total_processed = Column(Integer)

    results = relationship("BatchResult", back_populates="batch")


class BatchResult(Base):
    __tablename__ = "batch_results"

    id = Column(Integer, primary_key=True, index=True)
    batch_id = Column(Integer, ForeignKey("batch_evaluations.id"))
    row_index = Column(Integer)
    customer_name = Column(String)
    pd = Column(Float)
    lgd = Column(Float)
    ead = Column(Float)
    expected_loss = Column(Float)

    batch = relationship("BatchEvaluation", back_populates="results")
