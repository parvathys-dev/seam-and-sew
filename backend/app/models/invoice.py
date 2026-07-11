from datetime import datetime
from app.extensions import db


class Invoice(db.Model):
    __tablename__ = "invoices"

    id = db.Column(db.Integer, primary_key=True)
    invoice_number = db.Column(db.String(30), unique=True, nullable=False)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=False)
    customer_id = db.Column(db.Integer, db.ForeignKey("customers.id"), nullable=False)

    subtotal = db.Column(db.Float, default=0)
    gst_percent = db.Column(db.Float, default=0)
    discount = db.Column(db.Float, default=0)
    advance_paid = db.Column(db.Float, default=0)
    total = db.Column(db.Float, default=0)     # subtotal + gst - discount
    balance_due = db.Column(db.Float, default=0)

    issue_date = db.Column(db.DateTime, default=datetime.utcnow)
    due_date = db.Column(db.Date)
    status = db.Column(db.String(20), default="unpaid")  # unpaid | partial | paid

    order = db.relationship("Order", back_populates="invoice")
    customer = db.relationship("Customer", back_populates="invoices")
    payments = db.relationship("Payment", back_populates="invoice", cascade="all, delete-orphan")

    def recalculate(self):
        gst_amount = self.subtotal * (self.gst_percent / 100)
        self.total = round(self.subtotal + gst_amount - self.discount, 2)
        paid = sum(p.amount for p in self.payments) + (self.advance_paid or 0)
        self.balance_due = round(self.total - paid, 2)
        if self.balance_due <= 0:
            self.status = "paid"
        elif paid > 0:
            self.status = "partial"
        else:
            self.status = "unpaid"

    def to_dict(self):
        return {
            "id": self.id,
            "invoice_number": self.invoice_number,
            "order_id": self.order_id,
            "customer_id": self.customer_id,
            "customer_name": self.customer.name if self.customer else None,
            "subtotal": self.subtotal,
            "gst_percent": self.gst_percent,
            "discount": self.discount,
            "advance_paid": self.advance_paid,
            "total": self.total,
            "balance_due": self.balance_due,
            "issue_date": self.issue_date.isoformat() if self.issue_date else None,
            "due_date": self.due_date.isoformat() if self.due_date else None,
            "status": self.status,
        }


class Payment(db.Model):
    __tablename__ = "payments"

    id = db.Column(db.Integer, primary_key=True)
    invoice_id = db.Column(db.Integer, db.ForeignKey("invoices.id"), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    method = db.Column(db.String(20), default="cash")  # cash | upi | card | bank_transfer
    payment_type = db.Column(db.String(20), default="balance")  # advance | balance
    reference_no = db.Column(db.String(80))
    paid_at = db.Column(db.DateTime, default=datetime.utcnow)

    invoice = db.relationship("Invoice", back_populates="payments")

    def to_dict(self):
        return {
            "id": self.id,
            "invoice_id": self.invoice_id,
            "amount": self.amount,
            "method": self.method,
            "payment_type": self.payment_type,
            "reference_no": self.reference_no,
            "paid_at": self.paid_at.isoformat() if self.paid_at else None,
        }
