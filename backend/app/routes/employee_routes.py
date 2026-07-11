from datetime import date

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required

from app.extensions import db
from app.models.user import User, Attendance
from app.models.order import Order

employee_bp = Blueprint("employees", __name__)


@employee_bp.get("")
@jwt_required()
def list_employees():
    role = request.args.get("role")  # tailor | helper | admin
    query = User.query
    if role:
        query = query.filter_by(role=role)
    return jsonify([u.to_dict() for u in query.order_by(User.name).all()])


@employee_bp.get("/<int:employee_id>")
@jwt_required()
def get_employee(employee_id):
    employee = User.query.get_or_404(employee_id)
    data = employee.to_dict(include_sensitive=True)
    data["assigned_orders"] = [o.to_dict() for o in employee.orders_assigned]
    data["performance"] = {
        "total_assigned": len(employee.orders_assigned),
        "completed": len([o for o in employee.orders_assigned if o.status in ("completed", "delivered")]),
    }
    return jsonify(data)


@employee_bp.post("")
@jwt_required()
def create_employee():
    data = request.get_json(force=True) or {}
    if not data.get("name") or not data.get("email") or not data.get("password"):
        return jsonify({"error": "name, email and password are required"}), 400
    if User.query.filter_by(email=data["email"].lower()).first():
        return jsonify({"error": "an account with this email already exists"}), 409

    employee = User(
        name=data["name"], email=data["email"].lower(), role=data.get("role", "tailor"),
        phone=data.get("phone"), photo_url=data.get("photo_url"), salary=data.get("salary", 0),
    )
    employee.set_password(data["password"])
    db.session.add(employee)
    db.session.commit()
    return jsonify(employee.to_dict(include_sensitive=True)), 201


@employee_bp.put("/<int:employee_id>")
@jwt_required()
def update_employee(employee_id):
    employee = User.query.get_or_404(employee_id)
    data = request.get_json(force=True) or {}
    for field in ["name", "phone", "photo_url", "role", "salary", "is_active"]:
        if field in data:
            setattr(employee, field, data[field])
    db.session.commit()
    return jsonify(employee.to_dict(include_sensitive=True))


@employee_bp.delete("/<int:employee_id>")
@jwt_required()
def delete_employee(employee_id):
    employee = User.query.get_or_404(employee_id)
    db.session.delete(employee)
    db.session.commit()
    return jsonify({"message": "employee deleted"})


@employee_bp.post("/<int:employee_id>/attendance")
@jwt_required()
def mark_attendance(employee_id):
    User.query.get_or_404(employee_id)  # 404 if employee doesn't exist
    data = request.get_json(force=True) or {}
    record = Attendance(
        employee_id=employee_id,
        date=date.fromisoformat(data["date"]) if data.get("date") else date.today(),
        status=data.get("status", "present"),
    )
    db.session.add(record)
    db.session.commit()
    return jsonify(record.to_dict()), 201


@employee_bp.get("/<int:employee_id>/attendance")
@jwt_required()
def get_attendance(employee_id):
    records = Attendance.query.filter_by(employee_id=employee_id).order_by(Attendance.date.desc()).all()
    return jsonify([r.to_dict() for r in records])
