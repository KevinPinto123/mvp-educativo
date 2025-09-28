import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  Brain, 
  LogOut, 
  Menu,
  X,
  Bell,
  Search,
  Settings,
  ChevronRight,
  Heart
} from 'lucide-react';
import axios from 'axios';
import MetricCard from './MetricCard';
import ChartSection from './ChartSection';
import ActivityFeed from './ActivityFeed';
import VertexAIDemo from './VertexAIDemo';
import InclusiveTutor from './InclusiveTutor';
import './Dashboard.css';

const Dashboard = ({ user, onLogout }) => {
  const [metrics, setMetrics] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const [metricsRes, chartsRes, activitiesRes] = await Promise.all([
        axios.get('/api/dashboard/metrics', config),
        axios.get('/api/dashboard/charts', config),
        axios.get('/api/dashboard/activities', config)
      ]);

      setMetrics(metricsRes.data);
      setChartData(chartsRes.data);
      setActivities(activitiesRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    onLogout();
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Cargando dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <motion.aside 
        className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Brain className="logo-icon" />
            <span>MVP Educativo</span>
          </div>
          <button 
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <h3>Principal</h3>
            <button 
              className={`nav-item ${activeSection === 'dashboard' ? 'active' : ''}`} 
              onClick={() => setActiveSection('dashboard')}
            >
              <TrendingUp size={20} />
              Dashboard
            </button>
            <button 
              className={`nav-item ${activeSection === 'students' ? 'active' : ''}`} 
              onClick={() => setActiveSection('students')}
            >
              <Users size={20} />
              Estudiantes
            </button>
            <button 
              className={`nav-item ${activeSection === 'courses' ? 'active' : ''}`} 
              onClick={() => setActiveSection('courses')}
            >
              <BookOpen size={20} />
              Cursos
            </button>
          </div>

          <div className="nav-section">
            <h3>IA & Tecnología</h3>
            <button 
              className={`nav-item ${activeSection === 'vertex-ai' ? 'active' : ''}`} 
              onClick={() => setActiveSection('vertex-ai')}
            >
              <Brain size={20} />
              Vertex AI
              <span className="nav-badge">Demo</span>
            </button>
            <button 
              className={`nav-item ${activeSection === 'inclusive' ? 'active' : ''}`} 
              onClick={() => setActiveSection('inclusive')}
            >
              <Heart size={20} />
              S-VIA Inclusivo
              <span className="nav-badge" style={{ backgroundColor: '#FF8C42' }}>Nuevo</span>
            </button>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="user-details">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <header className="dashboard-header">
          <div className="header-left">
            <button 
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <div className="header-title">
              <h1>
                {activeSection === 'dashboard' && 'Dashboard'}
                {activeSection === 'students' && 'Estudiantes'}
                {activeSection === 'courses' && 'Cursos'}
                {activeSection === 'vertex-ai' && 'Vertex AI Demo'}
                {activeSection === 'inclusive' && 'S-VIA Tutor Inclusivo'}
              </h1>
              <p>
                {activeSection === 'dashboard' && `Bienvenido de vuelta, ${user?.name}`}
                {activeSection === 'students' && 'Gestión y seguimiento de estudiantes'}
                {activeSection === 'courses' && 'Administración de cursos y contenido'}
                {activeSection === 'vertex-ai' && 'Prueba las capacidades de IA integradas'}
                {activeSection === 'inclusive' && 'Sistema Virtual de Inteligencia Adaptativa para educación especial'}
              </p>
            </div>
          </div>

          <div className="header-right">
            <div className="search-container">
              <Search className="search-icon" />
              <input 
                type="text" 
                placeholder="Buscar..." 
                className="search-input"
              />
            </div>
            <button className="header-btn">
              <Bell size={20} />
            </button>
            <button className="header-btn">
              <Settings size={20} />
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="dashboard-content">
          {activeSection === 'dashboard' && (
            <>
              {/* Metrics Cards */}
              <motion.section 
                className="metrics-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="metrics-grid">
                  <MetricCard
                    title="Estudiantes Activos"
                    value={metrics?.totalStudents}
                    icon={Users}
                    color="blue"
                    trend="+12%"
                  />
                  <MetricCard
                    title="Proyectos en Curso"
                    value={metrics?.activeProjects}
                    icon={BookOpen}
                    color="green"
                    trend="+8%"
                  />
                  <MetricCard
                    title="Cursos Completados"
                    value={metrics?.completedCourses}
                    icon={TrendingUp}
                    color="yellow"
                    trend="+15%"
                  />
                  <MetricCard
                    title="Interacciones IA"
                    value={metrics?.aiInteractions}
                    icon={Brain}
                    color="red"
                    trend="+25%"
                  />
                </div>
              </motion.section>

              {/* Charts Section */}
              <motion.section 
                className="charts-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <ChartSection chartData={chartData} />
              </motion.section>

              {/* Activity Feed */}
              <motion.section 
                className="activity-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <div className="section-header">
                  <h2>Actividad Reciente</h2>
                  <button className="view-all-btn">
                    Ver todo <ChevronRight size={16} />
                  </button>
                </div>
                <ActivityFeed activities={activities} />
              </motion.section>
            </>
          )}

          {activeSection === 'vertex-ai' && (
            <motion.section 
              className="vertex-ai-section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <VertexAIDemo />
            </motion.section>
          )}

          {activeSection === 'inclusive' && (
            <motion.section 
              className="inclusive-section"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <InclusiveTutor user={user} />
            </motion.section>
          )}

          {activeSection === 'students' && (
            <motion.div 
              className="coming-soon"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="coming-soon-content">
                <Users size={64} />
                <h2>Gestión de Estudiantes</h2>
                <p>Esta sección estará disponible en la próxima versión del MVP.</p>
                <button 
                  className="back-button"
                  onClick={() => setActiveSection('dashboard')}
                >
                  Volver al Dashboard
                </button>
              </div>
            </motion.div>
          )}

          {activeSection === 'courses' && (
            <motion.div 
              className="coming-soon"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="coming-soon-content">
                <BookOpen size={64} />
                <h2>Gestión de Cursos</h2>
                <p>Esta sección estará disponible en la próxima versión del MVP.</p>
                <button 
                  className="back-button"
                  onClick={() => setActiveSection('dashboard')}
                >
                  Volver al Dashboard
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;