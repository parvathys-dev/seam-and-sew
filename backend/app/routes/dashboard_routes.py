from datetime import date, timedelta

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from sqlalchemy import func

from app.extensions import db
from app.models.order import Order
from app.models.customer import Customer
from app.models.user import User
from app.models.invoice import Invoice, Payment

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.get("/summary")
@jwt_required()
def summary():
    today = date.today()
    month_start = today.replace(day=1)

    todays_orders = Order.query.filter(func.date(Order.order_date) == today).count()
    pending_orders = Order.query.filter(Order.status.in_(["pending", "cutting", "stitching", "trial"])).count()
    completed_orders = Order.query.filter(Order.status.in_(["completed", "delivered"])).count()

    monthly_income = (
        db.session.query(func.coalesce(func.sum(Payment.amount), 0))
        .filter(Payment.paid_at >= month_start)
        .scalar()
    )

    return jsonify({
        "todays_orders": todays_orders,
        "pending_orders": pending_orders,
        "completed_orders": completed_orders,
        "monthly_income": monthly_income,
        "total_customers": Customer.query.count(),
        "total_employees": User.query.filter(User.role != "admin").count(),
    })


@dashboard_bp.get("/order-status-breakdown")
@jwt_required()
def order_status_breakdown():
    rows = db.session.query(Order.status, func.count(Order.id)).group_by(Order.status).all()
    return jsonify({status: count for status, count in rows})


@dashboard_bp.get("/weekly-orders")
@jwt_required()
def weekly_orders():
    start = date.today() - timedelta(days=6)
    rows = (
        db.session.query(func.date(Order.order_date), func.count(Order.id))
        .filter(func.date(Order.order_date) >= start)
        .group_by(func.date(Order.order_date))
        .all()
    )
    return jsonify([{"date": str(d), "orders": c} for d, c in rows])


@dashboard_bp.get("/revenue-chart")
@jwt_required()
def revenue_chart():
    """Last 6 months of collected revenue, for the dashboard line chart."""
    results = []
    today = date.today()
    for i in range(5, -1, -1):
        month = today.replace(day=1) - timedelta(days=30 * i)
        month_start = month.replace(day=1)
        next_month = (month_start.replace(day=28) + timedelta(days=4)).replace(day=1)
        total = (
            db.session.query(func.coalesce(func.sum(Payment.amount), 0))
            .filter(Payment.paid_at >= month_start, Payment.paid_at < next_month)
            .scalar()
        )
        results.append({"month": month_start.strftime("%b %Y"), "revenue": total})
    return jsonify(results)


@dashboard_bp.get("/recent-orders")
@jwt_required()
def recent_orders():
    orders = Order.query.order_by(Order.order_date.desc()).limit(8).all()
    return jsonify([o.to_dict() for o in orders])


@dashboard_bp.get("/recent-customers")
@jwt_required()
def recent_customers():
    customers = Customer.query.order_by(Customer.created_at.desc()).limit(8).all()
    return jsonify([c.to_dict() for c in customers])
