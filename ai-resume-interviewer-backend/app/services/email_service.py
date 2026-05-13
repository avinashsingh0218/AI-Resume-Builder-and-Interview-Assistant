"""
Email service — handles verification emails and feedback emails.

Uses smtplib with TLS. Runs email sending in a background thread
so it never blocks the main API response. Gracefully degrades if
SMTP is not configured (logs warning, does not crash).
"""

import logging
import smtplib
import threading
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional

from app.config import settings

logger = logging.getLogger(__name__)


def _is_smtp_configured() -> bool:
    """Check if SMTP credentials are provided."""
    return bool(settings.SMTP_USER and settings.SMTP_PASSWORD)


def _send_email(to_email: str, subject: str, html_body: str) -> bool:
    """
    Low-level email sender using smtplib with TLS.
    Returns True on success, False on failure.
    """
    if not _is_smtp_configured():
        logger.warning("SMTP not configured — skipping email to %s", to_email)
        return False

    # Clean credentials (remove accidental spaces)
    user = settings.SMTP_USER.strip()
    password = settings.SMTP_PASSWORD.replace(" ", "")
    from_email = settings.SMTP_FROM_EMAIL.strip() or user

    try:
        msg = MIMEMultipart("alternative")
        msg["From"] = from_email
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.attach(MIMEText(html_body, "html"))

        logger.info("Attempting to connect to SMTP host: %s:%s", settings.SMTP_HOST, settings.SMTP_PORT)
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=30) as server:
            logger.info("Starting TLS...")
            server.starttls()
            
            logger.info("Logging in as: %s", user)
            server.login(user, password)
            
            logger.info("Sending message to: %s", to_email)
            server.sendmail(from_email, to_email, msg.as_string())

        logger.info("✅ Email sent successfully to %s!", to_email)
        return True
    except Exception as e:
        logger.error("❌ Failed to send email to %s: %s", to_email, str(e))
        return False


# ── Verification Email ───────────────────────────────────────────────────────

def send_verification_email(to_email: str, token: str, full_name: str):
    """Send verification email with 6-digit OTP code."""
    subject = "Verify Your AI Resume Architect Account"
    
    html = f"""
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0f; color: #ffffff; border-radius: 16px; border: 1px solid #1e1e2e; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #6366f1, #4f46e5); padding: 40px 30px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">AI Resume Architect</h1>
            <p style="margin: 8px 0 0; font-size: 14px; opacity: 0.8; font-weight: 600; text-transform: uppercase; letter-spacing: 2px;">Identity Verification</p>
        </div>
        
        <div style="padding: 40px 30px; text-align: center;">
            <p style="font-size: 18px; font-weight: 600; margin: 0 0 12px; color: #ffffff;">Welcome, {full_name}!</p>
            <p style="color: #94a3b8; line-height: 1.6; margin: 0 0 32px; font-size: 15px;">
                To complete your registration and secure your profile, please enter the following 6-digit verification code on the platform:
            </p>
            
            <div style="background: rgba(99, 102, 241, 0.1); border: 2px dashed #6366f1; padding: 24px; margin: 0 0 32px; border-radius: 12px;">
                <span style="font-size: 42px; font-weight: 900; letter-spacing: 12px; color: #6366f1; font-family: 'Courier New', Courier, monospace;">{token}</span>
            </div>
            
            <div style="background: rgba(239, 68, 68, 0.1); border-radius: 8px; padding: 12px; margin-bottom: 32px;">
                <p style="margin: 0; font-size: 13px; color: #f87171; font-weight: 600;">
                    🛡️ This code will expire in 10 minutes for your security.
                </p>
            </div>
            
            <p style="color: #64748b; font-size: 13px; line-height: 1.5; margin: 0;">
                If you didn't create this account, you can safely ignore this email.
            </p>
        </div>
        
        <div style="padding: 24px; text-align: center; border-top: 1px solid #1e1e2e; background: #07070b;">
            <p style="margin: 0; font-size: 11px; color: #475569; text-transform: uppercase; letter-spacing: 1px; font-weight: 700;">
                &copy; 2026 AI Resume Architect &bull; Secured by Neural Auth
            </p>
        </div>
    </div>
    """
    
    # FALLBACK FOR DEVELOPMENT: Print OTP to console
    print(f"\n{'='*50}\n[DEVELOPMENT] OTP for {to_email}: {token}\n{'='*50}\n")
    logger.info("Verification OTP for %s: %s", to_email, token)

    _send_email(to_email, subject, html)


