import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Plus, BookOpen, Users, Award, LogOut, Trash2, Edit, X } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout, token } = useAuth();
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [showAssignCourse, setShowAssignCourse] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentCourses, setStudentCourses] = useState([]);
  const [studentProgress, setStudentProgress] = useState([]);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    category: '',
    duration: '',
    thumbnail: '',
    video_url: ''
  });

  useEffect(() => {
    if (user?.role !== 'admin') {
      toast.error('Admin access required');
      navigate('/dashboard');
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [coursesRes, studentsRes] = await Promise.all([
        axios.get(`${API}/courses`),
        axios.get(`${API}/admin/students`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setCourses(coursesRes.data);
      setStudents(studentsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/courses`, courseForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Course added successfully!');
      setCourseForm({ title: '', description: '', category: '', duration: '', thumbnail: '', video_url: '' });
      setShowAddCourse(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add course');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    
    try {
      await axios.delete(`${API}/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Course deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete course');
    }
  };

  const handleStudentClick = async (student) => {
    setSelectedStudent(student);
    try {
      const response = await axios.get(`${API}/admin/student/${student.id}/courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudentCourses(response.data);
      setShowAssignCourse(true);
    } catch (error) {
      toast.error('Failed to load student courses');
    }
  };

  const handleAssignCourse = async (courseId) => {
    try {
      await axios.post(`${API}/admin/assign-course`, {
        student_id: selectedStudent.id,
        course_id: courseId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Course assigned successfully!');
      
      // Reload student courses
      const response = await axios.get(`${API}/admin/student/${selectedStudent.id}/courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudentCourses(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to assign course');
    }
  };

  const handleUnassignCourse = async (courseId) => {
    try {
      await axios.delete(`${API}/admin/unassign-course`, {
        data: {
          student_id: selectedStudent.id,
          course_id: courseId
        },
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Course unassigned successfully');
      
      // Reload student courses
      const response = await axios.get(`${API}/admin/student/${selectedStudent.id}/courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudentCourses(response.data);
    } catch (error) {
      toast.error('Failed to unassign course');
    }
  };

  const handleViewProgress = async (student) => {
    setSelectedStudent(student);
    try {
      // Get student's assigned courses
      const coursesRes = await axios.get(`${API}/admin/student/${student.id}/courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setStudentCourses(coursesRes.data);
      setShowProgressModal(true);
    } catch (error) {
      toast.error('Failed to load student progress');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-blue-400 text-xl">Loading admin dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Header */}
      <header className="glass-card border-b border-blue-500/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <img 
              src="https://customer-assets.emergentagent.com/job_train-lumen/artifacts/azwe1n6b_BLACK%20BG%20LUMENXO-2%20TRANSPARENT.png" 
              alt="LumenXo Software" 
              className="h-12"
            />
            <span className="text-sm bg-purple-500/20 text-purple-400 px-3 py-1 rounded-full">Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="font-semibold">{user?.name}</div>
              <div className="text-sm text-slate-400">{user?.email}</div>
            </div>
            <button onClick={handleLogout} className="btn-outline flex items-center gap-2" data-testid="admin-logout">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">
            Welcome back, <span className="gradient-text">Admin</span>!
          </h1>
          <p className="text-slate-400 text-lg">Manage your LMS platform</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-400" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{courses.length}</div>
            <div className="text-slate-400">Total Courses</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-cyan-400" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{students.length}</div>
            <div className="text-slate-400">Total Students</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-400" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">-</div>
            <div className="text-slate-400">Certificates Issued</div>
          </motion.div>
        </div>

        {/* Courses Section */}
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Manage Courses</h2>
            <button
              onClick={() => setShowAddCourse(true)}
              className="btn-primary flex items-center gap-2"
              data-testid="add-course-button"
            >
              <Plus className="w-5 h-5" />
              Add Course
            </button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course, idx) => (
              <div key={course.id} className="glass-card p-6" data-testid={`course-card-${idx}`}>
                <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                <p className="text-slate-400 text-sm mb-3">{course.description}</p>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-block px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-semibold">
                    {course.category}
                  </span>
                  <span className="text-sm text-slate-400">{course.duration}</span>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 btn-outline text-sm py-2">
                    <Edit className="w-4 h-4 inline mr-1" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteCourse(course.id)}
                    className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Students Management Section */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12"
        >
          <h2 className="text-3xl font-bold mb-6">Manage Students</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((student, idx) => (
              <div
                key={student.id}
                className="glass-card p-6 hover:border-blue-500/50 transition-all"
                data-testid={`student-card-${idx}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-400 rounded-full flex items-center justify-center text-white font-bold">
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold">{student.name}</h3>
                    <p className="text-sm text-slate-400">{student.email}</p>
                  </div>
                </div>
                <div className="text-xs text-slate-500 mb-3">
                  <p>ID: {student.internship_id || 'N/A'}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleStudentClick(student)}
                    className="flex-1 btn-primary text-sm py-2"
                  >
                    Assign Courses
                  </button>
                  <button
                    onClick={() => handleViewProgress(student)}
                    className="flex-1 btn-outline text-sm py-2"
                  >
                    View Progress
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      </div>

      {/* Add Course Modal */}
      {showAddCourse && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Add New Course</h2>
              <button onClick={() => setShowAddCourse(false)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddCourse} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Course Title</label>
                <input
                  type="text"
                  required
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
                  placeholder="e.g., Artificial Intelligence Fundamentals"
                  data-testid="course-title-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  required
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 resize-none"
                  rows={4}
                  placeholder="Brief description of the course"
                  data-testid="course-description-input"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <select
                    required
                    value={courseForm.category}
                    onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
                    data-testid="course-category-select"
                  >
                    <option value="">Select Category</option>
                    <option value="Machine Learning">Machine Learning</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Cloud Computing">Cloud Computing</option>
                    <option value="Cyber Security">Cyber Security</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Programming in Python">Programming in Python</option>
                    <option value="Programming in Java">Programming in Java</option>
                    <option value="Digital Marketing">Digital Marketing</option>
                    <option value="Finance">Finance</option>
                    <option value="HR">HR</option>
                    <option value="Autocad">Autocad</option>
                    <option value="Embedded System">Embedded System</option>
                    <option value="IOT">IOT</option>
                    <option value="Robotics">Robotics</option>
                    <option value="UI UX and Graphics Design">UI UX and Graphics Design</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Duration</label>
                  <input
                    type="text"
                    required
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
                    placeholder="2 months"
                    data-testid="course-duration-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Google Drive Video Link</label>
                <input
                  type="url"
                  value={courseForm.video_url}
                  onChange={(e) => setCourseForm({ ...courseForm, video_url: e.target.value })}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
                  placeholder="https://drive.google.com/file/d/..."
                  data-testid="course-video-url-input"
                />
                <p className="text-xs text-slate-500 mt-1">Paste the shareable Google Drive link for the course video</p>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddCourse(false)} className="flex-1 btn-outline">
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary" data-testid="submit-course-button">
                  Add Course
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Assign Course Modal */}
      {showAssignCourse && selectedStudent && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold">Assign Courses</h2>
                <p className="text-slate-400">Student: {selectedStudent.name}</p>
              </div>
              <button onClick={() => setShowAssignCourse(false)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Assigned Courses */}
            {studentCourses.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 text-green-400">Assigned Courses</h3>
                <div className="space-y-2">
                  {studentCourses.map((course) => (
                    <div key={course.id} className="flex items-center justify-between bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                      <div>
                        <h4 className="font-semibold">{course.title}</h4>
                        <p className="text-sm text-slate-400">{course.category}</p>
                      </div>
                      <button
                        onClick={() => handleUnassignCourse(course.id)}
                        className="px-3 py-1 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 transition-colors text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Available Courses */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Available Courses</h3>
              <div className="space-y-2">
                {courses.filter(course => !studentCourses.some(sc => sc.id === course.id)).length === 0 ? (
                  <div className="text-center py-12 glass-card border border-slate-700">
                    <BookOpen className="w-12 h-12 mx-auto mb-3 text-slate-600" />
                    <p className="text-slate-400 mb-2">No courses available to assign</p>
                    <p className="text-sm text-slate-500">
                      {courses.length === 0 
                        ? "Please create courses first using the 'Add Course' button above."
                        : "All available courses have been assigned to this student."}
                    </p>
                  </div>
                ) : (
                  courses
                    .filter(course => !studentCourses.some(sc => sc.id === course.id))
                    .map((course) => (
                      <div key={course.id} className="flex items-center justify-between bg-slate-800/50 border border-slate-700 rounded-lg p-4 hover:border-blue-500/50 transition-colors">
                        <div>
                          <h4 className="font-semibold">{course.title}</h4>
                          <p className="text-sm text-slate-400">{course.category} • {course.duration}</p>
                        </div>
                        <button
                          onClick={() => handleAssignCourse(course.id)}
                          className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                        >
                          Assign
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-700">
              <button onClick={() => setShowAssignCourse(false)} className="w-full btn-outline">
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Student Progress Modal */}
      {showProgressModal && selectedStudent && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold">Student Progress</h2>
                <p className="text-slate-400">{selectedStudent.name} ({selectedStudent.internship_id})</p>
              </div>
              <button onClick={() => setShowProgressModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            {studentCourses.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>No courses assigned to this student yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {studentCourses.map((course) => (
                  <div key={course.id} className="glass-card p-6 border border-slate-700">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-bold">{course.title}</h3>
                        <p className="text-sm text-slate-400">{course.category} • {course.duration}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-slate-500">Completion</div>
                        <div className="text-2xl font-bold text-blue-400">0%</div>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Status:</span>
                        <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs">
                          In Progress
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Certificate:</span>
                        <span className="px-3 py-1 bg-slate-700 text-slate-400 rounded-full text-xs">
                          Not Issued
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-slate-700">
              <button onClick={() => setShowProgressModal(false)} className="w-full btn-outline">
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;