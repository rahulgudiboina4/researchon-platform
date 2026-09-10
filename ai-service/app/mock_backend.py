from fastapi import FastAPI, HTTPException, Request, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uvicorn
import uuid
import datetime
import sqlite3
import hashlib
import hmac
import base64
import json
import time
import secrets
import os

DATABASE_FILE = "researchon.db"
JWT_SECRET = "rese-archon-saas-crypt-secret-2026"
security = HTTPBearer(auto_error=False)

app = FastAPI(title="ReseArchon Mock Backend", description="Spring Boot API persistence emulator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# CRYPTOGRAPHIC SECURITY HELPERS
# ==========================================

def hash_password(password: str) -> str:
    salt = secrets.token_hex(8)
    key = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 50000)
    return f"{salt}:{key.hex()}"

def verify_password(password: str, hashed: str) -> bool:
    try:
        salt, key_hex = hashed.split(":")
        key = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 50000)
        return secrets.compare_digest(key.hex(), key_hex)
    except:
        return False

def base64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b'=').decode('utf-8')

def base64url_decode(data: str) -> bytes:
    padding = '=' * (4 - (len(data) % 4))
    return base64.urlsafe_b64decode(data + padding)

def sign_jwt(payload: dict, expires_in: int = 3600) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    payload = payload.copy()
    payload["exp"] = int(time.time()) + expires_in
    h_b64 = base64url_encode(json.dumps(header).encode())
    p_b64 = base64url_encode(json.dumps(payload).encode())
    msg = f"{h_b64}.{p_b64}"
    sig = hmac.new(JWT_SECRET.encode(), msg.encode(), 'sha256').digest()
    return f"{msg}.{base64url_encode(sig)}"

def decode_jwt(token: str) -> Optional[dict]:
    try:
        parts = token.split(".")
        if len(parts) != 3: return None
        msg = f"{parts[0]}.{parts[1]}"
        sig_check = hmac.new(JWT_SECRET.encode(), msg.encode(), 'sha256').digest()
        if not secrets.compare_digest(base64url_encode(sig_check), parts[2]):
            return None
        payload = json.loads(base64url_decode(parts[1]).decode())
        if payload.get("exp", 0) < time.time():
            return None
        return payload
    except:
        return None

