import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Code, Shield, Brain, Globe, Zap, ChevronRight, Award, Users, Clock, Mail, MapPin, Phone, Linkedin, Twitter, Instagram, Youtube, Facebook } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import PromoPopup from '@/components/PromoPopup';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LandingPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API}/courses`);
      setCourses(response.data);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/contact`, formData);
      toast.success('Message sent successfully! We will get back to you soon.');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
    }
  };

  const categoryIcons = {
    'AI': Brain,
    'ML': Zap,
    'Data Science': Globe,
    'Web Development': Code,
    'Cybersecurity': Shield,
    'Deep Learning': Brain
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 cursor-fancy">
      <PromoPopup />
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-card border-b border-blue-500/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <img 
              src="https://customer-assets.emergentagent.com/job_train-lumen/artifacts/azwe1n6b_BLACK%20BG%20LUMENXO-2%20TRANSPARENT.png" 
              alt="LumenXo Software" 
              className="h-14"
            />
          </div>
          <div className="hidden md:flex space-x-8">
            <a href="#about" className="text-slate-300 hover:text-blue-400 transition-colors">About</a>
            <a href="#courses" className="text-slate-300 hover:text-blue-400 transition-colors">Courses</a>
            <a href="#internships" className="text-slate-300 hover:text-blue-400 transition-colors">Internships</a>
            <button onClick={() => navigate('/verify-certificate')} className="text-slate-300 hover:text-blue-400 transition-colors">Certification</button>
            <a href="#contact" className="text-slate-300 hover:text-blue-400 transition-colors">Contact</a>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/login')}
              className="btn-outline px-6"
              data-testid="nav-signup-button"
            >
              Sign Up
            </button>
            <button
              onClick={() => navigate('/login')}\n              className="btn-primary"
              data-testid="nav-login-button"
            >
              Login
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-400/20 rounded-full blur-3xl"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Master Tech Skills with
              <span className="gradient-text block mt-2">LumenXo Software</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
              Industry-leading internship training and skill development programs in AI, ML, Data Science, and more. Build your future with cutting-edge technology.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/login')}
                className="btn-primary text-lg"
                data-testid="hero-enroll-button"
              >
                Enroll Now <ChevronRight className="inline w-5 h-5 ml-1" />
              </button>
              <button
                onClick={() => document.getElementById('courses').scrollIntoView({ behavior: 'smooth' })}
                className="btn-outline text-lg"
                data-testid="hero-explore-button"
              >
                Explore Courses
              </button>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20"
          >
            {[
              { icon: Users, label: 'Students Trained', value: '5000+' },
              { icon: BookOpen, label: 'Courses', value: '50+' },
              { icon: Award, label: 'Certifications', value: '3000+' },
              { icon: Clock, label: 'Hours Content', value: '1000+' }
            ].map((stat, idx) => (
              <div key={idx} className="glass-card p-6 text-center">
                <stat.icon className="w-8 h-8 mx-auto mb-3 text-blue-400" />
                <div className="text-3xl font-bold gradient-text mb-1">{stat.value}</div>
                <div className="text-slate-400 text-sm">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-6 bg-slate-900/50" data-testid="about-section">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 gradient-text">About LumenXo</h2>
            <div className="text-slate-400 max-w-3xl mx-auto text-lg space-y-4">
              <p>
                <span className="text-blue-400 font-semibold">LumenXo Software Pvt. Ltd.</span> is a dynamic software company registered in India, specializing in cutting-edge technology solutions and professional training programs. Based in Balasore, Odisha, we are committed to empowering innovation through excellence in IT consulting, software development, and skill enhancement.
              </p>
              <p>
                Our expertise spans across <span className="text-slate-300 font-medium">Artificial Intelligence, Machine Learning, Web3 solutions, Web & Mobile Development, Cybersecurity, and Cloud Consulting</span>. We bridge the gap between academic learning and industry requirements, translating innovative ideas into powerful technological solutions.
              </p>
              <p className="text-sm text-slate-500 italic">
                Founded by Bibhash Panda, LumenXo operates with the mission of "Empowering Innovation" - nurturing the next generation of tech professionals through comprehensive internship programs and industry-aligned skill development courses.
              </p>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Brain, title: 'Expert-Led Training', desc: 'Learn from industry professionals with years of real-world experience' },
              { icon: Award, title: 'Industry Certification', desc: 'Get recognized certifications that add value to your career' },
              { icon: Zap, title: 'Hands-On Projects', desc: 'Build real-world projects and gain practical experience' }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="glass-card p-8 hover:border-blue-500/30 transition-all"
              >
                <item.icon className="w-12 h-12 text-blue-400 mb-4" />
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-slate-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section id="courses" className="py-20 px-6" data-testid="courses-section">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 gradient-text">Our Courses</h2>
            <p className="text-slate-400 max-w-3xl mx-auto text-lg">
              Choose from our wide range of cutting-edge technology courses
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.length === 0 ? (
              // Default courses if none in database
              [
                { category: 'AI', title: 'Artificial Intelligence', duration: '8 weeks', desc: 'Master AI fundamentals and build intelligent systems' },
                { category: 'ML', title: 'Machine Learning', duration: '10 weeks', desc: 'Learn ML algorithms and deploy predictive models' },
                { category: 'Data Science', title: 'Data Science', duration: '12 weeks', desc: 'Analyze data and extract meaningful insights' },
                { category: 'Web Development', title: 'Web Development', duration: '8 weeks', desc: 'Build modern web applications with latest technologies' },
                { category: 'Cybersecurity', title: 'Cybersecurity', duration: '10 weeks', desc: 'Protect systems and networks from cyber threats' },
                { category: 'Deep Learning', title: 'Deep Learning', duration: '12 weeks', desc: 'Build neural networks and advanced AI models' }
              ].map((course, idx) => {
                const Icon = categoryIcons[course.category] || BookOpen;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                    viewport={{ once: true }}
                    className="glass-card p-6 hover:border-blue-500/30 transition-all group cursor-pointer"
                    data-testid={`course-card-${idx}`}
                  >
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                    <p className="text-slate-400 mb-4 text-sm">{course.desc}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-blue-400 font-semibold">{course.duration}</span>
                      <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  </motion.div>
                );
              })
            ) : (
              courses.map((course, idx) => {
                const Icon = categoryIcons[course.category] || BookOpen;
                return (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                    viewport={{ once: true }}
                    className="glass-card p-6 hover:border-blue-500/30 transition-all group cursor-pointer"
                    data-testid={`course-card-${idx}`}
                  >
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">{course.title}</h3>
                    <p className="text-slate-400 mb-4 text-sm">{course.description}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-blue-400 font-semibold">{course.duration}</span>
                      <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Internships Section */}
      <section id="internships" className="py-20 px-6 bg-slate-900/50" data-testid="internships-section">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 gradient-text">Internship Programs</h2>
            <p className="text-slate-400 max-w-3xl mx-auto text-lg">
              Get hands-on industry experience with our comprehensive internship programs
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                title: 'Industrial Training',
                duration: '6 months',
                features: ['Real-world projects', 'Mentorship from experts', 'Industry certification', 'Job placement assistance']
              },
              {
                title: 'Skill Development Program',
                duration: '3 months',
                features: ['Intensive skill building', 'Portfolio development', 'Live project experience', 'Certificate of completion']
              }
            ].map((program, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: idx === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="glass-card p-8"
              >
                <h3 className="text-2xl font-bold mb-3">{program.title}</h3>
                <p className="text-blue-400 font-semibold mb-6">{program.duration}</p>
                <ul className="space-y-3">
                  {program.features.map((feature, i) => (
                    <li key={i} className="flex items-start">
                      <ChevronRight className="w-5 h-5 text-blue-400 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-300">{feature}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6" data-testid="testimonials-section">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 gradient-text">Student Success Stories</h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: 'Rahul Kumar', course: 'AI & ML', text: 'LumenXo transformed my career! The hands-on projects and expert mentorship helped me land a job at a top tech company.' },
              { name: 'Priya Sharma', course: 'Data Science', text: 'The course content is industry-relevant and the instructors are amazing. Best decision for my career growth!' },
              { name: 'Amit Patel', course: 'Web Development', text: 'From zero to building full-stack applications. LumenXo gave me the skills I needed to succeed in tech.' }
            ].map((testimonial, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="glass-card p-6"
                data-testid={`testimonial-${idx}`}
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-white font-bold">
                    {testimonial.name[0]}
                  </div>
                  <div className="ml-3">
                    <div className="font-bold">{testimonial.name}</div>
                    <div className="text-sm text-slate-400">{testimonial.course}</div>
                  </div>
                </div>
                <p className="text-slate-300 italic">"{testimonial.text}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 px-6 bg-slate-900/50" data-testid="contact-section">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 gradient-text">Get in Touch</h2>
            <p className="text-slate-400 text-lg">Have questions? We'd love to hear from you.</p>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            onSubmit={handleContactSubmit}
            className="glass-card p-8"
          >
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Your name"
                  data-testid="contact-name-input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="your@email.com"
                  data-testid="contact-email-input"
                />
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Subject</label>
              <input
                type="text"
                required
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="How can we help?"
                data-testid="contact-subject-input"
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Message</label>
              <textarea
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows={5}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                placeholder="Your message..."
                data-testid="contact-message-input"
              />
            </div>
            <button type="submit" className="btn-primary w-full" data-testid="contact-submit-button">
              Send Message
            </button>
          </motion.form>

          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {[
              { icon: Mail, label: 'Email', value: 'info.lumenxo@gmail.com' },
              { icon: Phone, label: 'Phone', value: '+91 76569 18304' },
              { icon: MapPin, label: 'Location', value: 'Balasore, Odisha, India' }
            ].map((contact, idx) => (
              <div key={idx} className="glass-card p-4 text-center">
                <contact.icon className="w-6 h-6 mx-auto mb-2 text-blue-400" />
                <div className="text-sm text-slate-400 mb-1">{contact.label}</div>
                <div className="font-medium">{contact.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-slate-800" data-testid="footer">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <img 
                src="https://customer-assets.emergentagent.com/job_train-lumen/artifacts/azwe1n6b_BLACK%20BG%20LUMENXO-2%20TRANSPARENT.png" 
                alt="LumenXo Software" 
                className="h-12"
              />
            </div>
            <div className="flex space-x-6">
              <a href="https://www.facebook.com/people/LumenXo-Inc/61573160147922/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-400 transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://x.com/Lumenxoinc" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-400 transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="https://www.instagram.com/lumenxo__/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-400 transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://tr.ee/FsF_Mbaqy9" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-400 transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="https://www.youtube.com/@Lumenxo" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-400 transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
          <div className="text-center mt-6 text-slate-500 text-sm space-y-2">
            <p>© 2025 LumenXo Software Pvt. Ltd. All rights reserved. | CIN: U62013OD2025PTC048859</p>
            <p className="text-blue-400">
              <a href="https://www.lumenxo.com" target="_blank" rel="noopener noreferrer" className="hover:underline">
                Want to build projects with industry experts? Visit career option at www.lumenxo.com
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;