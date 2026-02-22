import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, ChevronLeft, CheckCircle2, Circle, Play, FileText, ClipboardList, Lock } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CourseViewer = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [progress, setProgress] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourseData();
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      const [courseRes, modulesRes, progressRes] = await Promise.all([
        axios.get(`${API}/courses/${courseId}`),
        axios.get(`${API}/modules/${courseId}`),
        axios.get(`${API}/progress/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setCourse(courseRes.data);
      setModules(modulesRes.data);
      setProgress(progressRes.data);
      
      // If no modules but course has video, create a default viewing experience
      if (modulesRes.data.length === 0 && courseRes.data.video_url) {
        setSelectedModule({
          id: 'default',
          title: 'Course Video',
          description: 'Main course content',
          video_url: courseRes.data.video_url
        });
      } else if (modulesRes.data.length > 0) {
        setSelectedModule(modulesRes.data[0]);
      }
    } catch (error) {
      console.error('Failed to fetch course data:', error);
      toast.error('Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  const handleModuleComplete = async (moduleId, completed) => {
    try {
      const response = await axios.post(
        `${API}/progress/${courseId}/update`,
        { module_id: moduleId, completed },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update local progress
      const updatedCompletedModules = completed
        ? [...(progress?.completed_modules || []), moduleId]
        : (progress?.completed_modules || []).filter(id => id !== moduleId);

      setProgress({
        ...progress,
        completed_modules: updatedCompletedModules,
        progress_percentage: response.data.progress_percentage
      });

      toast.success(completed ? 'Module marked as complete!' : 'Module marked as incomplete');
    } catch (error) {
      console.error('Failed to update progress:', error);
      toast.error('Failed to update progress');
    }
  };

  const isModuleCompleted = (moduleId) => {
    return progress?.completed_modules?.includes(moduleId) || false;
  };

  const getEmbedUrl = (url) => {
    if (!url) return null;
    
    // Convert Google Drive share link to embed link
    if (url.includes('drive.google.com')) {
      const fileIdMatch = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
      if (fileIdMatch) {
        return `https://drive.google.com/file/d/${fileIdMatch[1]}/preview`;
      }
    }
    
    return url;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-blue-400 text-xl">Loading course...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Course not found</h2>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Header */}
      <header className="glass-card border-b border-blue-500/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="btn-outline flex items-center gap-2"
                data-testid="back-to-dashboard-button"
              >
                <ChevronLeft className="w-4 h-4" />
                Dashboard
              </button>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold" data-testid="course-title">{course.title}</h1>
                <p className="text-sm text-slate-400">{course.category}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm text-slate-400">Overall Progress</div>
                <div className="font-bold text-blue-400" data-testid="overall-progress">
                  {Math.round(progress?.progress_percentage || 0)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Sidebar - Module List */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6 sticky top-24">
              <h2 className="text-xl font-bold mb-4">Course Content</h2>
              <div className="mb-4">
                <Progress value={progress?.progress_percentage || 0} className="h-2" />
                <p className="text-sm text-slate-400 mt-2">
                  {progress?.completed_modules?.length || 0} of {modules.length} modules completed
                </p>
              </div>
              <div className=\"space-y-2 max-h-[600px] overflow-y-auto\">
                {modules.length === 0 && course?.video_url ? (
                  <button
                    onClick={() => setSelectedModule({
                      id: 'default',
                      title: 'Course Video',
                      description: 'Main course content',
                      video_url: course.video_url
                    })}
                    className={`w-full text-left p-4 rounded-lg transition-all ${
                      selectedModule?.id === 'default'
                        ? 'bg-blue-500/20 border border-blue-500/50'
                        : 'bg-slate-800/30 border border-slate-700/50 hover:border-blue-500/30'
                    }`}
                  >
                    <div className=\"flex items-start gap-3\">
                      <Play className=\"w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5\" />
                      <div className=\"flex-1 min-w-0\">
                        <div className=\"text-sm font-semibold mb-1\">Course Video</div>
                        <p className=\"text-xs text-slate-400\">Watch the main course content</p>
                      </div>
                    </div>
                  </button>
                ) : modules.length === 0 ? (
                  <div className=\"text-center py-8 text-slate-400\">
                    <Lock className=\"w-8 h-8 mx-auto mb-2\" />
                    <p className=\"text-sm\">No modules available yet</p>
                  </div>
                ) : (
                  modules.map((module, idx) => {
                    const completed = isModuleCompleted(module.id);
                    const isSelected = selectedModule?.id === module.id;
                    return (
                      <button
                        key={module.id}
                        onClick={() => setSelectedModule(module)}
                        className={`w-full text-left p-4 rounded-lg transition-all ${
                          isSelected
                            ? 'bg-blue-500/20 border border-blue-500/50'
                            : 'bg-slate-800/30 border border-slate-700/50 hover:border-blue-500/30'
                        }`}
                        data-testid={`module-item-${idx}`}
                      >
                        <div className="flex items-start gap-3">
                          {completed ? (
                            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-500 flex-shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold mb-1">
                              Module {module.order}: {module.title}
                            </div>
                            {module.description && (
                              <p className="text-xs text-slate-400 line-clamp-2">
                                {module.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Main Content - Module Viewer */}
          <div className="lg:col-span-2">
            {selectedModule ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key={selectedModule.id}
                className="space-y-6"
              >
                {/* Module Header */}
                <div className="glass-card p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-3xl font-bold mb-2" data-testid="selected-module-title">
                        {selectedModule.title}
                      </h2>
                      <p className="text-slate-400">{selectedModule.description}</p>
                    </div>
                    <button
                      onClick={() => handleModuleComplete(selectedModule.id, !isModuleCompleted(selectedModule.id))}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                        isModuleCompleted(selectedModule.id)
                          ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                          : 'bg-slate-800 text-slate-300 border border-slate-700 hover:border-blue-500'
                      }`}
                      data-testid="mark-complete-button"
                    >
                      {isModuleCompleted(selectedModule.id) ? (
                        <><CheckCircle2 className="w-4 h-4" /> Completed</>
                      ) : (
                        <><Circle className="w-4 h-4" /> Mark Complete</>
                      )}
                    </button>
                  </div>
                </div>

                {/* Video Section */}
                {selectedModule.video_url && (
                  <div className="glass-card p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Play className="w-5 h-5 text-blue-400" />
                      <h3 className="text-xl font-bold">Video Lecture</h3>
                    </div>
                    <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden" data-testid="video-player">
                      <iframe
                        src={getEmbedUrl(selectedModule.video_url)}
                        className="w-full h-full"
                        allow="autoplay"
                        allowFullScreen
                      ></iframe>
                    </div>
                  </div>
                )}

                {/* Notes Section */}
                {selectedModule.notes_url && (
                  <div className="glass-card p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <FileText className="w-5 h-5 text-blue-400" />
                      <h3 className="text-xl font-bold">Lecture Notes</h3>
                    </div>
                    <a
                      href={selectedModule.notes_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex items-center gap-2"
                      data-testid="download-notes-button"
                    >
                      <FileText className="w-4 h-4" />
                      Download Notes (PDF)
                    </a>
                  </div>
                )}

                {/* Assignments Section */}
                {selectedModule.assignments && (
                  <div className="glass-card p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <ClipboardList className="w-5 h-5 text-blue-400" />
                      <h3 className="text-xl font-bold">Assignments</h3>
                    </div>
                    <div className="prose prose-invert max-w-none">
                      <p className="text-slate-300 whitespace-pre-wrap">{selectedModule.assignments}</p>
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {!selectedModule.video_url && !selectedModule.notes_url && !selectedModule.assignments && (
                  <div className="glass-card p-12 text-center">
                    <Lock className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                    <h3 className="text-xl font-bold mb-2">Content Coming Soon</h3>
                    <p className="text-slate-400">Module content will be available soon.</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="glass-card p-12 text-center">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                <h3 className="text-xl font-bold mb-2">Select a module to begin</h3>
                <p className="text-slate-400">Choose a module from the sidebar to start learning.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseViewer;