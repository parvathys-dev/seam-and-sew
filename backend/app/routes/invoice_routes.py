from datetime import datetime, date
import uuid

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required

from app.extensions import db
from app.models.invoice import Invoice
from app.models.order import Order

invoice_bp = Blueprint("invoices", __name__)


def _generate_invoice_number():
    return f"INV-{datetime.utcnow().strftime('%Y%m%d')}-{uuid.uuid4().hex[:5].upper()}"


@invoice_bp.get("")
@jwt_required()
def list_invoices():
    status = request.args.get("status")
    query = Invoice.query
    if status:
        query = query.filter_by(status=status)
    invoices = query.order_by(Invoice.issue_date.desc()).all()
    return jsonify([i.to_dict() for i in invoices])


@invoice_bp.get("/<int:invoice_id>")
@jwt_required()
def get_invoice(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)
    data = invoice.to_dict()
    data["payments"] = [p.to_dict() for p in invoice.payments]
    data["order"] = invoice.order.to_dict() if invoice.order else None
    return jsonify(data)


@invoice_bp.post("")
@jwt_required()
def create_invoice():
    data = request.get_json(force=True) or {}
    order_id = data.get("order_id")
    if not order_id:
        return jsonify({"error": "order_id is required"}), 400

    order = Order.query.get_or_404(order_id)
    invoice = Invoice(
        invoice_number=_generate_invoice_number(),
        order_id=order.id,
        customer_id=order.customer_id,
        subtotal=data.get("subtotal", order.price * order.quantity),
        gst_percent=data.get("gst_percent", 0),
        discount=data.get("discount", 0),
        advance_paid=data.get("advance_paid", 0),
        due_date=date.fromisoformat(data["due_date"]) if data.get("due_date") else None,
    )
    invoice.recalculate()
    db.session.add(invoice)
    db.session.commit()
    return jsonify(invoice.to_dict()), 201


@invoice_bp.put("/<int:invoice_id>")
@jwt_required()
def update_invoice(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)
    data = request.get_json(force=True) or {}
    for field in ["subtotal", "gst_percent", "discount", "advance_paid"]:
        if field in data:
            setattr(invoice, field, data[field])
    if "due_date" in data and data["due_date"]:
        invoice.due_date = date.fromisoformat(data["due_date"])
    invoice.recalculate()
    db.session.commit()
    return jsonify(invoice.to_dict())


@invoice_bp.delete("/<int:invoice_id>")
@jwt_required()
def delete_invoice(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)
    db.session.delete(invoice)
    db.session.commit()
    return jsonify({"message": "invoice deleted"})