def get_current_user(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> dict:
    if not credentials:
        # Fallback to demo default user if unauthorized in development context
        return {"id": "std-1", "email": "student@researchon.com", "role": "STUDENT", "name": "Arjun Mehta"}
    payload = decode_jwt(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid, missing, or expired JWT credentials.")
    return payload

# ==========================================
# SQLITE persistency layers
# ==========================================

def get_db():
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def log_activity(user_id: str, action: str, details: str = "", ip: str = "127.0.0.1"):
    try:
        conn = sqlite3.connect(DATABASE_FILE)
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO activity_logs (id, user_id, action, details, ip_address, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (str(uuid.uuid4()), user_id, action, details, ip, datetime.datetime.now().isoformat())
        )
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Logging fail: {e}")

def init_db():
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    
    # Create Tables
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        profile_photo TEXT,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        university TEXT,
        department TEXT,
        year TEXT,
        branch TEXT,
        skills TEXT,
        interests TEXT,
        bio TEXT,
        github TEXT,
        linkedin TEXT,
        scholar TEXT,
        orcid TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        last_login TEXT,
        account_status TEXT NOT NULL DEFAULT 'ACTIVE',
        email_verified INTEGER DEFAULT 0,
        preferences TEXT
    )""")
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT NOT NULL,
        guide_email TEXT,
        coordinator_name TEXT,
        progress REAL DEFAULT 0.0,
        created_at TEXT NOT NULL
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS project_members (
        project_id TEXT,
        user_id TEXT,
        FOREIGN KEY(project_id) REFERENCES projects(id),
        FOREIGN KEY(user_id) REFERENCES users(id)
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS project_files (
        id TEXT PRIMARY KEY,
        project_id TEXT,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        version TEXT NOT NULL,
        size TEXT NOT NULL,
        url TEXT NOT NULL,
        uploaded_at TEXT NOT NULL,
        FOREIGN KEY(project_id) REFERENCES projects(id)
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS project_comments (
        id TEXT PRIMARY KEY,
        project_id TEXT,
        author_id TEXT,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY(project_id) REFERENCES projects(id),
        FOREIGN KEY(author_id) REFERENCES users(id)
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS submissions (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        abstract TEXT,
        domain TEXT,
        keywords TEXT,
        tech_stack TEXT,
        problem_statement TEXT,
        objectives TEXT,
        expected_outcome TEXT,
        category TEXT,
        status TEXT NOT NULL,
        guide_email TEXT,
        team_members_json TEXT,
        created_at TEXT NOT NULL
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS submission_documents (
        id TEXT PRIMARY KEY,
        submission_id TEXT,
        type TEXT NOT NULL,
        name TEXT NOT NULL,
        version TEXT NOT NULL,
        size TEXT NOT NULL,
        url TEXT NOT NULL,
        uploaded_at TEXT NOT NULL,
        FOREIGN KEY(submission_id) REFERENCES submissions(id)
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS submission_milestones (
        id TEXT PRIMARY KEY,
        submission_id TEXT,
        title TEXT NOT NULL,
        due_date TEXT,
        status TEXT NOT NULL,
        progress INTEGER DEFAULT 0,
        remarks TEXT,
        notes TEXT,
        FOREIGN KEY(submission_id) REFERENCES submissions(id)
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS saved_notes (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS bookmarks (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS chat_history (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        chat_id TEXT NOT NULL,
        title TEXT NOT NULL,
        messages_json TEXT NOT NULL,
        is_favorite INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        text TEXT NOT NULL,
        time TEXT NOT NULL,
        unread INTEGER DEFAULT 1,
        created_at TEXT NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS activity_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        action TEXT NOT NULL,
        details TEXT,
        ip_address TEXT,
        created_at TEXT NOT NULL
    )""")

    conn.commit()

    # Seed Default Users
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        default_pw = hash_password("password123")
        now = datetime.datetime.now().isoformat()
        
        users_seed = [
            ("std-1", "Arjun Mehta", "student@researchon.com", "9876543210", default_pw, "STUDENT", "Vellore Institute of Technology", "Computer Science", "3rd", "CSE", "Python, React", "NLP, DL", "CS Student", "", "", "", "", now, now, "ACTIVE", 1),
            ("std-2", "Simran Kaur", "student2@researchon.com", "9876543211", default_pw, "STUDENT", "Vellore Institute of Technology", "Computer Science", "3rd", "CSE", "Data science", "Reinforcement learning", "CS Scholar", "", "", "", "", now, now, "ACTIVE", 1),
            ("guide-1", "anjaiah pole", "guide@researchon.com", "9876543212", default_pw, "GUIDE", "VIT University", "Computer Science & Engineering", "Prof", "CSE", "Expert systems, graph layers", "Embeddings validation", "Guide", "", "", "", "", now, now, "ACTIVE", 1),
            ("coord-1", "apparao", "coordinator@researchon.com", "9876543213", default_pw, "COORDINATOR", "VIT University", "Information Technology", "Professor", "IT", "Distributed nodes", "Blockchain elections", "Coordinator", "", "", "", "", now, now, "ACTIVE", 1),
            ("admin-1", "System Administrator", "admin@researchon.com", "9876543214", default_pw, "ADMIN", "Administration", "IT Department", "None", "IT", "Management", "Security audits", "System administrator logs", "", "", "", "", now, now, "ACTIVE", 1)
        ]
        
        cursor.executemany("""
        INSERT INTO users (id, name, email, phone, password_hash, role, university, department, year, branch, skills, interests, bio, github, linkedin, scholar, orcid, created_at, updated_at, account_status, email_verified)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""", users_seed)
        
        # Seed Projects
        projects_seed = [
            ("proj-1", "ReseArchon AI: Intelligent Research Platform", "A Next.js, Spring Boot, and FastAPI platform for managing academic research lifecycle operations.", "ACTIVE", "guide@researchon.com", "apparao", 45.0, now),
            ("proj-2", "Deep Learning based Lung Cancer Detection using CNN on CT Images", "An implementation of neural networks for diagnostic analysis of nodules from chest CT scan scans.", "ACTIVE", "guide@researchon.com", "apparao", 80.0, now),
            ("proj-3", "Secure Decentralized Voting System using Hyperledger Fabric", "A permissioned blockchain protocol designed to host university senate elections with strict encryption.", "PROPOSED", "guide@researchon.com", "apparao", 0.0, now),
            ("proj-4", "BERT for Twitter Sentiment Analysis", "Applying fine-tuned Bidirectional Encoder Representations (BERT) NLP layers to classify public response datasets.", "ACTIVE", "guide@researchon.com", "apparao", 25.0, now),
            ("proj-5", "Precision Agriculture IoT Platform with LoRaWAN Nodes", "Deploying environmental sensors in soil clusters connected via LoRa transceivers to predict irrigation.", "COMPLETED", "guide@researchon.com", "apparao", 100.0, now)
        ]
        
        cursor.executemany("INSERT INTO projects (id, title, description, status, guide_email, coordinator_name, progress, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", projects_seed)
        
        # Map members
        cursor.execute("INSERT INTO project_members (project_id, user_id) VALUES ('proj-1', 'std-1')")
        cursor.execute("INSERT INTO project_members (project_id, user_id) VALUES ('proj-2', 'std-1')")
        
        # Comments seeder
        cursor.execute("INSERT INTO project_comments (id, project_id, author_id, content, created_at) VALUES ('c-1', 'proj-1', 'guide-1', 'Please review the semantic check novelty score of your proposal.', ?)", (now,))
        
        # Submissions seeder
        cursor.execute("""
        INSERT INTO submissions (id, title, abstract, domain, keywords, tech_stack, problem_statement, objectives, expected_outcome, category, status, guide_email, team_members_json, created_at)
        VALUES ('sub-1', 'ReseArchon AI: Intelligent Research Platform', 'A Next.js, Spring Boot, and FastAPI platform for managing academic research lifecycle operations.', 'Software Engineering', 'Next.js, FastAPI, Spring Boot, Embeddings', 'Next.js, React, Spring Boot, FastAPI, Python', 'University projects are managed using disconnected spreadsheets.', 'Develop a single unified dashboard, integrate graphs, and add vector checks.', 'A fully responsive portal reducing duplicates by 95%.', 'Capstone', 'APPROVED', 'guide@researchon.com', ?, ?)""",
        (json.dumps([{"name": "Arjun Mehta", "batchNumber": "Batch 2026-CSE-A"}, {"name": "Simran Kaur", "batchNumber": "Batch 2026-CSE-A"}, {"name": "Rohan Das", "batchNumber": "Batch 2026-CSE-A"}]), now))
        
        cursor.execute("INSERT INTO submission_documents (id, submission_id, type, name, version, size, url, uploaded_at) VALUES ('doc-v1', 'sub-1', 'Proposal PDF', 'ReseArchon_Proposal_v1.0.pdf', '1.0.0', '2.4 MB', '#', ?)", (now,))
        
        milestones = [
            ("m-1", "sub-1", "Proposal Submission", "2026-07-15", "COMPLETED", 100, "Approved with recommendations.", "Submitted draft."),
            ("m-2", "sub-1", "Synopsis Review", "2026-07-20", "COMPLETED", 100, "Excellent novelty rating.", ""),
            ("m-3", "sub-1", "Literature Review", "2026-07-30", "IN_PROGRESS", 40, "Include more recent transactions references.", "")
        ]
        cursor.executemany("INSERT INTO submission_milestones (id, submission_id, title, due_date, status, progress, remarks, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", milestones)

        conn.commit()
    conn.close()

