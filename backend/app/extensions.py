"""
Shared extension instances.
Kept in their own module so models/routes can import them
without circular-import issues with the app factory.
"""
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt

db = SQLAlchemy()
bcrypt = Bcrypt()
