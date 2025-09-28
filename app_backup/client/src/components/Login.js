import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, Mail, Lock, Eye, EyeOff, Sparkles } from 'lucide-react';
import axios from 'axios';
import './Login.css';

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/login', formData);
      onLogin(response.data.token, response.data.user);
    } catch (error) {
      setError(error.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const demoUsers = [
    { email: 'admin@uni.edu.pe', password: 'admin123', role: 'Administrador' },
    { email: 'profesor@uni.edu.pe', password: 'profesor123', role: 'Profesor' },
    { email: 'estudiante@uni.edu.pe', password: 'estudiante123', role: 'Estudiante' }
  ];

  const fillDemoUser = (user) => {
    setFormData({ email: user.email, password: user.password });
  };

  return (
    <div className="login-container">
      {/* Background decorativo */}
      <div className="login-background">
        <div className="bg-shape shape-1"></div>
        <div className="bg-shape shape-2"></div>
        <div className="bg-shape shape-3"></div>
      </div>

      <motion.div 
        className="login-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Header */}
        <div className="login-header">
          <motion.div 
            className="logo-container"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          >
            <Sparkles className="logo-icon" />
          </motion.div>
          <h1>MVP Educativo</h1>
          <p>Plataforma de aprendizaje con IA para DevFest</p>
          <div className="uni-branding">
            <span className="uni-text">Universidad Nacional de Ingeniería</span>
            <span className="devfest-text">× DevFest 2024</span>
          </div>
        </div>

        {/* Formulario de login */}
        <motion.form 
          className="login-form"
          onSubmit={handleSubmit}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="form-group">
            <label htmlFor="email">Correo electrónico</label>
            <div className="input-container">
              <Mail className="input-icon" />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="usuario@uni.edu.pe"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <div className="input-container">
              <Lock className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <motion.div 
              className="error-message"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {error}
            </motion.div>
          )}

          <motion.button
            type="submit"
            className="login-button"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {loading ? (
              <div className="button-loading">
                <div className="spinner"></div>
                Iniciando sesión...
              </div>
            ) : (
              <>
                <LogIn size={20} />
                Iniciar Sesión
              </>
            )}
          </motion.button>
        </motion.form>

        {/* Usuarios demo */}
        <motion.div 
          className="demo-users"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <h3>Usuarios de demostración</h3>
          <div className="demo-grid">
            {demoUsers.map((user, index) => (
              <motion.button
                key={index}
                className="demo-user-card"
                onClick={() => fillDemoUser(user)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="demo-role">{user.role}</div>
                <div className="demo-email">{user.email}</div>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Footer */}
        <div className="login-footer">
          <p>Desarrollado para DevFest 2024 🚀</p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;