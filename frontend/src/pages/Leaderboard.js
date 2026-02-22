import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Trophy, Medal, Award, TrendingUp, BookOpen, ChevronLeft } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Leaderboard = () => {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await axios.get(`${API}/leaderboard`);
      setLeaderboard(response.data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <Trophy className="w-8 h-8 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-8 h-8 text-slate-300" />;
    if (rank === 3) return <Medal className="w-8 h-8 text-amber-600" />;
    return <Award className="w-6 h-6 text-blue-400" />;
  };

  const getRankColor = (rank) => {
    if (rank === 1) return 'from-yellow-500 to-amber-500';
    if (rank === 2) return 'from-slate-400 to-slate-500';
    if (rank === 3) return 'from-amber-600 to-amber-700';
    return 'from-blue-500 to-cyan-400';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-blue-400 text-xl">Loading leaderboard...</div>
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
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-outline flex items-center gap-2"
            data-testid="back-to-dashboard"
          >
            <ChevronLeft className="w-4 h-4" />
            Dashboard
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 gradient-text">Top Performers</h1>
          <p className="text-slate-400 text-lg">
            🏆 Top 5 students get paid stipend up to ₹8,000/- and work on industrial projects!
          </p>
        </motion.div>

        {/* Top 3 Podium */}
        {leaderboard.length >= 3 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-3 gap-4 mb-12 max-w-4xl mx-auto"
          >
            {/* 2nd Place */}
            <div className="flex flex-col items-center pt-12">
              <div className="w-20 h-20 bg-gradient-to-br from-slate-400 to-slate-500 rounded-full flex items-center justify-center mb-3">
                <span className="text-3xl font-bold text-white">2</span>
              </div>
              <div className="glass-card p-6 w-full text-center border-2 border-slate-400">
                <h3 className="font-bold text-lg mb-1">{leaderboard[1].name}</h3>
                <p className="text-sm text-slate-400 mb-2">{leaderboard[1].internship_id}</p>
                <div className="text-2xl font-bold text-slate-300">{leaderboard[1].score}</div>
                <div className="text-xs text-slate-500">points</div>
              </div>
            </div>

            {/* 1st Place */}
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-full flex items-center justify-center mb-3 animate-pulse">
                <Trophy className="w-12 h-12 text-white" />
              </div>
              <div className="glass-card p-6 w-full text-center border-2 border-yellow-500 shadow-lg shadow-yellow-500/50">
                <h3 className="font-bold text-xl mb-1">{leaderboard[0].name}</h3>
                <p className="text-sm text-slate-400 mb-2">{leaderboard[0].internship_id}</p>
                <div className="text-3xl font-bold text-yellow-400">{leaderboard[0].score}</div>
                <div className="text-xs text-slate-500">points</div>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="flex flex-col items-center pt-12">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-600 to-amber-700 rounded-full flex items-center justify-center mb-3">
                <span className="text-3xl font-bold text-white">3</span>
              </div>
              <div className="glass-card p-6 w-full text-center border-2 border-amber-600">
                <h3 className="font-bold text-lg mb-1">{leaderboard[2].name}</h3>
                <p className="text-sm text-slate-400 mb-2">{leaderboard[2].internship_id}</p>
                <div className="text-2xl font-bold text-amber-600">{leaderboard[2].score}</div>
                <div className="text-xs text-slate-500">points</div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Full Leaderboard */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="space-y-3"
        >
          <h2 className="text-2xl font-bold mb-6">All Rankings</h2>
          {leaderboard.map((student, idx) => (
            <motion.div
              key={student.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * idx }}
              className={`glass-card p-6 ${idx < 5 ? 'border-2 border-yellow-500/30' : ''}`}
              data-testid={`leaderboard-item-${idx}`}
            >
              <div className="flex items-center gap-6">
                {/* Rank */}
                <div className={`w-16 h-16 bg-gradient-to-br ${getRankColor(idx + 1)} rounded-full flex items-center justify-center flex-shrink-0`}>
                  {idx < 3 ? (
                    getRankIcon(idx + 1)
                  ) : (
                    <span className="text-2xl font-bold text-white">{idx + 1}</span>
                  )}
                </div>

                {/* Student Info */}
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-1">{student.name}</h3>
                  <p className="text-sm text-slate-400">ID: {student.internship_id}</p>
                </div>

                {/* Stats */}
                <div className="hidden md:flex gap-8">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-400">{student.total_courses}</div>
                    <div className="text-xs text-slate-500">Enrolled</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-400">{student.completed_courses}</div>
                    <div className="text-xs text-slate-500">Completed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-400">{student.certificates}</div>
                    <div className="text-xs text-slate-500">Certificates</div>
                  </div>
                </div>

                {/* Score */}
                <div className="text-right">
                  <div className="text-3xl font-bold gradient-text">{student.score}</div>
                  <div className="text-xs text-slate-500">total points</div>
                </div>
              </div>

              {/* Top 5 Badge */}
              {idx < 5 && (
                <div className="mt-4 bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-3 text-center">
                  <span className="text-yellow-400 font-semibold text-sm">
                    🎯 Eligible for ₹8,000 Stipend Program!
                  </span>
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* Empty State */}
        {leaderboard.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            <Trophy className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>No students enrolled yet. Be the first to join!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
