import logging
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.database.db import SessionLocal
from app.services.email_service import _send_email
from app.models.review import Review
from app.models.interview import InterviewSession
from app.config import settings

logger = logging.getLogger(__name__)

def gather_weekly_feedback():
    """
    Gathers platform performance and user feedback from the last 7 days 
    and sends a summary email to the admin/configured list.
    """
    logger.info("Running weekly feedback aggregation job...")
    
    db: Session = SessionLocal()
    try:
        one_week_ago = datetime.utcnow() - timedelta(days=7)
        
        # 1. Fetch recent reviews
        recent_reviews = db.query(Review).filter(Review.created_at >= one_week_ago).all()
        review_count = len(recent_reviews)
        avg_rating = sum([r.rating for r in recent_reviews]) / review_count if review_count > 0 else 0
        
        # 2. Fetch recent interview sessions
        recent_sessions = db.query(InterviewSession).filter(InterviewSession.created_at >= one_week_ago).all()
        session_count = len(recent_sessions)
        
        # 3. Prepare summary text
        feedback_list_html = ""
        for r in recent_reviews[-5:]:  # Last 5 reviews
            feedback_list_html += f"<li><strong>{r.rating}/5</strong>: {r.comment or 'No comment'}</li>"
        
        if not feedback_list_html:
            feedback_list_html = "<li>No new feedback this week.</li>"

        # 4. Build Email
        subject = f"Weekly Platform Feedback — {datetime.now().strftime('%b %d, %Y')}"
        
        html_body = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
            <h2 style="color: #4f46e5;">Weekly Platform Report</h2>
            <p>Here is the activity summary for the last 7 days:</p>
            
            <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin-bottom: 20px;">
                <p style="margin: 0;"><strong>Avg. User Rating:</strong> {avg_rating:.1f}/5.0 ({review_count} reviews)</p>
                <p style="margin: 5px 0 0;"><strong>Interview Sessions:</strong> {session_count} completed</p>
            </div>
            
            <h3 style="font-size: 16px;">Latest User Comments:</h3>
            <ul style="padding-left: 20px; color: #666;">
                {feedback_list_html}
            </ul>
            
            <div style="margin-top: 30px; text-align: center;">
                <a href="{settings.FRONTEND_URL}/admin" style="background: #4f46e5; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">View Admin Dashboard</a>
            </div>
            
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;" />
            <p style="font-size: 12px; color: #999; text-align: center;">Automated Report • AI Resume Interviewer</p>
        </div>
        """
        
        # 5. Send to admin list
        if settings.ADMIN_EMAIL_LIST:
            emails = [e.strip() for e in settings.ADMIN_EMAIL_LIST.split(",") if "@" in e]
            for email in emails:
                _send_email(email, subject, html_body)
                logger.info(f"Weekly feedback sent to {email}")
        else:
            logger.warning("ADMIN_EMAIL_LIST is empty, skipping weekly feedback email.")
            
    except Exception as e:
        logger.error(f"Error in weekly feedback job: {str(e)}")
    finally:
        db.close()