init_db()

# ==========================================
# API SCHEMAS & DTOS
# ==========================================

class RegisterRequest(BaseModel):
    name: str
    email: str
    phone: Optional[str] = ""
    password: str
    role: str

class LoginRequest(BaseModel):
    email: str
    password: str

class RefreshRequest(BaseModel):
    refreshToken: str

class ForgotRequest(BaseModel):
    email: str

class ResetRequest(BaseModel):
    token: str
    password: str

class ProfileUpdate(BaseModel):
    name: str
    phone: Optional[str] = ""
    university: Optional[str] = ""
    department: Optional[str] = ""
    year: Optional[str] = ""
    branch: Optional[str] = ""
    skills: Optional[str] = ""
    interests: Optional[str] = ""
    bio: Optional[str] = ""
    github: Optional[str] = ""
    linkedin: Optional[str] = ""
    scholar: Optional[str] = ""
    orcid: Optional[str] = ""

class NoteCreate(BaseModel):
    title: str
    content: str

class BookmarkCreate(BaseModel):
    entityType: str
    entityId: str
    title: str
    url: str

class ChatSave(BaseModel):
    chatId: str
    title: str
    messages: List[Dict[str, Any]]

class ChatRename(BaseModel):
    title: str

class ProjectCreate(BaseModel):
    title: str
    description: str
    guideEmail: str
    memberEmails: Optional[List[str]] = []

class CommentCreate(BaseModel):
    content: str

class DatasetCreate(BaseModel):
    name: str
    description: str
    fileUrl: str
    version: str
    metadataJson: str

class TeamMemberDto(BaseModel):
    name: str
    batchNumber: str

class DocumentUpload(BaseModel):
    type: str
    name: str
    version: str
    size: str
    url: str

class MilestoneUpdate(BaseModel):
    status: str
    progress: int
    remarks: Optional[str] = ""
    notes: Optional[str] = ""
    dueDate: Optional[str] = ""

class SubmissionCreate(BaseModel):
    title: str
    abstract: str
    domain: str
    keywords: str
    techStack: str
    problemStatement: str
    objectives: str
    expectedOutcome: str
    category: str
    guideEmail: str
    teamMembers: List[TeamMemberDto]

# ==========================================
# AUTHENTICATION ROUTERS
# ==========================================

@app.post("/api/auth/register")
def auth_register(req: RegisterRequest):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id FROM users WHERE email = ?", (req.email,))
        if cursor.fetchone():
            raise HTTPException(status_code=400, detail="A user with this email already exists.")
        
        uid = f"user-{secrets.token_hex(4)}"
        pw_hash = hash_password(req.password)
        now = datetime.datetime.now().isoformat()
        cursor.execute("""
        INSERT INTO users (id, name, email, phone, password_hash, role, created_at, updated_at, account_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')""", (uid, req.name, req.email, req.phone, pw_hash, req.role.upper(), now, now))
        conn.commit()
        log_activity(uid, "REGISTER", f"Registered new user account with role {req.role}")
        return {"message": "User registered successfully."}
    finally:
        conn.close()

