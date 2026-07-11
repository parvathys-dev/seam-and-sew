"""
Seam & Sew backend
Flask application factory.
"""
import os
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from app.extensions import db, bcrypt
from flask import jsonify


def create_app(config_object="config.Config"):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(config_object)

    # Make sure the instance folder exists (holds the SQLite file)
    os.makedirs(app.instance_path, exist_ok=True)

    # ---- extensions ----
    db.init_app(app)
    bcrypt.init_app(app)
    JWTManager(app)
    CORS(app, supports_credentials=True)

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({
            "success": False,
            "message": "API endpoint not found"
        }),404
    @app.errorhandler(500)
    def server_error(error):
        return jsonify({
            "success": False,
            "message": "Internal server error"
        }),500

    # ---- blueprints ----
    from app.routes.auth_routes import auth_bp
    from app.routes.customer_routes import customer_bp
    from app.routes.order_routes import order_bp
    from app.routes.measurement_routes import measurement_bp
    from app.routes.invoice_routes import invoice_bp
    from app.routes.payment_routes import payment_bp
    from app.routes.inventory_routes import inventory_bp
    from app.routes.employee_routes import employee_bp
    from app.routes.dashboard_routes import dashboard_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(customer_bp, url_prefix="/api/customers")
    app.register_blueprint(order_bp, url_prefix="/api/orders")
    app.register_blueprint(measurement_bp, url_prefix="/api/measurements")
    app.register_blueprint(invoice_bp, url_prefix="/api/invoices")
    app.register_blueprint(payment_bp, url_prefix="/api/payments")
    app.register_blueprint(inventory_bp, url_prefix="/api/inventory")
    app.register_blueprint(employee_bp, url_prefix="/api/employees")
    app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")

    with app.app_context():
        db.create_all()

    @app.get("/api/health")
    def health():
        return {"status": "ok", "service": "Seam & Sew API"}

    return app
