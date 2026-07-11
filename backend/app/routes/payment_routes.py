from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required

from app.extensions import db
from app.models.invoice import Invoice, Payment

payment_bp = Blueprint("payments", __name__)


@payment_bp.get("")
@jwt_required()
def list_payments():
    invoice_id = request.args.get("invoice_id", type=int)
    query = Payment.query
    if invoice_id:
        query = query.filter_by(invoice_id=invoice_id)
    payments = query.order_by(Payment.paid_at.desc()).all()
    return jsonify([p.to_dict() for p in payments])


@payment_bp.get("/pending")
@jwt_required()
def pending_payments():
    invoices = Invoice.query.filter(Invoice.status != "paid").order_by(Invoice.issue_date.desc()).all()
    return jsonify([i.to_dict() for i in invoices])


@payment_bp.post("")
@jwt_required()
def record_payment():
    data = request.get_json(force=True) or {}
    invoice_id = data.get("invoice_id")
    amount = data.get("amount")
    if not invoice_id or not amount:
        return jsonify({"error": "invoice_id and amount are required"}), 400

    invoice = Invoice.query.get_or_404(invoice_id)
    payment = Payment(
        invoice_id=invoice_id,
        amount=amount,
        method=data.get("method", "cash"),
        payment_type=data.get("payment_type", "balance"),
        reference_no=data.get("reference_no"),
    )
    db.session.add(payment)
    db.session.flush()  # so invoice.payments includes it before recalculate()
    invoice.recalculate()
    db.session.commit()
    return jsonify({"payment": payment.to_dict(), "invoice": invoice.to_dict()}), 201


@payment_bp.delete("/<int:payment_id>")
@jwt_required()
def delete_payment(payment_id):
    payment = Payment.query.get_or_404(payment_id)
    invoice = payment.invoice
    db.session.delete(payment)
    db.session.flush()
    invoice.recalculate()
    db.session.commit()
    return jsonify({"message": "payment deleted", "invoice": invoice.to_dict()})
