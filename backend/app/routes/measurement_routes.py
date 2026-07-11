from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models.measurement import Measurement, GARMENT_TYPES

measurement_bp = Blueprint("measurements", __name__)

STANDARD_FIELDS = ["chest", "shoulder", "sleeve", "neck", "waist", "length", "hip", "bottom", "inseam"]


@measurement_bp.get("")
@jwt_required()
def list_measurements():
    customer_id = request.args.get("customer_id", type=int)
    query = Measurement.query
    if customer_id:
        query = query.filter_by(customer_id=customer_id)
    measurements = query.order_by(Measurement.created_at.desc()).all()
    return jsonify([m.to_dict() for m in measurements])


@measurement_bp.get("/<int:measurement_id>")
@jwt_required()
def get_measurement(measurement_id):
    return jsonify(Measurement.query.get_or_404(measurement_id).to_dict())


@measurement_bp.post("")
@jwt_required()
def create_measurement():
    data = request.get_json(force=True) or {}
    if not data.get("customer_id") or not data.get("garment_type"):
        return jsonify({"error": "customer_id and garment_type are required"}), 400
    if data["garment_type"] not in GARMENT_TYPES:
        return jsonify({"error": f"garment_type must be one of {GARMENT_TYPES}"}), 400

    # bump version if this customer already has measurements for this garment
    latest = (Measurement.query
              .filter_by(customer_id=data["customer_id"], garment_type=data["garment_type"])
              .order_by(Measurement.version.desc()).first())
    next_version = (latest.version + 1) if latest else 1

    measurement = Measurement(
        customer_id=data["customer_id"],
        garment_type=data["garment_type"],
        version=next_version,
        notes=data.get("notes"),
        taken_by=get_jwt_identity(),
    )
    for field in STANDARD_FIELDS:
        if field in data:
            setattr(measurement, field, data[field])
    measurement.set_custom_fields(data.get("custom_fields", {}))

    db.session.add(measurement)
    db.session.commit()
    return jsonify(measurement.to_dict()), 201


@measurement_bp.put("/<int:measurement_id>")
@jwt_required()
def update_measurement(measurement_id):
    """
    Edits create a NEW version rather than mutating history in place,
    so past measurements used on old orders stay intact.
    """
    original = Measurement.query.get_or_404(measurement_id)
    data = request.get_json(force=True) or {}

    new_version = Measurement(
        customer_id=original.customer_id,
        garment_type=original.garment_type,
        version=original.version + 1,
        notes=data.get("notes", original.notes),
        taken_by=get_jwt_identity(),
    )
    for field in STANDARD_FIELDS:
        setattr(new_version, field, data.get(field, getattr(original, field)))
    new_version.set_custom_fields(data.get("custom_fields", original.get_custom_fields()))

    db.session.add(new_version)
    db.session.commit()
    return jsonify(new_version.to_dict()), 201


@measurement_bp.delete("/<int:measurement_id>")
@jwt_required()
def delete_measurement(measurement_id):
    measurement = Measurement.query.get_or_404(measurement_id)
    db.session.delete(measurement)
    db.session.commit()
    return jsonify({"message": "measurement deleted"})
