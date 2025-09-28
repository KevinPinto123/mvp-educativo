import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Heart, 
  MessageCircle, 
  Send, 
  Volume2, 
  Eye, 
  Palette,
  Settings,
  Award,
  Clock,
  Smile
} from 'lucide-react';
import axios from 'axios';
import './InclusiveTutor.css';

const InclusiveTutor = ({ user }) => {
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedCondition, setSelectedCondition] = useState(
    user?.inclusive_profile?.condition || 'sindrome-down'
  );
  const [adaptiveSettings, setAdaptiveSettings] = useState({
    fontSize: user?.inclusive_profile?.font_size || 'normal',
    highContrast: user?.inclusive_profile?.high_contrast || false,
    sensoryFriendly: user?.inclusive_profile?.sensory_friendly || true,
    animationsDisabled: user?.inclusive_profile?.animations_disabled || false
  });

  const conditions = [
    { 
      id: 'sindrome-down', 
      name: 'Síndrome de Down', 
      icon: '🧡',
      description: 'Adaptaciones para aprendizaje cognitivo',
      color: '#FF8C42'
    },
    { 
      id: 'tdah', 
      name: 'TDAH', 
      icon: '⚡',
      description: 'Contenido dinámico y gamificado',
      color: '#4ECDC4'
    },
    { 
      id: 'autismo', 
      name: 'Autismo', 
      icon: '🔵',
      description: 'Estructura predecible y clara',
      color: '#45B7D1'
    },
    { 
      id: 'dislexia', 
      name: 'Dislexia', 
      icon: '📖',
      description: 'Texto optimizado para lectura',
      color: '#96CEB4'
    }
  ];

  const quickQuestions = [
    '¿Qué son las fracciones?',
    '¿Cómo sumar fracciones?',
    '¿Qué es una ecuación?',
    '¿Cómo resolver problemas?'
  ];

  useEffect(() => {
    // Mensaje de bienvenida adaptativo
    const welcomeMessage = getWelcomeMessage(selectedCondition, user?.name);
    setMessages([{
      id: 1,
      type: 'bot',
      content: welcomeMessage,
      timestamp: new Date(),
      condition: selectedCondition
    }]);
  }, [selectedCondition, user]);

  const getWelcomeMessage = (condition, userName = 'estudiante') => {
    const welcomeMessages = {
      'sindrome-down': `¡Hola ${userName}! 😊 Soy S-VIA, tu tutor especial. Vamos a aprender juntos. Paso a paso. ¿Estás listo?`,
      'tdah': `🚀 ¡Hola ${userName}! Soy S-VIA, tu tutor dinámico. ¡Vamos a hacer el aprendizaje súper divertido! 🎯 ¿Empezamos?`,
      'autismo': `Hola ${userName}. Soy S-VIA, tu tutor estructurado. Seguiremos una rutina clara para aprender. ¿Comenzamos con el primer tema?`,
      'dislexia': `Hola ${userName}. 📚 Soy S-VIA, tu tutor de lectura amigable. Usaremos texto claro y espaciado. ¿Listo para empezar?`
    };
    
    return welcomeMessages[condition] || welcomeMessages['sindrome-down'];
  };

  const handleSendMessage = async () => {
    if (!currentMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: currentMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/s-via/tutor', {
        question: currentMessage,
        condition: selectedCondition,
        context: 'educativo'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.data.answer,
        timestamp: new Date(),
        condition: selectedCondition,
        confidence: response.data.confidence,
        suggestions: response.data.next_suggestions
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: 'Lo siento, tuve un problema. ¿Puedes intentar de nuevo?',
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (question) => {
    setCurrentMessage(question);
  };

  const currentCondition = conditions.find(c => c.id === selectedCondition);

  return (
    <div className={`inclusive-tutor ${adaptiveSettings.sensoryFriendly ? 'sensory-friendly' : ''} ${adaptiveSettings.highContrast ? 'high-contrast' : ''}`}>
      {/* Header del Tutor */}
      <div className="tutor-header">
        <div className="tutor-title">
          <Heart className="tutor-icon" style={{ color: currentCondition?.color }} />
          <div>
            <h2>S-VIA Tutor Inclusivo</h2>
            <p>Adaptado para {currentCondition?.name}</p>
          </div>
        </div>
        
        <div className="tutor-settings">
          <button className="settings-btn" title="Configuración">
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Selector de Condición */}
      <div className="condition-selector">
        <h3>Adaptación Activa:</h3>
        <div className="condition-grid">
          {conditions.map(condition => (
            <button
              key={condition.id}
              className={`condition-card ${selectedCondition === condition.id ? 'active' : ''}`}
              onClick={() => setSelectedCondition(condition.id)}
              style={{ borderColor: condition.color }}
            >
              <span className="condition-icon">{condition.icon}</span>
              <div className="condition-info">
                <div className="condition-name">{condition.name}</div>
                <div className="condition-desc">{condition.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Interface */}
      <div className="chat-container">
        <div className="messages-area">
          {messages.map(message => (
            <motion.div
              key={message.id}
              className={`message ${message.type}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: adaptiveSettings.animationsDisabled ? 0 : 0.3 }}
            >
              <div className="message-content" style={{ fontSize: adaptiveSettings.fontSize === 'large' ? '1.2rem' : '1rem' }}>
                {message.content}
              </div>
              <div className="message-meta">
                {message.type === 'bot' && message.confidence && (
                  <span className="confidence">Confianza: {(message.confidence * 100).toFixed(0)}%</span>
                )}
                <span className="timestamp">
                  {message.timestamp.toLocaleTimeString()}
                </span>
              </div>
              {message.suggestions && (
                <div className="suggestions">
                  <p>Sugerencias:</p>
                  {message.suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      className="suggestion-btn"
                      onClick={() => handleQuickQuestion(suggestion)}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
          
          {loading && (
            <div className="message bot loading">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
        </div>

        {/* Preguntas Rápidas */}
        <div className="quick-questions">
          <h4>Preguntas frecuentes:</h4>
          <div className="questions-grid">
            {quickQuestions.map((question, index) => (
              <button
                key={index}
                className="quick-question-btn"
                onClick={() => handleQuickQuestion(question)}
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <div className="input-area">
          <div className="input-container">
            <input
              type="text"
              value={currentMessage}
              onChange={(e) => setCurrentMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder={`Pregúntame algo sobre ${currentCondition?.name.toLowerCase()}...`}
              disabled={loading}
              style={{ fontSize: adaptiveSettings.fontSize === 'large' ? '1.1rem' : '1rem' }}
            />
            <button
              className="send-btn"
              onClick={handleSendMessage}
              disabled={loading || !currentMessage.trim()}
              style={{ backgroundColor: currentCondition?.color }}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Configuraciones Adaptativas */}
      <div className="adaptive-controls">
        <h4>Configuración Adaptativa:</h4>
        <div className="controls-grid">
          <label className="control-item">
            <input
              type="checkbox"
              checked={adaptiveSettings.sensoryFriendly}
              onChange={(e) => setAdaptiveSettings(prev => ({
                ...prev,
                sensoryFriendly: e.target.checked
              }))}
            />
            <Smile size={16} />
            Modo Sensorial Amigable
          </label>
          
          <label className="control-item">
            <input
              type="checkbox"
              checked={adaptiveSettings.highContrast}
              onChange={(e) => setAdaptiveSettings(prev => ({
                ...prev,
                highContrast: e.target.checked
              }))}
            />
            <Eye size={16} />
            Alto Contraste
          </label>
          
          <label className="control-item">
            <select
              value={adaptiveSettings.fontSize}
              onChange={(e) => setAdaptiveSettings(prev => ({
                ...prev,
                fontSize: e.target.value
              }))}
            >
              <option value="normal">Texto Normal</option>
              <option value="large">Texto Grande</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  );
};

export default InclusiveTutor;