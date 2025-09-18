import {
  type User,
  type InsertUser,
  type Student,
  type InsertStudent,
  type Faculty,
  type InsertFaculty,
  type Course,
  type InsertCourse,
  type Assignment,
  type InsertAssignment,
  type Submission,
  type InsertSubmission,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Student operations
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByUserId(userId: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, updates: Partial<Student>): Promise<Student | undefined>;
  getStudentsByDepartment(department: string): Promise<Student[]>;
  
  // Faculty operations
  getFaculty(id: string): Promise<Faculty | undefined>;
  getFacultyByUserId(userId: string): Promise<Faculty | undefined>;
  createFaculty(faculty: InsertFaculty): Promise<Faculty>;
  updateFaculty(id: string, updates: Partial<Faculty>): Promise<Faculty | undefined>;
  getFacultyByDepartment(department: string): Promise<Faculty[]>;
  
  // Course operations
  getCourse(id: string): Promise<Course | undefined>;
  getCoursesByFaculty(facultyId: string): Promise<Course[]>;
  getCoursesByDepartment(department: string): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, updates: Partial<Course>): Promise<Course | undefined>;
  getAllActiveCourses(): Promise<Course[]>;
  
  // Assignment operations
  getAssignment(id: string): Promise<Assignment | undefined>;
  getAssignmentsByCourse(courseId: string): Promise<Assignment[]>;
  getAssignmentsByStudent(studentId: string): Promise<Assignment[]>;
  getAssignmentsByFaculty(facultyId: string): Promise<Assignment[]>;
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  updateAssignment(id: string, updates: Partial<Assignment>): Promise<Assignment | undefined>;
  deleteAssignment(id: string): Promise<boolean>;
  
  // Submission operations
  getSubmission(id: string): Promise<Submission | undefined>;
  getSubmissionsByAssignment(assignmentId: string): Promise<Submission[]>;
  getSubmissionsByStudent(studentId: string): Promise<Submission[]>;
  createSubmission(submission: InsertSubmission): Promise<Submission>;
  updateSubmission(id: string, updates: Partial<Submission>): Promise<Submission | undefined>;
  
  // Dashboard data operations
  getStudentStats(studentId: string): Promise<any>;
  getFacultyStats(facultyId: string): Promise<any>;
  getAdminStats(): Promise<any>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private students: Map<string, Student> = new Map();
  private faculty: Map<string, Faculty> = new Map();
  private courses: Map<string, Course> = new Map();
  private assignments: Map<string, Assignment> = new Map();
  private submissions: Map<string, Submission> = new Map();

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date(),
      department: insertUser.department || null,
      isActive: insertUser.isActive ?? true
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Student operations
  async getStudent(id: string): Promise<Student | undefined> {
    return this.students.get(id);
  }

  async getStudentByUserId(userId: string): Promise<Student | undefined> {
    return Array.from(this.students.values()).find(student => student.userId === userId);
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const id = randomUUID();
    const student: Student = { 
      ...insertStudent, 
      id,
      activeAssignments: insertStudent.activeAssignments || []
    };
    this.students.set(id, student);
    return student;
  }

  async updateStudent(id: string, updates: Partial<Student>): Promise<Student | undefined> {
    const student = this.students.get(id);
    if (!student) return undefined;
    const updatedStudent = { ...student, ...updates };
    this.students.set(id, updatedStudent);
    return updatedStudent;
  }

  async getStudentsByDepartment(department: string): Promise<Student[]> {
    return Array.from(this.students.values()).filter(student => student.department === department);
  }

  // Faculty operations
  async getFaculty(id: string): Promise<Faculty | undefined> {
    return this.faculty.get(id);
  }

  async getFacultyByUserId(userId: string): Promise<Faculty | undefined> {
    return Array.from(this.faculty.values()).find(faculty => faculty.userId === userId);
  }

  async createFaculty(insertFaculty: InsertFaculty): Promise<Faculty> {
    const id = randomUUID();
    const faculty: Faculty = { 
      ...insertFaculty, 
      id,
      assignedCourses: insertFaculty.assignedCourses || []
    };
    this.faculty.set(id, faculty);
    return faculty;
  }

  async updateFaculty(id: string, updates: Partial<Faculty>): Promise<Faculty | undefined> {
    const faculty = this.faculty.get(id);
    if (!faculty) return undefined;
    const updatedFaculty = { ...faculty, ...updates };
    this.faculty.set(id, updatedFaculty);
    return updatedFaculty;
  }

  async getFacultyByDepartment(department: string): Promise<Faculty[]> {
    return Array.from(this.faculty.values()).filter(faculty => faculty.department === department);
  }

  // Course operations
  async getCourse(id: string): Promise<Course | undefined> {
    return this.courses.get(id);
  }

  async getCoursesByFaculty(facultyId: string): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(course => course.facultyId === facultyId);
  }

  async getCoursesByDepartment(department: string): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(course => course.department === department);
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const id = randomUUID();
    const course: Course = { 
      ...insertCourse, 
      id,
      description: insertCourse.description || null,
      isActive: insertCourse.isActive ?? true,
      facultyId: insertCourse.facultyId || null,
      enrolledStudents: insertCourse.enrolledStudents || []
    };
    this.courses.set(id, course);
    return course;
  }

  async updateCourse(id: string, updates: Partial<Course>): Promise<Course | undefined> {
    const course = this.courses.get(id);
    if (!course) return undefined;
    const updatedCourse = { ...course, ...updates };
    this.courses.set(id, updatedCourse);
    return updatedCourse;
  }

  async getAllActiveCourses(): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(course => course.isActive);
  }

  // Assignment operations
  async getAssignment(id: string): Promise<Assignment | undefined> {
    return this.assignments.get(id);
  }

  async getAssignmentsByCourse(courseId: string): Promise<Assignment[]> {
    return Array.from(this.assignments.values()).filter(assignment => assignment.courseId === courseId);
  }

  async getAssignmentsByStudent(studentId: string): Promise<Assignment[]> {
    return Array.from(this.assignments.values()).filter(assignment => 
      assignment.assignedTo && assignment.assignedTo.includes(studentId)
    );
  }

  async getAssignmentsByFaculty(facultyId: string): Promise<Assignment[]> {
    return Array.from(this.assignments.values()).filter(assignment => assignment.assignedBy === facultyId);
  }

  async createAssignment(insertAssignment: InsertAssignment): Promise<Assignment> {
    const id = randomUUID();
    const assignment: Assignment = { 
      ...insertAssignment, 
      id, 
      createdAt: new Date(),
      status: insertAssignment.status || 'pending',
      assignedTo: insertAssignment.assignedTo || []
    };
    this.assignments.set(id, assignment);
    return assignment;
  }

  async updateAssignment(id: string, updates: Partial<Assignment>): Promise<Assignment | undefined> {
    const assignment = this.assignments.get(id);
    if (!assignment) return undefined;
    const updatedAssignment = { ...assignment, ...updates };
    this.assignments.set(id, updatedAssignment);
    return updatedAssignment;
  }

  async deleteAssignment(id: string): Promise<boolean> {
    return this.assignments.delete(id);
  }

  // Submission operations
  async getSubmission(id: string): Promise<Submission | undefined> {
    return this.submissions.get(id);
  }

  async getSubmissionsByAssignment(assignmentId: string): Promise<Submission[]> {
    return Array.from(this.submissions.values()).filter(submission => submission.assignmentId === assignmentId);
  }

  async getSubmissionsByStudent(studentId: string): Promise<Submission[]> {
    return Array.from(this.submissions.values()).filter(submission => submission.studentId === studentId);
  }

  async createSubmission(insertSubmission: InsertSubmission): Promise<Submission> {
    const id = randomUUID();
    const submission: Submission = { 
      ...insertSubmission, 
      id, 
      submittedAt: new Date(),
      content: insertSubmission.content || null,
      filePath: insertSubmission.filePath || null,
      grade: insertSubmission.grade || null,
      feedback: insertSubmission.feedback || null
    };
    this.submissions.set(id, submission);
    return submission;
  }

  async updateSubmission(id: string, updates: Partial<Submission>): Promise<Submission | undefined> {
    const submission = this.submissions.get(id);
    if (!submission) return undefined;
    const updatedSubmission = { ...submission, ...updates };
    this.submissions.set(id, updatedSubmission);
    return updatedSubmission;
  }

  // Dashboard stats
  async getStudentStats(studentId: string): Promise<any> {
    const assignments = await this.getAssignmentsByStudent(studentId);
    const submissions = await this.getSubmissionsByStudent(studentId);
    
    const pendingAssignments = assignments.filter(a => a.status === "pending").length;
    const completedAssignments = submissions.length;
    const totalAssignments = assignments.length;
    
    return {
      totalAssignments,
      pendingAssignments,
      completedAssignments,
      activeCourses: 6, // This would be calculated based on enrolled courses
      averageGrade: 87
    };
  }

  async getFacultyStats(facultyId: string): Promise<any> {
    const courses = await this.getCoursesByFaculty(facultyId);
    const assignments = await this.getAssignmentsByFaculty(facultyId);
    
    let totalStudents = 0;
    courses.forEach(course => {
      if (course.enrolledStudents) {
        totalStudents += course.enrolledStudents.length;
      }
    });

    const pendingReviews = 23; // This would be calculated based on submissions
    
    return {
      totalStudents,
      activeCourses: courses.length,
      totalAssignments: assignments.length,
      pendingReviews,
      averagePerformance: 84
    };
  }

  async getAdminStats(): Promise<any> {
    return {
      totalUsers: this.users.size,
      totalStudents: this.students.size,
      totalFaculty: this.faculty.size,
      activeCourses: Array.from(this.courses.values()).filter(c => c.isActive).length,
      totalAssignments: this.assignments.size,
      systemUptime: 99.9,
      storageUsed: 1.2
    };
  }
}

export const storage = new MemStorage();
