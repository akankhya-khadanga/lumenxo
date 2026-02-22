import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Award, Search, Download, ChevronLeft, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CertificateVerification = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [certificate, setCertificate] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      toast.error('Please enter an Internship ID or Name');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/certificates/verify`, {
        search_query: searchQuery
      });
      setCertificate(response.data);
      toast.success('Certificate found!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Certificate not found');
      setCertificate(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    // Create a simple certificate HTML for download
    const certificateHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial; text-align: center; padding: 50px; }
            .cert { border: 5px solid #3B82F6; padding: 40px; max-width: 800px; margin: 0 auto; }
            h1 { color: #3B82F6; font-size: 48px; }
            .name { font-size: 36px; font-weight: bold; color: #06B6D4; margin: 20px 0; }
            .course { font-size: 24px; color: #333; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="cert">
            <h1>Certificate of Completion</h1>
            <p>This is to certify that</p>
            <div class="name">${certificate.student_name}</div>
            <p>has successfully completed</p>
            <div class="course">${certificate.course_name}</div>
            <p>Duration: ${certificate.duration}</p>
            <p>Internship ID: ${certificate.internship_id}</p>
            <p>Issue Date: ${formatDate(certificate.issue_date)}</p>
            <br><br>
            <p><strong>LumenXo Software Pvt. Ltd.</strong></p>
            <p>Founded by Bibhash Panda</p>
          </div>
        </body>
      </html>
    `;
    
    const blob = new Blob([certificateHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `LumenXo_Certificate_${certificate.internship_id}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Certificate downloaded!');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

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
            onClick={() => navigate('/')}
            className="btn-outline flex items-center gap-2"
            data-testid="back-to-home"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Home
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Award className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 gradient-text">Certificate Verification</h1>
          <p className="text-slate-400 text-lg">Enter your Internship ID or Name to verify your certificate</p>
        </motion.div>

        {/* Search Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-8 mb-8"
        >
          <form onSubmit={handleVerify}>
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter Internship ID or Student Name"
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg pl-12 pr-4 py-4 focus:outline-none focus:border-blue-500 transition-colors text-lg"
                  data-testid="search-input"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary px-8 disabled:opacity-50"
                data-testid="verify-button"
              >
                {loading ? 'Verifying...' : 'Verify'}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Certificate Display */}
        {certificate && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-12 relative overflow-hidden"
            data-testid="certificate-display"
          >
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-40 h-40 bg-cyan-400/10 rounded-full blur-3xl"></div>
            
            <div className="relative z-10">
              {/* Verified Badge */}
              <div className="flex justify-center mb-8">
                <div className="inline-flex items-center gap-2 bg-green-500/20 text-green-400 px-6 py-3 rounded-full border border-green-500/50">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-semibold">Verified Certificate</span>
                </div>
              </div>

              {/* Certificate Content */}
              <div className="text-center space-y-6">
                <div>
                  <img 
                    src="https://customer-assets.emergentagent.com/job_train-lumen/artifacts/azwe1n6b_BLACK%20BG%20LUMENXO-2%20TRANSPARENT.png" 
                    alt="LumenXo Software" 
                    className="h-16 mx-auto mb-6"
                  />
                  <h2 className="text-3xl font-bold mb-2">Certificate of Completion</h2>
                  <p className="text-slate-400">This is to certify that</p>
                </div>

                <div className="py-6">
                  <h3 className="text-4xl font-bold gradient-text mb-2">{certificate.student_name}</h3>
                  <p className="text-slate-400">has successfully completed</p>
                </div>

                <div className="py-4">
                  <h4 className="text-2xl font-bold text-blue-400 mb-2">{certificate.course_name}</h4>
                  <p className="text-slate-400">Duration: {certificate.duration}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6 pt-8 border-t border-slate-700">
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Internship ID</p>
                    <p className="font-mono font-bold text-blue-400">{certificate.internship_id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Issue Date</p>
                    <p className="font-semibold">{formatDate(certificate.issue_date)}</p>
                  </div>
                </div>

                <div className="pt-8">
                  <button onClick={handleDownload} className="btn-primary inline-flex items-center gap-2" data-testid="download-certificate-button">
                    <Download className="w-4 h-4" />
                    Download Certificate
                  </button>
                  <p className="text-xs text-slate-500 mt-3">Founded by Bibhash Panda</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {!certificate && !loading && (
          <div className="text-center py-12 text-slate-400">
            <Award className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>Enter an Internship ID or Name to verify a certificate</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CertificateVerification;