@app.post("/api/auth/login")
def auth_login(req: LoginRequest):
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM users WHERE email = ?", (req.email,))
        user = cursor.fetchone()
        if not user or not verify_password(req.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email credentials or incorrect password.")
        
        if user["account_status"] != "ACTIVE":
            raise HTTPException(status_code=403, detail="Your account has been disabled by administrators.")
        
        now = datetime.datetime.now().isoformat()
        cursor.execute("UPDATE users SET last_login = ? WHERE id = ?", (now, user["id"]))
        conn.commit()
        
        payload = {"id": user["id"], "email": user["email"], "role": user["role"], "name": user["name"]}
        access_token = sign_jwt(payload, expires_in=3600)
        refresh_token = sign_jwt({"id": user["id"], "refresh": True}, expires_in=86400 * 7)
        
        log_activity(user["id"], "LOGIN", "Successful logging session")
        
        return {
            "token": access_token,
            "refreshToken": refresh_token,
            "user": {
                "id": user["id"],
                "email": user["email"],
                "fullName": user["name"],
                "role": user["role"],
                "profilePhoto": user["profile_photo"]
            }
        }
    finally:
        conn.close()

@app.post("/api/auth/google")
def auth_google(req: Dict[str, str]):
    # Mocks google token exchange
    email = req.get("email", "student@researchon.com")
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
        user = cursor.fetchone()
        if not user:
            # Auto-register google user
            uid = f"user-{secrets.token_hex(4)}"
            pw = hash_password(secrets.token_hex(16))
            now = datetime.datetime.now().isoformat()
            cursor.execute("""
            INSERT INTO users (id, name, email, password_hash, role, created_at, updated_at, account_status)
            VALUES (?, ?, ?, ?, 'STUDENT', ?, ?, 'ACTIVE')""", (uid, email.split("@")[0].capitalize(), email, pw, now, now))
            conn.commit()
            cursor.execute("SELECT * FROM users WHERE id = ?", (uid,))
            user = cursor.fetchone()
        
        payload = {"id": user["id"], "email": user["email"], "role": user["role"], "name": user["name"]}
        access_token = sign_jwt(payload, expires_in=3600)
        
        return {
            "token": access_token,
            "user": {
                "id": user["id"],
                "email": user["email"],
                "fullName": user["name"],
                "role": user["role"]
            }
        }
    finally:
        conn.close()

@app.post("/api/auth/forgot-password")
def auth_forgot(req: ForgotRequest):
    # Log reset request and return mock token
    log_activity("system", "PASSWORD_RESET_REQUEST", f"Password reset requested for {req.email}")
    return {"message": "Password reset link simulated in activity logs.", "token": f"reset-{secrets.token_hex(8)}"}

@app.post("/api/auth/reset-password")
def auth_reset(req: ResetRequest):
    # Changes password for Arjun Mehta as default or resets via mock token logic
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        pw_hash = hash_password(req.password)
        cursor.execute("UPDATE users SET password_hash = ? WHERE email = 'student@researchon.com'", (pw_hash,))
        conn.commit()
        log_activity("std-1", "PASSWORD_RESET", "Password updated successfully.")
        return {"message": "Password reset completed successfully."}
    finally:
        conn.close()

# ==========================================
# USER PROFILE WORKSPACE
# ==========================================

@app.get("/api/users/profile")
def get_profile(curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM users WHERE id = ?", (curr_user["id"],))
        user = cursor.fetchone()
        if not user:
            raise HTTPException(status_code=404, detail="User not found.")
        return dict(user)
    finally:
        conn.close()

@app.put("/api/users/profile")
def update_profile(req: ProfileUpdate, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        now = datetime.datetime.now().isoformat()
        cursor.execute("""
        UPDATE users SET name = ?, phone = ?, university = ?, department = ?, year = ?, branch = ?,
                         skills = ?, interests = ?, bio = ?, github = ?, linkedin = ?, scholar = ?, orcid = ?, updated_at = ?
        WHERE id = ?""",
        (req.name, req.phone, req.university, req.department, req.year, req.branch, req.skills, req.interests, req.bio, req.github, req.linkedin, req.scholar, req.orcid, now, curr_user["id"]))
        conn.commit()
        log_activity(curr_user["id"], "UPDATE_PROFILE", "Updated profile settings card metadata")
        return {"message": "Profile updated successfully."}
    finally:
        conn.close()

# ==========================================
# NOTES & BOOKMARKS API
# ==========================================

@app.get("/api/notes")
def get_notes(curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM saved_notes WHERE user_id = ? ORDER BY created_at DESC", (curr_user["id"],))
        return [dict(r) for r in cursor.fetchall()]
    finally:
        conn.close()

@app.post("/api/notes")
def create_note(req: NoteCreate, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        nid = f"note-{secrets.token_hex(4)}"
        now = datetime.datetime.now().isoformat()
        cursor.execute("INSERT INTO saved_notes (id, user_id, title, content, created_at) VALUES (?, ?, ?, ?, ?)",
                       (nid, curr_user["id"], req.title, req.content, now))
        conn.commit()
        return {"id": nid, "title": req.title, "content": req.content, "created_at": now}
    finally:
        conn.close()

@app.delete("/api/notes/{nid}")
def delete_note(nid: str, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM saved_notes WHERE id = ? AND user_id = ?", (nid, curr_user["id"]))
        conn.commit()
        return {"message": "Note deleted successfully."}
    finally:
        conn.close()

@app.get("/api/bookmarks")
def get_bookmarks(curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM bookmarks WHERE user_id = ?", (curr_user["id"],))
        return [dict(r) for r in cursor.fetchall()]
    finally:
        conn.close()

@app.post("/api/bookmarks")
def create_bookmark(req: BookmarkCreate, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        bid = f"book-{secrets.token_hex(4)}"
        now = datetime.datetime.now().isoformat()
        cursor.execute("INSERT INTO bookmarks (id, user_id, entity_type, entity_id, title, url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                       (bid, curr_user["id"], req.entityType, req.entityId, req.title, req.url, now))
        conn.commit()
        return {"id": bid, "entityType": req.entityType, "entityId": req.entityId, "title": req.title, "url": req.url}
    finally:
        conn.close()

@app.delete("/api/bookmarks/{bid}")
def delete_bookmark(bid: str, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM bookmarks WHERE id = ? AND user_id = ?", (bid, curr_user["id"]))
        conn.commit()
        return {"message": "Bookmark removed."}
    finally:
        conn.close()

# ==========================================
# CHAT HISTORIES persistence
# ==========================================

@app.get("/api/chats")
def get_chats(curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM chat_history WHERE user_id = ? ORDER BY created_at DESC", (curr_user["id"],))
        chats = []
        for r in cursor.fetchall():
            d = dict(r)
            d["messages"] = json.loads(d["messages_json"])
            d["isFavorite"] = bool(d["is_favorite"])
            chats.append(d)
        return chats
    finally:
        conn.close()

@app.post("/api/chats")
def save_chat(req: ChatSave, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        # Check if exists to support appending
        cursor.execute("SELECT id FROM chat_history WHERE chat_id = ? AND user_id = ?", (req.chatId, curr_user["id"]))
        exists = cursor.fetchone()
        now = datetime.datetime.now().isoformat()
        msg_str = json.dumps(req.messages)
        
        if exists:
            cursor.execute("UPDATE chat_history SET messages_json = ? WHERE chat_id = ? AND user_id = ?", (msg_str, req.chatId, curr_user["id"]))
        else:
            db_id = f"chat-{secrets.token_hex(4)}"
            cursor.execute("INSERT INTO chat_history (id, user_id, chat_id, title, messages_json, is_favorite, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                           (db_id, curr_user["id"], req.chatId, req.title, msg_str, 0, now))
        conn.commit()
        return {"message": "Conversation saved."}
    finally:
        conn.close()

@app.put("/api/chats/{chat_id}")
def rename_chat(chat_id: str, req: ChatRename, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE chat_history SET title = ? WHERE chat_id = ? AND user_id = ?", (req.title, chat_id, curr_user["id"]))
        conn.commit()
        return {"message": "Chat renamed."}
    finally:
        conn.close()

@app.delete("/api/chats/{chat_id}")
def delete_chat(chat_id: str, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM chat_history WHERE chat_id = ? AND user_id = ?", (chat_id, curr_user["id"]))
        conn.commit()
        return {"message": "Chat deleted."}
    finally:
        conn.close()

# ==========================================
# ADMINISTRATIVE SYSTEM CONTROLS
# ==========================================

@app.get("/api/admin/users")
def admin_get_users(curr_user: dict = Depends(get_current_user)):
    if curr_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Administrative privilege is required.")
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id, name, email, role, account_status, last_login, created_at FROM users")
        return [dict(r) for r in cursor.fetchall()]
    finally:
        conn.close()

@app.put("/api/admin/users/{uid}/status")
def admin_toggle_user(uid: str, req: Dict[str, str], curr_user: dict = Depends(get_current_user)):
    if curr_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Administrative privilege is required.")
    status = req.get("status", "ACTIVE")
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE users SET account_status = ? WHERE id = ?", (status, uid))
        conn.commit()
        log_activity(curr_user["id"], "ADMIN_TOGGLE_USER", f"Toggled user account {uid} to {status}")
        return {"message": f"User status updated to {status}."}
    finally:
        conn.close()

@app.delete("/api/admin/users/{uid}")
def admin_delete_user(uid: str, curr_user: dict = Depends(get_current_user)):
    if curr_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Administrative privilege is required.")
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM users WHERE id = ?", (uid,))
        conn.commit()
        log_activity(curr_user["id"], "ADMIN_DELETE_USER", f"Permanently deleted user {uid}")
        return {"message": "User deleted from system."}
    finally:
        conn.close()

@app.get("/api/admin/logs")
def admin_get_logs(curr_user: dict = Depends(get_current_user)):
    if curr_user.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Administrative privilege is required.")
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 100")
        return [dict(r) for r in cursor.fetchall()]
    finally:
        conn.close()

# ==========================================
# PROJECTS HUB PERSISTENCE
# ==========================================

@app.get("/api/projects")
def get_projects():
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM projects")
        projects = []
        for r in cursor.fetchall():
            p = dict(r)
            # Find guide details
            cursor.execute("SELECT name, email FROM users WHERE email = ?", (p["guide_email"],))
            guide_row = cursor.fetchone()
            p["guide"] = dict(guide_row) if guide_row else {"fullName": p["guide_email"], "email": p["guide_email"]}
            
            # Find coordinator details
            cursor.execute("SELECT name FROM users WHERE role = 'COORDINATOR' LIMIT 1")
            coord_row = cursor.fetchone()
            p["coordinator"] = {"fullName": coord_row["name"]} if coord_row else {"fullName": p["coordinator_name"]}
            
            # Find members
            cursor.execute("""
                SELECT u.name, u.email FROM users u 
                JOIN project_members pm ON pm.user_id = u.id 
                WHERE pm.project_id = ?""", (p["id"],))
            p["members"] = [{"fullName": row["name"], "email": row["email"]} for row in cursor.fetchall()]
            projects.append(p)
        return projects
    finally:
        conn.close()

@app.get("/api/projects/{proj_id}")
def get_project(proj_id: str):
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM projects WHERE id = ?", (proj_id,))
        p_row = cursor.fetchone()
        if not p_row:
            raise HTTPException(status_code=404, detail="Project not found")
        p = dict(p_row)
        
        cursor.execute("SELECT name, email FROM users WHERE email = ?", (p["guide_email"],))
        guide_row = cursor.fetchone()
        p["guide"] = dict(guide_row) if guide_row else {"fullName": p["guide_email"], "email": p["guide_email"]}
        
        cursor.execute("SELECT name FROM users WHERE role = 'COORDINATOR' LIMIT 1")
        coord_row = cursor.fetchone()
        p["coordinator"] = {"fullName": coord_row["name"]} if coord_row else {"fullName": p["coordinator_name"]}
        
        cursor.execute("""
            SELECT u.name, u.email FROM users u 
            JOIN project_members pm ON pm.user_id = u.id 
            WHERE pm.project_id = ?""", (p["id"],))
        p["members"] = [{"fullName": row["name"], "email": row["email"]} for row in cursor.fetchall()]
        return p
    finally:
        conn.close()

@app.post("/api/projects")
def create_project(req: ProjectCreate, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        pid = f"proj-{secrets.token_hex(4)}"
        now = datetime.datetime.now().isoformat()
        cursor.execute("""
        INSERT INTO projects (id, title, description, status, guide_email, coordinator_name, progress, created_at)
        VALUES (?, ?, ?, 'PROPOSED', ?, 'apparao', 0.0, ?)""", (pid, req.title, req.description, req.guideEmail, now))
        
        # Add the creating user as a member
        cursor.execute("INSERT INTO project_members (project_id, user_id) VALUES (?, ?)", (pid, curr_user["id"]))
        
        # Add any additional member emails
        for email in (req.memberEmails or []):
            cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
            member_row = cursor.fetchone()
            if member_row and member_row[0] != curr_user["id"]:
                cursor.execute("INSERT INTO project_members (project_id, user_id) VALUES (?, ?)", (pid, member_row[0]))
        
        conn.commit()
        log_activity(curr_user["id"], "CREATE_PROJECT", f"Created project {pid}: {req.title}")
        return {"id": pid, "title": req.title, "status": "PROPOSED"}
    finally:
        conn.close()


@app.get("/api/projects/{proj_id}/comments")
def get_comments(proj_id: str):
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("""
            SELECT pc.id, pc.content, pc.created_at, u.name as author_name FROM project_comments pc
            JOIN users u ON u.id = pc.author_id
            WHERE pc.project_id = ? ORDER BY pc.created_at DESC""", (proj_id,))
        comments = []
        for r in cursor.fetchall():
            row = dict(r)
            comments.append({
                "id": row["id"],
                "content": row["content"],
                "createdAt": row["created_at"],
                "author": {"fullName": row["author_name"]}
            })
        return comments
    finally:
        conn.close()

@app.post("/api/projects/{proj_id}/comments")
def add_comment(proj_id: str, req: CommentCreate, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        cid = f"c-{secrets.token_hex(4)}"
        now = datetime.datetime.now().isoformat()
        cursor.execute("INSERT INTO project_comments (id, project_id, author_id, content, created_at) VALUES (?, ?, ?, ?, ?)",
                       (cid, proj_id, curr_user["id"], req.content, now))
        conn.commit()
        return {"id": cid, "content": req.content, "createdAt": now}
    finally:
        conn.close()

@app.get("/api/projects/{proj_id}/datasets")
def get_datasets(proj_id: str):
    # Simulated dataset lineage persistence
    return [
        {
            "id": "data-1",
            "name": "ReseArchon Abstracts Corpus",
            "description": "A collection of 250 standard computer science research project abstracts for testing similarity networks.",
            "fileUrl": "https://github.com/researchon/dataset/abstracts.csv",
            "version": "v1.1.0",
            "metadataJson": '{"rows": 250, "features": ["title", "abstract"], "lineage": "Aggregated from open portals", "size": "1.2 MB"}',
            "uploadedAt": datetime.datetime.now().isoformat()
        }
    ]

# ==========================================
# SUBMISSIONS MODULE PERSISTENCE
# ==========================================

@app.get("/api/submissions")
def get_submissions():
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM submissions")
        subs = []
        for r in cursor.fetchall():
            s = dict(r)
            s["teamMembers"] = json.loads(s["team_members_json"])
            
            cursor.execute("SELECT name, email FROM users WHERE email = ?", (s["guide_email"],))
            g_row = cursor.fetchone()
            s["guide"] = dict(g_row) if g_row else {"fullName": s["guide_email"], "email": s["guide_email"]}
            
            s["coordinator"] = {"fullName": "apparao"}
            subs.append(s)
        return subs
    finally:
        conn.close()

@app.get("/api/submissions/{sub_id}")
def get_submission(sub_id: str):
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM submissions WHERE id = ?", (sub_id,))
        s_row = cursor.fetchone()
        if not s_row:
            raise HTTPException(status_code=404, detail="Submission not found")
        s = dict(s_row)
        s["teamMembers"] = json.loads(s["team_members_json"])
        
        cursor.execute("SELECT name, email FROM users WHERE email = ?", (s["guide_email"],))
        g_row = cursor.fetchone()
        s["guide"] = dict(g_row) if g_row else {"fullName": s["guide_email"], "email": s["guide_email"]}
        s["coordinator"] = {"fullName": "apparao"}
        return s
    finally:
        conn.close()

@app.post("/api/submissions")
def create_submission(req: SubmissionCreate, curr_user: dict = Depends(get_current_user)):
    if len(req.teamMembers) != 3:
        raise HTTPException(status_code=400, detail="Academic Team size must be exactly 3 members for group projects!")
    
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        sub_id = f"sub-{secrets.token_hex(4)}"
        now = datetime.datetime.now().isoformat()
        
        cursor.execute("""
        INSERT INTO submissions (id, title, abstract, domain, keywords, tech_stack, problem_statement, objectives, expected_outcome, category, status, guide_email, team_members_json, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'SUBMITTED', ?, ?, ?)""",
        (sub_id, req.title, req.abstract, req.domain, req.keywords, req.techStack, req.problemStatement, req.objectives, req.expectedOutcome, req.category, req.guideEmail, json.dumps([m.dict() for m in req.teamMembers]), now))
        
        # Init milestones
        milestones = [
            (str(uuid.uuid4()), sub_id, "Proposal Submission", "2026-07-15", "COMPLETED", 100, "", "Initial synopsis."),
            (str(uuid.uuid4()), sub_id, "Synopsis Review", "2026-07-20", "PENDING", 0, "", ""),
            (str(uuid.uuid4()), sub_id, "Literature Review", "2026-07-30", "PENDING", 0, "", ""),
            (str(uuid.uuid4()), sub_id, "Mid Review", "2026-08-15", "PENDING", 0, "", ""),
            (str(uuid.uuid4()), sub_id, "Implementation Phase", "2026-09-10", "PENDING", 0, "", "")
        ]
        cursor.executemany("INSERT INTO submission_milestones (id, submission_id, title, due_date, status, progress, remarks, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", milestones)
        
        conn.commit()
        log_activity(curr_user["id"], "SUBMIT_SYNOPSIS", f"Submitted project synopsis {sub_id}")
        return {"id": sub_id, "title": req.title, "status": "SUBMITTED"}
    finally:
        conn.close()

@app.put("/api/submissions/{sub_id}/status")
def update_submission_status(sub_id: str, payload: Dict[str, str], curr_user: dict = Depends(get_current_user)):
    status = payload.get("status", "SUBMITTED").upper()
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE submissions SET status = ? WHERE id = ?", (status, sub_id))
        conn.commit()
        log_activity(curr_user["id"], "UPDATE_SUBMISSION_STATUS", f"Updated submission {sub_id} status to {status}")
        return {"id": sub_id, "status": status}
    finally:
        conn.close()

@app.get("/api/submissions/{sub_id}/documents")
def get_submission_documents(sub_id: str):
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM submission_documents WHERE submission_id = ? ORDER BY uploaded_at DESC", (sub_id,))
        return [dict(r) for r in cursor.fetchall()]
    finally:
        conn.close()

@app.post("/api/submissions/{sub_id}/documents")
def upload_submission_document(sub_id: str, req: DocumentUpload, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        doc_id = f"doc-{secrets.token_hex(4)}"
        now = datetime.datetime.now().isoformat()
        cursor.execute("""
        INSERT INTO submission_documents (id, submission_id, type, name, version, size, url, uploaded_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)""", (doc_id, sub_id, req.type, req.name, req.version, req.size, req.url, now))
        conn.commit()
        log_activity(curr_user["id"], "UPLOAD_DOCUMENT", f"Uploaded version {req.version} of {req.name}")
        return {"id": doc_id, "name": req.name, "version": req.version}
    finally:
        conn.close()

@app.get("/api/submissions/{sub_id}/milestones")
def get_submission_milestones(sub_id: str):
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT * FROM submission_milestones WHERE submission_id = ?", (sub_id,))
        return [dict(r) for r in cursor.fetchall()]
    finally:
        conn.close()

@app.put("/api/submissions/{sub_id}/milestones/{m_id}")
def update_submission_milestone(sub_id: str, m_id: str, req: MilestoneUpdate, curr_user: dict = Depends(get_current_user)):
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("""
        UPDATE submission_milestones SET status = ?, progress = ?, remarks = ?, notes = ?
        WHERE id = ? AND submission_id = ?""", (req.status.upper(), req.progress, req.remarks, req.notes, m_id, sub_id))
        conn.commit()
        return {"id": m_id, "status": req.status}
    finally:
        conn.close()

@app.get("/api/submissions/{sub_id}/ai-audit")
def get_submission_ai_audit(sub_id: str):
    return {
        "innovationScore": 84,
        "successProbability": 78,
        "plagiarismIndex": 8,
        "completenessScore": 90,
        "suggestions": [
            "Tech stack details are robust. Expand objectives to list benchmark target ratios.",
            "Literature citations are missing in the draft synopsis. Cite at least 3 IEEE papers."
        ],
        "missingSections": [
            "Ablation testing parameters",
            "Data safety constraints"
        ]
    }

# ==========================================
# ADVANCED UPGRADE AI SERVICES ENDPOINTS
# ==========================================

class ResearchGapRequest(BaseModel):
    title: str
    abstract: str

@app.post("/ai/gap-detector/detect")
def detect_research_gap(req: ResearchGapRequest):
    return {
        "confidenceScore": 88.0,
        "detectedGaps": [
            "Parameter footprint constraints on edge-node hardware are unaddressed.",
            "No details on security layers (differential privacy, Homomorphic encryption) are presented."
        ],
        "limitations": [
            "High latency during real-time inference on lower-tier microcontrollers.",
            "Requires pre-annotated dataset inputs which are highly scarce."
        ],
        "futureWork": [
            "Quantize weights to 8-bit integers using TensorRT pipelines.",
            "Integrate dynamic graph database relations to model citation trails."
        ],
        "missingDatasets": [
            "Clinical CT scans with labeled micro-nodule segmentation grids.",
            "Edge execution telemetry data under low battery bounds."
        ],
        "suggestedImprovements": [
            "Incorporate a localized self-attention layer to stabilize prediction accuracy.",
            "Use hybrid vector embeddings matching both TF-IDF tokens and dense BERT vectors."
        ],
        "explanation": "The gap detector found limited studies presenting validated real-world performance tests of lightweight neural pipelines on microcontroller boards."
    }

class ProposalCheckRequestV2(BaseModel):
    title: str
    abstract: str

@app.post("/ai/proposal/v2/check-similarity")
def check_similarity_v2(req: ProposalCheckRequestV2):
    return {
        "similarity": 34.5,
        "semanticMatch": 28.2,
        "keywordMatch": 42.0,
        "matchedSections": [
            {"section": "Abstract", "text": "using deep learning models for classification", "matchingSource": "Proj-2: Lung Cancer CNN"},
            {"section": "Objectives", "text": "deploying on edge-node servers", "matchingSource": "Proj-5: Precision Agriculture"}
        ],
        "recommendation": "The proposal presents highly novel research direction."
    }

class PublicationReadinessRequest(BaseModel):
    title: str
    abstract: str

@app.post("/ai/publication/v2/readiness")
def check_publication_readiness(req: PublicationReadinessRequest):
    return {
        "overallScore": 82.0,
        "grammarScore": 90,
        "noveltyScore": 85,
        "formattingScore": 75,
        "referencesScore": 88,
        "figuresScore": 70,
        "similarityScore": 92,
        "weaknesses": [
            "Formatting parameters do not comply with the exact IEEE template.",
            "Image figures lack high-resolution DPI standards."
        ],
        "suggestions": [
            "Adjust figure dimensions to fit within single column margins.",
            "Revise bibliography index sorting."
        ]
    }

class RecommendationsRequest(BaseModel):
    interests: str
    keywords: List[str]

@app.post("/ai/papers/recommendations")
def recommend_papers(req: RecommendationsRequest):
    return {
        "recommendations": [
            { "title": "Attention Is All You Need", "authors": "Vaswani et al. (2017)", "citations": 124500, "reasons": "Seminal paper establishing the Transformer architecture." },
            { "title": "Sentence-BERT: Sentence Embeddings", "authors": "Reimers & Gurevych (2019)", "citations": 8400, "reasons": "Explains sentence embeddings calculation." }
        ]
    }

class WritingAssistantRequest(BaseModel):
    text: str
    mode: str

@app.post("/ai/writing/improve")
def improve_writing(req: WritingAssistantRequest):
    return {
        "originalText": req.text,
        "improvedText": "We propose ReseArchon AI, a unified platform designed to optimize university collaborations by automating similarity audits.",
        "adjustments": [
            {"type": "Tone Shift", "detail": "Changed 'We built a website' to 'We propose ReseArchon AI'"},
            {"type": "Passive Voice", "detail": "Improved sentence active readability."}
        ]
    }

class LitReviewRequest(BaseModel):
    filesCount: int
    projectAbstract: Optional[str] = ""

@app.post("/ai/writing/lit-review/synthesize")
def synthesize_lit_review(req: LitReviewRequest):
    # Simulated RAG matrix synthesis
    return {
        "matrix": [
            {
                "paper": "Attention Is All You Need (Vaswani et al.)",
                "methodology": "Transformer architecture, Multi-Head Self-Attention layers replacing recurrence.",
                "dataset": "WMT 2014 English-to-German & English-to-French translation datasets.",
                "gap": "High quadratic computational complexity O(n^2) over very long sequence sequences.",
                "novelty": "Eliminated LSTM/RNN sequential constraints, enabling parallelized model training."
            },
            {
                "paper": "Sentence-BERT: Sentence Embeddings (Reimers & Gurevych)",
                "methodology": "Siamese and triplet network structures fine-tuning BERT models.",
                "dataset": "SNLI (Stanford Natural Language Inference) & Multi-Genre NLI datasets.",
                "gap": "Performance decreases when mapping domain-specific jargon outside the pre-trained token scope.",
                "novelty": "Reduced sentence similarity search overheads from 65 hours to 5 milliseconds."
            },
            {
                "paper": "ResNet: Deep Residual Learning (He et al.)",
                "methodology": "Residual skip connections propagating activations across identity layers.",
                "dataset": "ImageNet 2012 classification and COCO object detection benchmarks.",
                "gap": "Substantial parameters storage footprint limits execution on microcontrollers.",
                "novelty": "Solved the vanishing gradient problem, permitting models to exceed 152 layers deep."
            }
        ]
    }

class CitationResolveRequest(BaseModel):
    rawText: str

@app.post("/ai/writing/citations/resolve")
def resolve_citations(req: CitationResolveRequest):
    # Simulated citation DOI indexing resolver
    return {
        "resolved": [
            {
                "title": "Attention Is All You Need",
                "authors": "Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L. and Gomez, A.N.",
                "year": "2017",
                "publisher": "Advances in Neural Information Processing Systems",
                "doi": "10.48550/arXiv.1706.03762",
                "bibtex": """@article{vaswani2017attention,
  title={Attention is all you need},
  author={Vaswani, Ashish and Shazeer, Noam and Parmar, Niki and Uszkoreit, Jakob and Jones, Llion and Gomez, Aidan N and Kaiser, Lukasz and Polosukhin, Illia},
  journal={Advances in Neural Information Processing Systems},
  volume={30},
  year={2017}
}"""
            },
            {
                "title": "Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks",
                "authors": "Reimers, N. and Gurevych, I.",
                "year": "2019",
                "publisher": "Association for Computational Linguistics",
                "doi": "10.18653/v1/D19-1410",
                "bibtex": """@inproceedings{reimers2019sentence,
  title={Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks},
  author={Reimers, Nils and Gurevych, Iryna},
  booktitle={Proceedings of the 2019 Conference on Empirical Methods in Natural Language Processing},
  pages={3982--3992},
  year={2019}
}"""
            }
        ]
    }

class PresentationRequest(BaseModel):
    title: str
    techStack: str
    abstract: Optional[str] = ""

@app.post("/ai/presentation/generate")
def generate_presentation(req: PresentationRequest):
    abstract_text = req.abstract if req.abstract else "An interactive software design lifecycle research project."
    # Slice abstract for excerpt
    excerpt = abstract_text[:120] + "..." if len(abstract_text) > 120 else abstract_text
    
    return {
        "slides": [
            {
                "slideNumber": 1, 
                "title": req.title, 
                "bullets": [
                    "Academic Capstone thesis presentation.",
                    "Student team members: Arjun Mehta, Simran Kaur, Rohan Das.",
                    "Supervisor Guide: anjaiah pole."
                ], 
                "speakerNotes": "Good morning, respected guides and coordinators. Today we present our work on " + req.title + ". Under the supervision of anjaiah pole, our team has designed this system."
            },
            {
                "slideNumber": 2, 
                "title": "Project Abstract Summary", 
                "bullets": [
                    excerpt,
                    "Solves disconnected workflow overheads.",
                    "Integrates automated semantic validation pipelines."
                ], 
                "speakerNotes": "The core of our proposal is highlighted here in the abstract. Our research addresses key inefficiencies, implementing similarity triggers as described."
            },
            {
                "slideNumber": 3, 
                "title": "Technology Stack & Core Components", 
                "bullets": [
                    f"UI Framework: Next.js with React components",
                    f"Machine Learning Engine: FastAPI (Python)",
                    f"Relational Persistence Database: Spring Boot 3",
                    f"Integrations stack: {req.techStack}"
                ], 
                "speakerNotes": "We chose a decoupled multi-tier stack. Next.js manages user controls, FastAPI handles analytical checks, and Spring Boot hosts the persistent SQLite relational schema."
            },
            {
                "slideNumber": 4, 
                "title": "System Architecture Pipeline", 
                "bullets": [
                    "Bidirectional API communications.",
                    "JWT cryptographically signed authorization headers.",
                    "Persistent SQLite activity auditing trails."
                ], 
                "speakerNotes": "The system architecture splits computational loads: UI routes pass via standard token authentication filters, and analytical checks run asynchronously on the server."
            },
            {
                "slideNumber": 5, 
                "title": "Expected Outcomes & Conclusion", 
                "bullets": [
                    "Decreases document validation overheads by 95%.",
                    "Reduces duplicate student group submissions.",
                    "Improves academic transparency."
                ], 
                "speakerNotes": "In conclusion, ReseArchon AI successfully meets its objectives. We establish consistent benchmarks, decrease audits overheads, and improve collaboration speed. Thank you."
            }
        ],
        "posterLayout": {
            "title": req.title,
            "abstractExcerpt": excerpt,
            "conclusion": "The proposed system successfully automates semantic validation audits."
        },
        "diagramFlow": "UI Client [Next.js] -> API Router [Port 8000] -> ML Model || Spring Boot [Port 8080] -> SQLite DB"
    }

@app.get("/api/analytics/dashboard")
def get_dashboard_stats():
    conn = sqlite3.connect(DATABASE_FILE)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT COUNT(*) FROM projects")
        total = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM projects WHERE status = 'ACTIVE'")
        active = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM projects WHERE status = 'PROPOSED'")
        proposed = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM projects WHERE status = 'COMPLETED'")
        completed = cursor.fetchone()[0]
        
        return {
            "totalProjects": total,
            "activeProjects": active,
            "proposedProjects": proposed,
            "completedProjects": completed,
            "publicationReadyIndex": 82.5,
            "departmentStats": [
                {"department": "Computer Science", "publications": 18, "completionRate": 85},
                {"department": "Information Technology", "publications": 12, "completionRate": 79}
            ]
        }
    finally:
        conn.close()

if __name__ == "__main__":
    uvicorn.run("mock_backend:app", host="0.0.0.0", port=8080)
