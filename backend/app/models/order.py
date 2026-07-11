from datetime import datetime
from app.extensions import db

# Ordered so the UI can render a progress step-tracker
ORDER_STATUSES = ["pending", "cutting", "stitching", "trial", "completed", "delivered", "cancelled"]
PRIORITY_LEVELS = ["low", "normal", "high", "urgent"]


class Order(db.Model):
    __tablename__ = "orders"

    id = db.Column(db.Integer, primary_key=True)
    order_number = db.Column(db.String(30), unique=True, nullable=False)

    customer_id = db.Column(db.Integer, db.ForeignKey("customers.id"), nullable=False)
    tailor_id = db.Column(db.Integer, db.ForeignKey("users.id"))
    measurement_id = db.Column(db.Integer, db.ForeignKey("measurements.id"))

    dress_type = db.Column(db.String(60), nullable=False)   # shirt, pant, kurti, blouse, lehenga...
    fabric = db.Column(db.String(120))
    quantity = db.Column(db.Integer, default=1)
    price = db.Column(db.Float, default=0)

    order_date = db.Column(db.DateTime, default=datetime.utcnow)
    delivery_date = db.Column(db.Date)
    priority = db.Column(db.String(20), default="normal")
    status = db.Column(db.String(20), default="pending")
    notes = db.Column(db.Text)

    customer = db.relationship("Customer", back_populates="orders")
    tailor = db.relationship("User", back_populates="orders_assigned", foreign_keys=[tailor_id])
    measurement = db.relationship("Measurement", back_populates="orders")
    invoice = db.relationship("Invoice", back_populates="order", uselist=False, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "order_number": self.order_number,
            "customer_id": self.customer_id,
            "customer_name": self.customer.name if self.customer else None,
            "tailor_id": self.tailor_id,
            "tailor_name": self.tailor.name if self.tailor else None,
            "measurement_id": self.measurement_id,
            "dress_type": self.dress_type,
            "fabric": self.fabric,
            "quantity": self.quantity,
            "price": self.price,
            "order_date": self.order_date.isoformat() if self.order_date else None,
            "delivery_date": self.delivery_date.isoformat() if self.delivery_date else None,
            "priority": self.priority,
            "status": self.status,
            "notes": self.notes,
        }
