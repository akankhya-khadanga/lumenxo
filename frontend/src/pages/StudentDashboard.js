import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, LogOut, User, Award, Clock, TrendingUp, ChevronRight, Play, Trophy } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user, logout, token } = useAuth();
  const [courses, setCourses] = useState([]);
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [coursesRes, progressRes] = await Promise.all([
        axios.get(`${API}/courses/assigned`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API}/progress/user/all`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setCourses(coursesRes.data);
      setProgressData(progressRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getProgressForCourse = (courseId) => {
    const progress = progressData.find(p => p.course_id === courseId);
    return progress ? progress.progress_percentage : 0;
  };

  // All assigned courses (show all, not just those with progress)
  const enrolledCourses = courses;
  
  // Separate into started and not started for better UX
  const startedCourses = courses.filter(course => 
    progressData.some(p => p.course_id === course.id && p.progress_percentage > 0)
  );
  
  const notStartedCourses = courses.filter(course =>
    !progressData.some(p => p.course_id === course.id && p.progress_percentage > 0)
  );

  const availableCourses = [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-blue-400 text-xl">Loading your dashboard...</div>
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
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="font-semibold" data-testid="user-name">{user?.name}</div>
              <div className="text-sm text-slate-400">{user?.email}</div>
            </div>
            <button
              onClick={() => navigate('/leaderboard')}
              className="btn-outline flex items-center gap-2"
              data-testid="leaderboard-button"
            >
              <Trophy className="w-4 h-4" />
              <span className="hidden sm:inline">Leaderboard</span>
            </button>
            <button
              onClick={handleLogout}
              className="btn-outline flex items-center gap-2"
              data-testid="logout-button"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-bold mb-4" data-testid="welcome-message">
            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>!
          </h1>
          <p className="text-slate-400 text-lg">Continue your learning journey</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6"
            data-testid="stats-enrolled-courses"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-400" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold mb-1">{enrolledCourses.length}</div>
            <div className="text-slate-400">Enrolled Courses</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6"
            data-testid="stats-avg-progress"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-cyan-400" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">
              {enrolledCourses.length > 0
                ? Math.round(
                    enrolledCourses.reduce((sum, course) => sum + getProgressForCourse(course.id), 0) /
                      enrolledCourses.length
                  )
                : 0}%
            </div>
            <div className="text-slate-400">Average Progress</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-6"
            data-testid="stats-internship-id"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-400" />
              </div>
            </div>
            <div className="text-lg font-bold mb-1 truncate">{user?.internship_id || 'N/A'}</div>
            <div className="text-slate-400">Internship ID</div>
          </motion.div>
        </div>

        {/* Enrolled Courses */}
        {enrolledCourses.length > 0 && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-12"
          >
            <h2 className="text-3xl font-bold mb-6">My Courses</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {enrolledCourses.map((course, idx) => {
                const progress = getProgressForCourse(course.id);
                return (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * idx }}
                    className="glass-card p-6 hover:border-blue-500/30 transition-all cursor-pointer group"
                    onClick={() => navigate(`/course/${course.id}`)}
                    data-testid={`enrolled-course-${idx}`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                        <p className="text-slate-400 text-sm mb-3">{course.description}</p>
                        <span className="inline-block px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-semibold">
                          {course.category}
                        </span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                    </div>
                    <div className="mt-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-slate-400">Progress</span>
                        <span className="font-semibold text-blue-400">{Math.round(progress)}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>
                    <button
                      className="mt-4 w-full btn-primary flex items-center justify-center gap-2"
                      data-testid={`continue-course-${idx}`}
                    >
                      <Play className="w-4 h-4" />
                      Continue Learning
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* Available Courses */}
        {availableCourses.length > 0 && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <h2 className="text-3xl font-bold mb-6">Available Courses</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableCourses.map((course, idx) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * idx }}
                  className="glass-card p-6 hover:border-blue-500/30 transition-all cursor-pointer"
                  onClick={() => navigate(`/course/${course.id}`)}
                  data-testid={`available-course-${idx}`}
                >
                  <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                  <p className="text-slate-400 text-sm mb-3">{course.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="inline-block px-3 py-1 bg-slate-800 text-slate-300 rounded-full text-xs font-semibold">
                      {course.category}
                    </span>
                    <span className="text-sm text-blue-400">{course.duration}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Empty State */}
        {courses.length === 0 && (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-slate-600" />
            <h3 className="text-2xl font-bold mb-2">No courses available yet</h3>
            <p className="text-slate-400">Check back soon for new courses!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;