from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required

from app.extensions import db
from app.models.customer import Customer

customer_bp = Blueprint("customers", __name__)


@customer_bp.get("")
@jwt_required()
def list_customers():
    search = request.args.get("search", "").strip()
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)

    query = Customer.query
    if search:
        like = f"%{search}%"
        query = query.filter(
            db.or_(Customer.name.ilike(like), Customer.phone.ilike(like), Customer.email.ilike(like))
        )

    pagination = query.order_by(Customer.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)
    return jsonify({
        "customers": [c.to_dict(include_stats=True) for c in pagination.items],
        "total": pagination.total,
        "page": page,
        "pages": pagination.pages,
    })


@customer_bp.get("/<int:customer_id>")
@jwt_required()
def get_customer(customer_id):
    customer = Customer.query.get_or_404(customer_id)
    data = customer.to_dict(include_stats=True)
    data["orders"] = [o.to_dict() for o in customer.orders]
    data["measurements"] = [m.to_dict() for m in customer.measurements]
    return jsonify(data)


@customer_bp.post("")
@jwt_required()
def create_customer():
    data = request.get_json(force=True) or {}
    if not data.get("name") or not data.get("phone"):
        return jsonify({"error": "name and phone are required"}), 400

    customer = Customer(
        name=data["name"], phone=data["phone"], email=data.get("email"),
        address=data.get("address"), photo_url=data.get("photo_url"), notes=data.get("notes"),
    )
    db.session.add(customer)
    db.session.commit()
    return jsonify(customer.to_dict()), 201


@customer_bp.put("/<int:customer_id>")
@jwt_required()
def update_customer(customer_id):
    customer = Customer.query.get_or_404(customer_id)
    data = request.get_json(force=True) or {}
    for field in ["name", "phone", "email", "address", "photo_url", "notes"]:
        if field in data:
            setattr(customer, field, data[field])
    db.session.commit()
    return jsonify(customer.to_dict())


@customer_bp.delete("/<int:customer_id>")
@jwt_required()
def delete_customer(customer_id):
    customer = Customer.query.get_or_404(customer_id)
    db.session.delete(customer)
    db.session.commit()
    return jsonify({"message": "customer deleted"})
