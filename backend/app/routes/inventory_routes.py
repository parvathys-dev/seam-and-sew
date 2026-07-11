from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required

from app.extensions import db
from app.models.inventory import InventoryItem, PurchaseRecord

inventory_bp = Blueprint("inventory", __name__)


@inventory_bp.get("")
@jwt_required()
def list_items():
    category = request.args.get("category")
    low_stock_only = request.args.get("low_stock") == "true"
    query = InventoryItem.query
    if category:
        query = query.filter_by(category=category)
    items = query.order_by(InventoryItem.name).all()
    if low_stock_only:
        items = [i for i in items if i.is_low_stock]
    return jsonify([i.to_dict() for i in items])


@inventory_bp.post("")
@jwt_required()
def create_item():
    data = request.get_json(force=True) or {}
    if not data.get("name") or not data.get("category"):
        return jsonify({"error": "name and category are required"}), 400
    item = InventoryItem(
        name=data["name"], category=data["category"], unit=data.get("unit", "pcs"),
        quantity=data.get("quantity", 0), reorder_level=data.get("reorder_level", 5),
        unit_price=data.get("unit_price", 0), supplier=data.get("supplier"),
    )
    db.session.add(item)
    db.session.commit()
    return jsonify(item.to_dict()), 201


@inventory_bp.put("/<int:item_id>")
@jwt_required()
def update_item(item_id):
    item = InventoryItem.query.get_or_404(item_id)
    data = request.get_json(force=True) or {}
    for field in ["name", "category", "unit", "quantity", "reorder_level", "unit_price", "supplier"]:
        if field in data:
            setattr(item, field, data[field])
    db.session.commit()
    return jsonify(item.to_dict())


@inventory_bp.delete("/<int:item_id>")
@jwt_required()
def delete_item(item_id):
    item = InventoryItem.query.get_or_404(item_id)
    db.session.delete(item)
    db.session.commit()
    return jsonify({"message": "item deleted"})


@inventory_bp.post("/<int:item_id>/purchase")
@jwt_required()
def record_purchase(item_id):
    item = InventoryItem.query.get_or_404(item_id)
    data = request.get_json(force=True) or {}
    quantity = data.get("quantity")
    cost = data.get("cost")
    if not quantity or cost is None:
        return jsonify({"error": "quantity and cost are required"}), 400

    purchase = PurchaseRecord(item_id=item.id, quantity=quantity, cost=cost, supplier=data.get("supplier"))
    item.quantity += quantity
    db.session.add(purchase)
    db.session.commit()
    return jsonify({"item": item.to_dict(), "purchase": purchase.to_dict()}), 201
