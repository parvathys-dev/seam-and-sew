from datetime import datetime, timedelta
import secrets

from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token, create_refresh_token,
    jwt_required, get_jwt_identity
)

from app.extensions import db
from app.models.user import User

auth_bp = Blueprint("auth", __name__)

# In-memory reset-token store (fine for a single-instance SQLite app;
# swap for a DB table if you ever run multiple workers)
_reset_tokens = {}


@auth_bp.post("/register")
def register():
    data = request.get_json(force=True) or {}
    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    role = data.get("role", "admin")  # first account is typically the shop owner/admin

    if not name or not email or not password:
        return jsonify({"error": "name, email and password are required"}), 400
    if len(password) < 6:
        return jsonify({"error": "password must be at least 6 characters"}), 400
    if User.query.filter_by(email=email).first():
        return jsonify({"error": "an account with this email already exists"}), 409

    user = User(name=name, email=email, role=role)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    refresh = create_refresh_token(identity=str(user.id))
    return jsonify({"user": user.to_dict(), "access_token": token, "refresh_token": refresh}), 201


@auth_bp.post("/login")
def login():
    data = request.get_json(force=True) or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    remember_me = bool(data.get("remember_me", False))

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"error": "invalid email or password"}), 401
    if not user.is_active:
        return jsonify({"error": "this account has been disabled"}), 403

    expires = timedelta(days=30) if remember_me else timedelta(hours=8)
    token = create_access_token(identity=str(user.id), expires_delta=expires)
    refresh = create_refresh_token(identity=str(user.id))
    return jsonify({"user": user.to_dict(), "access_token": token, "refresh_token": refresh})


@auth_bp.get("/me")
@jwt_required()
def me():
    user = User.query.get_or_404(get_jwt_identity())
    return jsonify(user.to_dict())


@auth_bp.post("/refresh")
@jwt_required(refresh=True)
def refresh():
    identity = get_jwt_identity()
    token = create_access_token(identity=identity)
    return jsonify({"access_token": token})


@auth_bp.post("/forgot-password")
def forgot_password():
    """
    Issues a short-lived reset token. In production this would be emailed;
    here it's returned directly so the flow is testable end-to-end without
    an SMTP setup.
    """
    data = request.get_json(force=True) or {}
    email = data.get("email", "").strip().lower()
    user = User.query.filter_by(email=email).first()
    if not user:
        # Don't reveal whether the email exists
        return jsonify({"message": "if that email exists, a reset link has been sent"})

    token = secrets.token_urlsafe(32)
    _reset_tokens[token] = {"user_id": user.id, "expires": datetime.utcnow() + timedelta(minutes=30)}
    return jsonify({"message": "reset token issued", "reset_token": token})


@auth_bp.post("/reset-password")
def reset_password():
    data = request.get_json(force=True) or {}
    token = data.get("token")
    new_password = data.get("password", "")

    record = _reset_tokens.get(token)
    if not record or record["expires"] < datetime.utcnow():
        return jsonify({"error": "reset token is invalid or expired"}), 400
    if len(new_password) < 6:
        return jsonify({"error": "password must be at least 6 characters"}), 400

    user = User.query.get(record["user_id"])
    user.set_password(new_password)
    db.session.commit()
    del _reset_tokens[token]
    return jsonify({"message": "password updated successfully"})
