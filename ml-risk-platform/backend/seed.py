from sqlalchemy.orm import Session
from app.core.db import SessionLocal, engine, Base
from app.models_db import Customer, Loan, Transaction
from datetime import datetime, timedelta

def seed_data():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    if db.query(Customer).count() > 0:
        print("Database already seeded.")
        db.close()
        return

    # Create synthetic customers
    c1 = Customer(name="Kumar Electronics", constitution="proprietorship", sector="manufacturing", turnover=5000000.0, vintage_months=36, gstin="07AAAAA0000A1Z5", banking_surrogate_score=750)
    c2 = Customer(name="Shree Traders", constitution="partnership", sector="trading", turnover=12000000.0, vintage_months=12, gstin="08BBBBB1111B1Z5", banking_surrogate_score=600)
    c3 = Customer(name="Tech Innovators Pvt Ltd", constitution="company", sector="services", turnover=30000000.0, vintage_months=60, banking_surrogate_score=810)

    db.add_all([c1, c2, c3])
    db.commit()

    # Create loans
    l1 = Loan(customer_id=c1.id, product_type="working_capital", sanction_amount=1000000, outstanding_amount=600000, tenor_months=12, secured_flag=True, collateral_value=1200000, scheme="CGTMSE", status="active")
    l2 = Loan(customer_id=c2.id, product_type="term_loan", sanction_amount=5000000, outstanding_amount=4800000, tenor_months=36, secured_flag=False, collateral_value=0, scheme="SPEED", status="active")
    l3 = Loan(customer_id=c3.id, product_type="working_capital", sanction_amount=10000000, outstanding_amount=5000000, tenor_months=12, secured_flag=True, collateral_value=15000000, scheme="Generic SIDBI", status="active")
    
    db.add_all([l1, l2, l3])
    db.commit()

    now = datetime.utcnow()
    # Create transactions
    t1 = Transaction(loan_id=l1.id, amount=100000, txn_type="repayment", channel="online_portal", timestamp=now - timedelta(days=5))
    t2 = Transaction(loan_id=l1.id, amount=50000, txn_type="disbursement", channel="branch", timestamp=now - timedelta(days=2))
    
    t3 = Transaction(loan_id=l2.id, amount=4000000, txn_type="disbursement", channel="branch", timestamp=now - timedelta(days=10))
    t4 = Transaction(loan_id=l2.id, amount=4500000, txn_type="disbursement", channel="fintech_partner", timestamp=now - timedelta(days=1)) # Huge recent txn (anomaly)

    db.add_all([t1, t2, t3, t4])
    db.commit()

    print("Seeding complete. Added 3 customers, 3 loans, 4 transactions.")
    db.close()

if __name__ == "__main__":
    seed_data()