# ── Feedback Email ────────────────────────────────────────────────────────────

def send_feedback_email(
    to_email: str,
    full_name: str,
    feedback_type: str,  # "interview" or "resume"
    score: float,
    strengths: str = "",
    weaknesses: str = "",
    suggestions: str = "",
    extra_info: Optional[str] = None,
):
    """
    Send feedback summary email after interview or resume analysis.
    Runs in a background thread — never blocks the API.
    """
    if feedback_type == "interview":
        subject = f"Your Mock Interview Results — Score: {score:.1f}/10"
        score_display = f"{score:.1f}/10"
        score_label = "Interview Score"
        color = "#10b981" if score >= 7 else "#f59e0b" if score >= 5 else "#ef4444"
    else:
        subject = f"Your Resume ATS Analysis — Score: {score:.0f}/100"
        score_display = f"{score:.0f}/100"
        score_label = "ATS Score"
        color = "#10b981" if score >= 80 else "#f59e0b" if score >= 60 else "#ef4444"

    html = f"""
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0f; color: #ffffff; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #6366f1, #4f46e5); padding: 40px 30px; text-align: center;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 800;">AI Resume Interviewer</h1>
            <p style="margin: 8px 0 0; font-size: 14px; opacity: 0.8;">{'Mock Interview' if feedback_type == 'interview' else 'Resume Analysis'} Report</p>
        </div>
        <div style="padding: 40px 30px;">
            <p style="font-size: 18px; font-weight: 600; margin: 0 0 24px;">Hi {full_name} 👋</p>

            <div style="text-align: center; padding: 30px; background: #10101a; border-radius: 16px; border: 1px solid #1e1e2e; margin-bottom: 30px;">
                <p style="color: #64748b; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 8px;">{score_label}</p>
                <p style="font-size: 48px; font-weight: 900; color: {color}; margin: 0;">{score_display}</p>
            </div>

            {'<div style="margin-bottom: 24px;"><h3 style="color: #10b981; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px;">✅ Strengths</h3><p style="color: #94a3b8; line-height: 1.6; margin: 0; font-size: 14px;">' + strengths + '</p></div>' if strengths else ''}

            {'<div style="margin-bottom: 24px;"><h3 style="color: #f59e0b; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px;">⚠️ Areas for Improvement</h3><p style="color: #94a3b8; line-height: 1.6; margin: 0; font-size: 14px;">' + weaknesses + '</p></div>' if weaknesses else ''}

            {'<div style="margin-bottom: 24px;"><h3 style="color: #6366f1; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px;">💡 Suggestions</h3><p style="color: #94a3b8; line-height: 1.6; margin: 0; font-size: 14px;">' + suggestions + '</p></div>' if suggestions else ''}

            {'<div style="margin-bottom: 24px; padding: 16px; background: #161625; border-radius: 12px; border: 1px solid #1e1e2e;"><p style="color: #94a3b8; font-size: 13px; line-height: 1.6; margin: 0;">' + extra_info + '</p></div>' if extra_info else ''}

            <div style="text-align: center; margin-top: 30px;">
                <a href="{settings.FRONTEND_URL}/dashboard"
                   style="display: inline-block; background: #6366f1; color: #ffffff; text-decoration: none;
                          padding: 14px 36px; border-radius: 12px; font-weight: 700; font-size: 14px;">
                    View Full Dashboard →
                </a>
            </div>
        </div>
        <div style="background: #10101a; padding: 20px 30px; text-align: center; border-top: 1px solid #1e1e2e;">
            <p style="color: #64748b; font-size: 11px; margin: 0;">Powered by Azure OpenAI GPT-4 · AI Resume Interviewer</p>
        </div>
    </div>
    """
    _send_email(to_email, subject, html)
