from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import qrcode
from io import BytesIO
import base64
from reportlab.lib.pagesizes import letter, landscape
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from reportlab.lib import colors
import resend
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'lumenxo-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# Email setup
resend.api_key = os.environ.get('RESEND_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
FRONTEND_URL = os.environ.get('FRONTEND_URL', 'https://train-lumen.preview.emergentagent.com')

security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============ MODELS ============

class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: str = "student"  # student or admin

class UserCreate(UserBase):
    password: str

class User(UserBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    internship_id: Optional[str] = None
    created_at: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class CourseBase(BaseModel):
    title: str
    description: str
    category: str
    thumbnail: Optional[str] = None
    duration: str  # e.g., "8 weeks"
    video_url: Optional[str] = None  # Google Drive link

class CourseCreate(CourseBase):
    pass

class Course(CourseBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    created_at: str

class ModuleBase(BaseModel):
    title: str
    description: Optional[str] = None
    order: int
    video_url: Optional[str] = None
    notes_url: Optional[str] = None
    assignments: Optional[str] = None

class ModuleCreate(ModuleBase):
    course_id: str

class Module(ModuleBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    course_id: str

class ProgressBase(BaseModel):
    user_id: str
    course_id: str
    completed_modules: List[str] = []
    progress_percentage: float = 0.0

class ProgressCreate(ProgressBase):
    pass

class ProgressUpdate(BaseModel):
    module_id: str
    completed: bool

class Progress(ProgressBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    last_accessed: str

class CertificateBase(BaseModel):
    user_id: str
    course_id: str
    internship_id: str
    student_name: str
    course_name: str
    duration: str
    issue_date: str

class Certificate(CertificateBase):
    model_config = ConfigDict(extra="ignore")
    id: str

class CertificateVerify(BaseModel):
    search_query: str  # Can be internship_id or student name

class CourseAssignment(BaseModel):
    student_id: str
    course_id: str

class ContactMessage(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str

# ============ UTILITY FUNCTIONS ============

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user is None:
        raise credentials_exception
    return User(**user)

def generate_qr_code(data: str) -> BytesIO:
    """Generate QR code and return as BytesIO"""
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = BytesIO()
    img.save(buffer, format='PNG')
    buffer.seek(0)
    return buffer

def generate_certificate_pdf(certificate_data: dict) -> BytesIO:
    """Generate PDF certificate with QR code"""
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=landscape(letter))
    width, height = landscape(letter)
    
    # Background
    c.setFillColor(colors.HexColor('#020617'))
    c.rect(0, 0, width, height, fill=True)
    
    # Border
    c.setStrokeColor(colors.HexColor('#3B82F6'))
    c.setLineWidth(5)
    c.rect(30, 30, width-60, height-60, fill=False)
    
    # Title
    c.setFillColor(colors.HexColor('#3B82F6'))
    c.setFont("Helvetica-Bold", 48)
    c.drawCentredString(width/2, height-100, "Certificate of Completion")
    
    # Subtitle
    c.setFillColor(colors.white)
    c.setFont("Helvetica", 16)
    c.drawCentredString(width/2, height-140, "This is to certify that")
    
    # Student Name
    c.setFillColor(colors.HexColor('#06B6D4'))
    c.setFont("Helvetica-Bold", 36)
    c.drawCentredString(width/2, height-200, certificate_data['student_name'])
    
    # Completion text
    c.setFillColor(colors.white)
    c.setFont("Helvetica", 16)
    c.drawCentredString(width/2, height-240, "has successfully completed")
    
    # Course Name
    c.setFillColor(colors.HexColor('#3B82F6'))
    c.setFont("Helvetica-Bold", 28)
    c.drawCentredString(width/2, height-290, certificate_data['course_name'])
    
    # Duration
    c.setFillColor(colors.white)
    c.setFont("Helvetica", 14)
    c.drawCentredString(width/2, height-330, f"Duration: {certificate_data['duration']}")
    
    # Internship ID and Date
    c.setFont("Helvetica", 12)
    c.drawString(80, 120, f"Internship ID: {certificate_data['internship_id']}")
    c.drawString(80, 95, f"Issue Date: {certificate_data['issue_date'][:10]}")
    
    # Generate and add QR code
    qr_data = f"https://train-lumen.preview.emergentagent.com/verify-certificate?id={certificate_data['internship_id']}"
    qr_buffer = generate_qr_code(qr_data)
    qr_image = ImageReader(qr_buffer)
    c.drawImage(qr_image, width-180, 80, width=100, height=100)
    
    # Footer
    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 14)
    c.drawCentredString(width/2, 60, "LumenXo Software Pvt. Ltd.")
    c.setFont("Helvetica", 10)
    c.drawCentredString(width/2, 40, "Founded by Bibhash Panda | Empowering Innovation")
    
    c.save()
    buffer.seek(0)
    return buffer

async def send_course_assignment_email(student_email: str, student_name: str, course_name: str):
    """Send email notification when course is assigned"""
    if not resend.api_key or resend.api_key == '':
        logging.warning("Resend API key not configured, skipping email")
        return
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }}
            .container {{ max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; }}
            .header {{ background: linear-gradient(135deg, #3B82F6, #06B6D4); padding: 30px; text-align: center; }}
            .header h1 {{ color: white; margin: 0; }}
            .content {{ padding: 30px; }}
            .content h2 {{ color: #3B82F6; }}
            .course-box {{ background: #f0f9ff; border-left: 4px solid #3B82F6; padding: 15px; margin: 20px 0; }}
            .button {{ display: inline-block; background: #3B82F6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }}
            .footer {{ background: #f9fafb; padding: 20px; text-align: center; color: #6b7280; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎉 New Course Assigned!</h1>
            </div>
            <div class="content">
                <h2>Hello {student_name},</h2>
                <p>Great news! You've been assigned a new course on the LumenXo Learning Platform.</p>
                
                <div class="course-box">
                    <h3 style="margin:0; color:#3B82F6;">📚 {course_name}</h3>
                    <p style="margin:10px 0 0 0;">Duration: 2 months</p>
                </div>
                
                <p><strong>What's Next?</strong></p>
                <ul>
                    <li>Login to your dashboard to access the course</li>
                    <li>Watch video lectures at your own pace</li>
                    <li>Complete assignments and track your progress</li>
                    <li>Earn your certificate upon completion</li>
                </ul>
                
                <p style="margin-top:20px;">
                    <strong>🏆 Remember:</strong> Top 5 interns get paid stipend up to ₹8,000 and work on industrial projects!
                </p>
                
                <a href="https://train-lumen.preview.emergentagent.com/dashboard" class="button">
                    Go to Dashboard →
                </a>
            </div>
            <div class="footer">
                <p><strong>LumenXo Software Pvt. Ltd.</strong></p>
                <p>Founded by Bibhash Panda | Empowering Innovation</p>
                <p>Balasore, Odisha, India</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    try:
        params = {
            "from": SENDER_EMAIL,
            "to": [student_email],
            "subject": f"🎓 New Course Assigned: {course_name}",
            "html": html_content
        }
        
        await asyncio.to_thread(resend.Emails.send, params)
        logging.info(f"Email sent to {student_email} for course {course_name}")
    except Exception as e:
        logging.error(f"Failed to send email: {str(e)}")

# ============ AUTH ROUTES ============

@api_router.post("/auth/register", response_model=Token)
async def register(user_input: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_input.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Generate internship ID for students
    internship_id = None
    if user_input.role == "student":
        internship_id = f"LXO{datetime.now(timezone.utc).year}{str(uuid.uuid4())[:8].upper()}"
    
    # Create user
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "name": user_input.name,
        "email": user_input.email,
        "password_hash": get_password_hash(user_input.password),
        "role": user_input.role,
        "internship_id": internship_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    # Create token
    access_token = create_access_token(data={"sub": user_id})
    
    user = User(
        id=user_id,
        name=user_input.name,
        email=user_input.email,
        role=user_input.role,
        internship_id=internship_id,
        created_at=user_doc["created_at"]
    )
    
    return Token(access_token=access_token, token_type="bearer", user=user)

@api_router.post("/auth/login", response_model=Token)
async def login(user_input: UserLogin):
    # Find user
    user_doc = await db.users.find_one({"email": user_input.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Verify password
    if not verify_password(user_input.password, user_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Create token
    access_token = create_access_token(data={"sub": user_doc["id"]})
    
    user = User(
        id=user_doc["id"],
        name=user_doc["name"],
        email=user_doc["email"],
        role=user_doc["role"],
        internship_id=user_doc.get("internship_id"),
        created_at=user_doc["created_at"]
    )
    
    return Token(access_token=access_token, token_type="bearer", user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ============ COURSE ROUTES ============

@api_router.get("/courses", response_model=List[Course])
async def get_courses():
    courses = await db.courses.find({}, {"_id": 0}).to_list(100)
    return [Course(**course) for course in courses]

@api_router.get("/courses/{course_id}", response_model=Course)
async def get_course(course_id: str):
    course = await db.courses.find_one({"id": course_id}, {"_id": 0})
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return Course(**course)

@api_router.post("/courses", response_model=Course)
async def create_course(
    course_input: CourseCreate,
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can create courses")
    
    course_id = str(uuid.uuid4())
    course_doc = {
        "id": course_id,
        **course_input.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.courses.insert_one(course_doc)
    return Course(**course_doc)

# ============ MODULE ROUTES ============

@api_router.get("/modules/{course_id}", response_model=List[Module])
async def get_modules(course_id: str):
    modules = await db.modules.find({"course_id": course_id}, {"_id": 0}).sort("order", 1).to_list(100)
    return [Module(**module) for module in modules]

@api_router.post("/modules", response_model=Module)
async def create_module(
    module_input: ModuleCreate,
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can create modules")
    
    module_id = str(uuid.uuid4())
    module_doc = {
        "id": module_id,
        **module_input.model_dump()
    }
    
    await db.modules.insert_one(module_doc)
    return Module(**module_doc)

# ============ PROGRESS ROUTES ============

@api_router.get("/progress/{course_id}", response_model=Optional[Progress])
async def get_progress(
    course_id: str,
    current_user: User = Depends(get_current_user)
):
    progress = await db.progress.find_one(
        {"user_id": current_user.id, "course_id": course_id},
        {"_id": 0}
    )
    
    if not progress:
        # Create initial progress
        progress_doc = {
            "id": str(uuid.uuid4()),
            "user_id": current_user.id,
            "course_id": course_id,
            "completed_modules": [],
            "progress_percentage": 0.0,
            "last_accessed": datetime.now(timezone.utc).isoformat()
        }
        await db.progress.insert_one(progress_doc)
        return Progress(**progress_doc)
    
    return Progress(**progress)

@api_router.post("/progress/{course_id}/update")
async def update_progress(
    course_id: str,
    update: ProgressUpdate,
    current_user: User = Depends(get_current_user)
):
    # Get current progress
    progress = await db.progress.find_one(
        {"user_id": current_user.id, "course_id": course_id},
        {"_id": 0}
    )
    
    if not progress:
        progress = {
            "id": str(uuid.uuid4()),
            "user_id": current_user.id,
            "course_id": course_id,
            "completed_modules": [],
            "progress_percentage": 0.0,
            "last_accessed": datetime.now(timezone.utc).isoformat()
        }
    
    completed_modules = progress.get("completed_modules", [])
    
    if update.completed and update.module_id not in completed_modules:
        completed_modules.append(update.module_id)
    elif not update.completed and update.module_id in completed_modules:
        completed_modules.remove(update.module_id)
    
    # Calculate progress percentage
    total_modules = await db.modules.count_documents({"course_id": course_id})
    progress_percentage = (len(completed_modules) / total_modules * 100) if total_modules > 0 else 0
    
    # Update progress
    await db.progress.update_one(
        {"user_id": current_user.id, "course_id": course_id},
        {
            "$set": {
                "completed_modules": completed_modules,
                "progress_percentage": progress_percentage,
                "last_accessed": datetime.now(timezone.utc).isoformat()
            }
        },
        upsert=True
    )
    
    return {"success": True, "progress_percentage": progress_percentage}

@api_router.get("/progress/user/all", response_model=List[Progress])
async def get_user_progress(current_user: User = Depends(get_current_user)):
    progress_list = await db.progress.find({"user_id": current_user.id}, {"_id": 0}).to_list(100)
    return [Progress(**p) for p in progress_list]

# ============ CONTACT ROUTE ============

@api_router.post("/contact")
async def submit_contact(message: ContactMessage):
    message_doc = {
        "id": str(uuid.uuid4()),
        **message.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.contact_messages.insert_one(message_doc)
    return {"success": True, "message": "Message sent successfully"}

# ============ CERTIFICATE ROUTES ============

@api_router.post("/certificates/verify")
async def verify_certificate(verify: CertificateVerify):
    # Search by internship ID or student name
    query = {
        "$or": [
            {"internship_id": verify.search_query},
            {"student_name": {"$regex": verify.search_query, "$options": "i"}}
        ]
    }
    
    certificate = await db.certificates.find_one(query, {"_id": 0})
    
    if not certificate:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    return Certificate(**certificate)

@api_router.post("/certificates/generate")
async def generate_certificate(current_user: User = Depends(get_current_user)):
    # Check if user has completed any course
    completed_progress = await db.progress.find_one(
        {
            "user_id": current_user.id,
            "progress_percentage": 100
        },
        {"_id": 0}
    )
    
    if not completed_progress:
        raise HTTPException(status_code=400, detail="No completed courses found")
    
    # Get course details
    course = await db.courses.find_one({"id": completed_progress["course_id"]}, {"_id": 0})
    
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Check if certificate already exists
    existing_cert = await db.certificates.find_one({
        "user_id": current_user.id,
        "course_id": course["id"]
    }, {"_id": 0})
    
    if existing_cert:
        return Certificate(**existing_cert)
    
    # Create new certificate
    certificate_doc = {
        "id": str(uuid.uuid4()),
        "user_id": current_user.id,
        "course_id": course["id"],
        "internship_id": current_user.internship_id,
        "student_name": current_user.name,
        "course_name": course["title"],
        "duration": course["duration"],
        "issue_date": datetime.now(timezone.utc).isoformat()
    }
    
    await db.certificates.insert_one(certificate_doc)
    return Certificate(**certificate_doc)

@api_router.get("/certificates/user", response_model=List[Certificate])
async def get_user_certificates(current_user: User = Depends(get_current_user)):
    certificates = await db.certificates.find({"user_id": current_user.id}, {"_id": 0}).to_list(100)
    return [Certificate(**cert) for cert in certificates]

@api_router.get("/certificates/download/{internship_id}")
async def download_certificate(internship_id: str):
    from fastapi.responses import StreamingResponse
    
    # Get certificate
    certificate = await db.certificates.find_one({"internship_id": internship_id}, {"_id": 0})
    if not certificate:
        raise HTTPException(status_code=404, detail="Certificate not found")
    
    # Generate PDF
    pdf_buffer = generate_certificate_pdf(certificate)
    
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=LumenXo_Certificate_{internship_id}.pdf"
        }
    )

# ============ LEADERBOARD ROUTE ============

@api_router.get("/leaderboard")
async def get_leaderboard():
    # Get all students with their progress
    students = await db.users.find({"role": "student"}, {"_id": 0}).to_list(1000)
    
    leaderboard = []
    for student in students:
        # Get student's progress
        progress_list = await db.progress.find({"user_id": student["id"]}, {"_id": 0}).to_list(100)
        
        # Calculate stats
        total_courses = len(progress_list)
        completed_courses = sum(1 for p in progress_list if p.get("progress_percentage", 0) >= 100)
        avg_progress = sum(p.get("progress_percentage", 0) for p in progress_list) / len(progress_list) if progress_list else 0
        
        # Get certificates count
        certs_count = await db.certificates.count_documents({"user_id": student["id"]})
        
        leaderboard.append({
            "id": student["id"],
            "name": student["name"],
            "email": student["email"],
            "internship_id": student.get("internship_id"),
            "total_courses": total_courses,
            "completed_courses": completed_courses,
            "avg_progress": round(avg_progress, 1),
            "certificates": certs_count,
            "score": round(avg_progress + (completed_courses * 10) + (certs_count * 5), 1)
        })
    
    # Sort by score descending
    leaderboard.sort(key=lambda x: x["score"], reverse=True)
    
    return leaderboard[:10]  # Top 10

# ============ ADMIN ROUTES ============

@api_router.get("/admin/students", response_model=List[User])
async def get_all_students(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    students = await db.users.find({"role": "student"}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return [User(**student) for student in students]

@api_router.delete("/courses/{course_id}")
async def delete_course(course_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.courses.delete_one({"id": course_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Also delete associated modules
    await db.modules.delete_many({"course_id": course_id})
    
    return {"success": True, "message": "Course deleted successfully"}

@api_router.post("/admin/assign-course")
async def assign_course_to_student(
    assignment: CourseAssignment,
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Check if assignment already exists
    existing = await db.course_assignments.find_one({
        "student_id": assignment.student_id,
        "course_id": assignment.course_id
    })
    
    if existing:
        return {"success": True, "message": "Course already assigned"}
    
    # Get student and course details for email
    student = await db.users.find_one({"id": assignment.student_id}, {"_id": 0})
    course = await db.courses.find_one({"id": assignment.course_id}, {"_id": 0})
    
    # Create assignment
    assignment_doc = {
        "id": str(uuid.uuid4()),
        "student_id": assignment.student_id,
        "course_id": assignment.course_id,
        "assigned_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.course_assignments.insert_one(assignment_doc)
    
    # Send email notification
    if student and course:
        try:
            await send_course_assignment_email(
                student["email"],
                student["name"],
                course["title"]
            )
        except Exception as e:
            logging.error(f"Email sending failed: {str(e)}")
    
    return {"success": True, "message": "Course assigned successfully and email sent"}

@api_router.delete("/admin/unassign-course")
async def unassign_course_from_student(
    assignment: CourseAssignment,
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.course_assignments.delete_one({
        "student_id": assignment.student_id,
        "course_id": assignment.course_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Assignment not found")
    
    return {"success": True, "message": "Course unassigned successfully"}

@api_router.get("/admin/student/{student_id}/courses")
async def get_student_assigned_courses(
    student_id: str,
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get assigned course IDs
    assignments = await db.course_assignments.find({"student_id": student_id}, {"_id": 0}).to_list(100)
    course_ids = [a["course_id"] for a in assignments]
    
    # Get course details
    courses = await db.courses.find({"id": {"$in": course_ids}}, {"_id": 0}).to_list(100)
    return [Course(**course) for course in courses]

@api_router.get("/courses/assigned", response_model=List[Course])
async def get_my_assigned_courses(current_user: User = Depends(get_current_user)):
    # Get courses assigned to current user
    assignments = await db.course_assignments.find({"student_id": current_user.id}, {"_id": 0}).to_list(100)
    course_ids = [a["course_id"] for a in assignments]
    
    if not course_ids:
        return []
    
    # Get course details
    courses = await db.courses.find({"id": {"$in": course_ids}}, {"_id": 0}).to_list(100)
    return [Course(**course) for course in courses]

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()