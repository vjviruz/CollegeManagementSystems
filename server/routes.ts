import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { signInSchema, signUpSchema, insertAssignmentSchema, type User } from "@shared/schema";

const JWT_SECRET = process.env.SESSION_SECRET || "your-secret-key";

interface AuthenticatedRequest extends Request {
  user?: User;
}

// JWT middleware
const authenticateToken = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Role-based middleware
const requireRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store active WebSocket connections
  const connections = new Map<string, WebSocket>();
  
  wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '', `http://${req.headers.host}`);
    const token = url.searchParams.get('token');
    
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
        connections.set(decoded.userId, ws);
        
        ws.on('close', () => {
          connections.delete(decoded.userId);
        });
        
        ws.send(JSON.stringify({ type: 'connected', message: 'WebSocket connected' }));
      } catch (error) {
        ws.close(1008, 'Invalid token');
      }
    } else {
      ws.close(1008, 'Token required');
    }
  });

  // Broadcast function for real-time updates
  const broadcast = (data: any, userIds?: string[]) => {
    const message = JSON.stringify(data);
    if (userIds) {
      userIds.forEach(userId => {
        const ws = connections.get(userId);
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(message);
        }
      });
    } else {
      connections.forEach(ws => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(message);
        }
      });
    }
  };

  // Authentication routes
  app.post("/api/auth/signin", async (req: Request, res: Response) => {
    try {
      const { email, password, role } = signInSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user || user.role !== role) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
      
      // Get role-specific data
      let profileData = null;
      if (user.role === 'student') {
        profileData = await storage.getStudentByUserId(user.id);
      } else if (user.role === 'faculty') {
        profileData = await storage.getFacultyByUserId(user.id);
      }

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          department: user.department
        },
        profile: profileData
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const { email, password, firstName, lastName, role, department } = signUpSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role,
        department: department || null
      });

      // Create role-specific profile
      if (role === 'student') {
        await storage.createStudent({
          userId: user.id,
          enrollmentNumber: `${(department || 'GEN').toUpperCase()}-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
          department: department || 'General',
          activeAssignments: []
        });
      } else if (role === 'faculty') {
        await storage.createFaculty({
          userId: user.id,
          department: department || 'General',
          assignedCourses: []
        });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });

      res.status(201).json({
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          department: user.department
        }
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request data" });
    }
  });

  // Token verification route
  app.get("/api/auth/verify", authenticateToken, async (req, res) => {
    try {
      const user = req.user!;
      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        department: user.department
      });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Dashboard routes
  app.get("/api/dashboard/student", authenticateToken, requireRole(['student']), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const student = await storage.getStudentByUserId(req.user!.id);
      if (!student) {
        return res.status(404).json({ message: "Student profile not found" });
      }

      const stats = await storage.getStudentStats(student.id);
      const assignments = await storage.getAssignmentsByStudent(student.id);
      
      res.json({
        stats,
        assignments: assignments.slice(0, 10), // Recent assignments
        student
      });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/dashboard/faculty", authenticateToken, requireRole(['faculty']), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const faculty = await storage.getFacultyByUserId(req.user!.id);
      if (!faculty) {
        return res.status(404).json({ message: "Faculty profile not found" });
      }

      const stats = await storage.getFacultyStats(faculty.id);
      const courses = await storage.getCoursesByFaculty(faculty.id);
      const assignments = await storage.getAssignmentsByFaculty(faculty.id);
      
      res.json({
        stats,
        courses,
        assignments: assignments.slice(0, 10),
        faculty
      });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.get("/api/dashboard/admin", authenticateToken, requireRole(['admin']), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const stats = await storage.getAdminStats();
      
      res.json({
        stats,
        recentActivity: [], // This would contain recent system activities
        systemAlerts: [] // This would contain system alerts
      });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Assignment routes
  app.get("/api/assignments", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      let assignments: any[] = [];
      
      if (req.user!.role === 'student') {
        const student = await storage.getStudentByUserId(req.user!.id);
        if (student) {
          assignments = await storage.getAssignmentsByStudent(student.id);
        }
      } else if (req.user!.role === 'faculty') {
        const faculty = await storage.getFacultyByUserId(req.user!.id);
        if (faculty) {
          assignments = await storage.getAssignmentsByFaculty(faculty.id);
        }
      } else if (req.user!.role === 'admin') {
        // Admin can see all assignments
        assignments = Array.from((storage as any).assignments.values());
      }
      
      res.json(assignments);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/assignments", authenticateToken, requireRole(['faculty', 'admin']), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const assignmentData = insertAssignmentSchema.parse(req.body);
      
      const faculty = await storage.getFacultyByUserId(req.user!.id);
      if (!faculty && req.user!.role !== 'admin') {
        return res.status(403).json({ message: "Faculty profile required" });
      }

      const assignment = await storage.createAssignment({
        ...assignmentData,
        assignedBy: faculty?.id || req.user!.id
      });

      // Broadcast to assigned students
      if (assignment.assignedTo && assignment.assignedTo.length > 0) {
        broadcast({
          type: 'assignment_created',
          assignment
        }, assignment.assignedTo);
      }

      res.status(201).json(assignment);
    } catch (error) {
      res.status(400).json({ message: "Invalid assignment data" });
    }
  });

  app.put("/api/assignments/:id", authenticateToken, requireRole(['faculty', 'admin']), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const assignment = await storage.updateAssignment(id, updates);
      if (!assignment) {
        return res.status(404).json({ message: "Assignment not found" });
      }

      // Broadcast assignment update
      if (assignment.assignedTo && assignment.assignedTo.length > 0) {
        broadcast({
          type: 'assignment_updated',
          assignment
        }, assignment.assignedTo);
      }

      res.json(assignment);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  app.delete("/api/assignments/:id", authenticateToken, requireRole(['faculty', 'admin']), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      
      const assignment = await storage.getAssignment(id);
      if (!assignment) {
        return res.status(404).json({ message: "Assignment not found" });
      }

      const deleted = await storage.deleteAssignment(id);
      if (!deleted) {
        return res.status(500).json({ message: "Failed to delete assignment" });
      }

      // Broadcast assignment deletion
      if (assignment.assignedTo && assignment.assignedTo.length > 0) {
        broadcast({
          type: 'assignment_deleted',
          assignmentId: id
        }, assignment.assignedTo);
      }

      res.json({ message: "Assignment deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  // Submission routes
  app.get("/api/submissions", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      let submissions: any[] = [];
      
      if (req.user!.role === 'student') {
        const student = await storage.getStudentByUserId(req.user!.id);
        if (student) {
          submissions = await storage.getSubmissionsByStudent(student.id);
        }
      } else if (req.user!.role === 'faculty') {
        const { assignmentId } = req.query;
        if (assignmentId) {
          submissions = await storage.getSubmissionsByAssignment(assignmentId as string);
        }
      } else if (req.user!.role === 'admin') {
        // Admin can see all submissions
        submissions = Array.from((storage as any).submissions.values());
      }
      
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/submissions", authenticateToken, requireRole(['student']), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const student = await storage.getStudentByUserId(req.user!.id);
      if (!student) {
        return res.status(404).json({ message: "Student profile not found" });
      }

      const submission = await storage.createSubmission({
        ...req.body,
        studentId: student.id
      });

      // Broadcast submission to faculty
      const assignment = await storage.getAssignment(submission.assignmentId);
      if (assignment && assignment.assignedBy) {
        const faculty = await storage.getFaculty(assignment.assignedBy);
        if (faculty) {
          broadcast({
            type: 'submission_created',
            submission
          }, [faculty.userId]);
        }
      }

      res.status(201).json(submission);
    } catch (error) {
      res.status(400).json({ message: "Invalid submission data" });
    }
  });

  // Course routes
  app.get("/api/courses", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      let courses: any[] = [];
      
      if (req.user!.role === 'faculty') {
        const faculty = await storage.getFacultyByUserId(req.user!.id);
        if (faculty) {
          courses = await storage.getCoursesByFaculty(faculty.id);
        }
      } else if (req.user!.role === 'admin') {
        courses = await storage.getAllActiveCourses();
      } else {
        courses = await storage.getCoursesByDepartment(req.user!.department || '');
      }
      
      res.json(courses);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post("/api/courses", authenticateToken, requireRole(['faculty', 'admin']), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const faculty = await storage.getFacultyByUserId(req.user!.id);
      
      const course = await storage.createCourse({
        ...req.body,
        facultyId: faculty?.id || req.user!.id
      });

      res.status(201).json(course);
    } catch (error) {
      res.status(400).json({ message: "Invalid course data" });
    }
  });

  // User routes (admin only)
  app.get("/api/users", authenticateToken, requireRole(['admin']), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const users = Array.from((storage as any).users.values()).map((user: User) => ({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        department: user.department,
        isActive: user.isActive,
        createdAt: user.createdAt
      }));
      
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });

  app.put("/api/users/:id", authenticateToken, requireRole(['admin']), async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const user = await storage.updateUser(id, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        department: user.department,
        isActive: user.isActive,
        createdAt: user.createdAt
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid update data" });
    }
  });

  return httpServer;
}
