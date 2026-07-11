from datetime import datetime
from app.extensions import db

ITEM_CATEGORIES = ["fabric", "thread", "button", "zipper", "needle", "accessory"]


class InventoryItem(db.Model):
    __tablename__ = "inventory_items"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    category = db.Column(db.String(30), nullable=False)  # see ITEM_CATEGORIES
    unit = db.Column(db.String(20), default="pcs")        # pcs, meters, rolls...
    quantity = db.Column(db.Float, default=0)
    reorder_level = db.Column(db.Float, default=5)         # trigger "low stock" below this
    unit_price = db.Column(db.Float, default=0)
    supplier = db.Column(db.String(120))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    purchases = db.relationship("PurchaseRecord", back_populates="item", cascade="all, delete-orphan")

    @property
    def is_low_stock(self):
        return self.quantity <= self.reorder_level

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "category": self.category,
            "unit": self.unit,
            "quantity": self.quantity,
            "reorder_level": self.reorder_level,
            "unit_price": self.unit_price,
            "supplier": self.supplier,
            "is_low_stock": self.is_low_stock,
        }


class PurchaseRecord(db.Model):
    __tablename__ = "purchase_records"

    id = db.Column(db.Integer, primary_key=True)
    item_id = db.Column(db.Integer, db.ForeignKey("inventory_items.id"), nullable=False)
    quantity = db.Column(db.Float, nullable=False)
    cost = db.Column(db.Float, nullable=False)
    supplier = db.Column(db.String(120))
    purchased_at = db.Column(db.DateTime, default=datetime.utcnow)

    item = db.relationship("InventoryItem", back_populates="purchases")

    def to_dict(self):
        return {
            "id": self.id,
            "item_id": self.item_id,
            "quantity": self.quantity,
            "cost": self.cost,
            "supplier": self.supplier,
            "purchased_at": self.purchased_at.isoformat() if self.purchased_at else None,
        }


class Notification(db.Model):
    __tablename__ = "notifications"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"))
    title = db.Column(db.String(150), nullable=False)
    message = db.Column(db.Text)
    category = db.Column(db.String(30), default="general")  # order | payment | inventory | system
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "title": self.title,
            "message": self.message,
            "category": self.category,
            "is_read": self.is_read,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
