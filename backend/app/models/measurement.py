import json
from datetime import datetime
from app.extensions import db

GARMENT_TYPES = ["shirt", "pant", "kurti", "blouse", "salwar", "lehenga", "suit", "custom"]


class Measurement(db.Model):
    """
    One row per saved measurement 'version' for a customer + garment type.
    Standard fields cover the common garments; `custom_fields` (JSON) holds
    anything else (e.g. lehenga-specific or one-off fields) so the schema
    never has to change for a new garment style.
    """
    __tablename__ = "measurements"

    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey("customers.id"), nullable=False)
    garment_type = db.Column(db.String(30), nullable=False)  # see GARMENT_TYPES
    version = db.Column(db.Integer, default=1)  # increments each time this customer+garment is re-measured

    # --- shirt / kurti / blouse / suit shared fields ---
    chest = db.Column(db.Float)
    shoulder = db.Column(db.Float)
    sleeve = db.Column(db.Float)
    neck = db.Column(db.Float)
    waist = db.Column(db.Float)
    length = db.Column(db.Float)

    # --- pant / salwar / lehenga shared fields ---
    hip = db.Column(db.Float)
    bottom = db.Column(db.Float)
    inseam = db.Column(db.Float)

    # --- anything garment-specific / one-off, stored as JSON text ---
    custom_fields = db.Column(db.Text)  # JSON string: {"field_name": value, ...}

    notes = db.Column(db.Text)
    taken_by = db.Column(db.Integer, db.ForeignKey("users.id"))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    customer = db.relationship("Customer", back_populates="measurements")
    orders = db.relationship("Order", back_populates="measurement")

    def get_custom_fields(self):
        return json.loads(self.custom_fields) if self.custom_fields else {}

    def set_custom_fields(self, data: dict):
        self.custom_fields = json.dumps(data or {})

    def to_dict(self):
        return {
            "id": self.id,
            "customer_id": self.customer_id,
            "garment_type": self.garment_type,
            "version": self.version,
            "chest": self.chest,
            "shoulder": self.shoulder,
            "sleeve": self.sleeve,
            "neck": self.neck,
            "waist": self.waist,
            "length": self.length,
            "hip": self.hip,
            "bottom": self.bottom,
            "inseam": self.inseam,
            "custom_fields": self.get_custom_fields(),
            "notes": self.notes,
            "taken_by": self.taken_by,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
