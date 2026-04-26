from sqlalchemy.orm import declarative_base

Base = declarative_base()

# Import all models here so Base knows about them for create_all / Alembic
from app.models.user import User          # noqa: F401, E402
from app.models.resume import Resume      # noqa: F401, E402
from app.models.interview import InterviewSession, InterviewAnswer  # noqa: F401, E402
