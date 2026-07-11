from datetime import datetime, date
import uuid

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required

from app.extensions import db
from app.models.order import Order, ORDER_STATUSES

order_bp = Blueprint("orders", __name__)


def _generate_order_number():
    return f"ORD-{datetime.utcnow().strftime('%Y%m%d')}-{uuid.uuid4().hex[:5].upper()}"


@order_bp.get("")
@jwt_required()
def list_orders():
    status = request.args.get("status")
    priority = request.args.get("priority")
    search = request.args.get("search", "").strip()
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)

    query = Order.query
    if status:
        query = query.filter(Order.status == status)
    if priority:
        query = query.filter(Order.priority == priority)
    if search:
        query = query.filter(Order.order_number.ilike(f"%{search}%"))

    pagination = query.order_by(Order.order_date.desc()).paginate(page=page, per_page=per_page, error_out=False)
    return jsonify({
        "orders": [o.to_dict() for o in pagination.items],
        "total": pagination.total,
        "page": page,
        "pages": pagination.pages,
    })


@order_bp.get("/<int:order_id>")
@jwt_required()
def get_order(order_id):
    return jsonify(Order.query.get_or_404(order_id).to_dict())


@order_bp.post("")
@jwt_required()
def create_order():
    data = request.get_json(force=True) or {}
    required = ["customer_id", "dress_type"]
    missing = [f for f in required if not data.get(f)]
    if missing:
        return jsonify({"error": f"missing required fields: {', '.join(missing)}"}), 400

    delivery_date = None
    if data.get("delivery_date"):
        delivery_date = date.fromisoformat(data["delivery_date"])

    order = Order(
        order_number=_generate_order_number(),
        customer_id=data["customer_id"],
        tailor_id=data.get("tailor_id"),
        measurement_id=data.get("measurement_id"),
        dress_type=data["dress_type"],
        fabric=data.get("fabric"),
        quantity=data.get("quantity", 1),
        price=data.get("price", 0),
        delivery_date=delivery_date,
        priority=data.get("priority", "normal"),
        status=data.get("status", "pending"),
        notes=data.get("notes"),
    )
    db.session.add(order)
    db.session.commit()
    return jsonify(order.to_dict()), 201


@order_bp.put("/<int:order_id>")
@jwt_required()
def update_order(order_id):
    order = Order.query.get_or_404(order_id)
    data = request.get_json(force=True) or {}

    for field in ["tailor_id", "measurement_id", "dress_type", "fabric", "quantity",
                  "price", "priority", "notes"]:
        if field in data:
            setattr(order, field, data[field])

    if "delivery_date" in data and data["delivery_date"]:
        order.delivery_date = date.fromisoformat(data["delivery_date"])

    if "status" in data:
        if data["status"] not in ORDER_STATUSES:
            return jsonify({"error": f"status must be one of {ORDER_STATUSES}"}), 400
        order.status = data["status"]

    db.session.commit()
    return jsonify(order.to_dict())


@order_bp.patch("/<int:order_id>/status")
@jwt_required()
def update_status(order_id):
    order = Order.query.get_or_404(order_id)
    new_status = (request.get_json(force=True) or {}).get("status")
    if new_status not in ORDER_STATUSES:
        return jsonify({"error": f"status must be one of {ORDER_STATUSES}"}), 400
    order.status = new_status
    db.session.commit()
    return jsonify(order.to_dict())


@order_bp.delete("/<int:order_id>")
@jwt_required()
def delete_order(order_id):
    order = Order.query.get_or_404(order_id)
    db.session.delete(order)
    db.session.commit()
    return jsonify({"message": "order deleted"})
