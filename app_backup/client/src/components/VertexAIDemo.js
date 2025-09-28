import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Brain, 
  Languages, 
  MessageSquare, 
  Zap, 
  Loader,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import axios from 'axios';
import './VertexAIDemo.css';

const VertexAIDemo = () => {
  const [activeTab, setActiveTab] = useState('translate');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({});

  // Estados para traducción
  const [translateData, setTranslateData] = useState({
    text: 'Hola mundo',
    targetLanguage: 'en'
  });

  // Estados para embeddings
  const [embeddingText, setEmbeddingText] = useState('Machine Learning es fascinante');

  // Estados para RAG
  const [ragData, setRagData] = useState({
    question: '¿Qué es Vertex AI?',
    context: 'Contexto educativo UNI'
  });

  const handleTranslate = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/vertex-ai/translate', translateData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResults({ ...results, translate: response.data });
    } catch (error) {
      setResults({ ...results, translate: { error: error.response?.data?.message || 'Error en traducción' } });
    } finally {
      setLoading(false);
    }
  };

  const handleEmbeddings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/vertex-ai/embeddings', { text: embeddingText }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResults({ ...results, embeddings: response.data });
    } catch (error) {
      setResults({ ...results, embeddings: { error: error.response?.data?.message || 'Error generando embeddings' } });
    } finally {
      setLoading(false);
    }
  };

  const handleRAG = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/vertex-ai/rag-query', ragData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResults({ ...results, rag: response.data });
    } catch (error) {
      setResults({ ...results, rag: { error: error.response?.data?.message || 'Error en consulta RAG' } });
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'translate', label: 'Traducción', icon: Languages },
    { id: 'embeddings', label: 'Embeddings', icon: Zap },
    { id: 'rag', label: 'RAG Query', icon: MessageSquare }
  ];

  return (
    <div className="vertex-ai-demo">
      <div className="demo-header">
        <div className="demo-title">
          <Brain className="demo-icon" />
          <div>
            <h2>Vertex AI Demo</h2>
            <p>Prueba las capacidades de IA preparadas para integración</p>
          </div>
        </div>
        <div className="demo-status">
          <CheckCircle className="status-icon" />
          <span>Mock Ready</span>
        </div>
      </div>

      <div className="demo-tabs">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="demo-content">
        {activeTab === 'translate' && (
          <motion.div 
            className="demo-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>Traducción Automática</h3>
            <div className="input-group">
              <label>Texto a traducir:</label>
              <input
                type="text"
                value={translateData.text}
                onChange={(e) => setTranslateData({ ...translateData, text: e.target.value })}
                placeholder="Ingresa el texto..."
              />
            </div>
            <div className="input-group">
              <label>Idioma destino:</label>
              <select
                value={translateData.targetLanguage}
                onChange={(e) => setTranslateData({ ...translateData, targetLanguage: e.target.value })}
              >
                <option value="en">Inglés</option>
                <option value="fr">Francés</option>
                <option value="pt">Portugués</option>
              </select>
            </div>
            <button 
              className="demo-button"
              onClick={handleTranslate}
              disabled={loading}
            >
              {loading ? <Loader className="spinning" /> : <Languages />}
              Traducir
            </button>
            
            {results.translate && (
              <div className="result-box">
                {results.translate.error ? (
                  <div className="error-result">
                    <AlertCircle />
                    {results.translate.error}
                  </div>
                ) : (
                  <div className="success-result">
                    <div className="result-item">
                      <strong>Original:</strong> {results.translate.originalText}
                    </div>
                    <div className="result-item">
                      <strong>Traducción:</strong> {results.translate.translatedText}
                    </div>
                    <div className="result-meta">
                      Confianza: {(results.translate.confidence * 100).toFixed(1)}% | 
                      Modelo: {results.translate.model}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'embeddings' && (
          <motion.div 
            className="demo-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>Generación de Embeddings</h3>
            <div className="input-group">
              <label>Texto para embeddings:</label>
              <textarea
                value={embeddingText}
                onChange={(e) => setEmbeddingText(e.target.value)}
                placeholder="Ingresa el texto para generar embeddings..."
                rows={3}
              />
            </div>
            <button 
              className="demo-button"
              onClick={handleEmbeddings}
              disabled={loading}
            >
              {loading ? <Loader className="spinning" /> : <Zap />}
              Generar Embeddings
            </button>
            
            {results.embeddings && (
              <div className="result-box">
                {results.embeddings.error ? (
                  <div className="error-result">
                    <AlertCircle />
                    {results.embeddings.error}
                  </div>
                ) : (
                  <div className="success-result">
                    <div className="result-item">
                      <strong>Texto:</strong> {results.embeddings.text}
                    </div>
                    <div className="result-item">
                      <strong>Dimensiones:</strong> {results.embeddings.dimensions}
                    </div>
                    <div className="result-item">
                      <strong>Vector (primeros 5):</strong> 
                      [{results.embeddings.embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]
                    </div>
                    <div className="result-meta">
                      Modelo: {results.embeddings.model} | 
                      Timestamp: {new Date(results.embeddings.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'rag' && (
          <motion.div 
            className="demo-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3>RAG Query (Retrieval Augmented Generation)</h3>
            <div className="input-group">
              <label>Pregunta:</label>
              <input
                type="text"
                value={ragData.question}
                onChange={(e) => setRagData({ ...ragData, question: e.target.value })}
                placeholder="¿Qué quieres saber?"
              />
            </div>
            <div className="input-group">
              <label>Contexto:</label>
              <input
                type="text"
                value={ragData.context}
                onChange={(e) => setRagData({ ...ragData, context: e.target.value })}
                placeholder="Contexto de la consulta..."
              />
            </div>
            <button 
              className="demo-button"
              onClick={handleRAG}
              disabled={loading}
            >
              {loading ? <Loader className="spinning" /> : <MessageSquare />}
              Consultar RAG
            </button>
            
            {results.rag && (
              <div className="result-box">
                {results.rag.error ? (
                  <div className="error-result">
                    <AlertCircle />
                    {results.rag.error}
                  </div>
                ) : (
                  <div className="success-result">
                    <div className="result-item">
                      <strong>Pregunta:</strong> {results.rag.question}
                    </div>
                    <div className="result-item">
                      <strong>Respuesta:</strong> {results.rag.answer}
                    </div>
                    <div className="result-item">
                      <strong>Fuentes:</strong> {results.rag.sources.join(', ')}
                    </div>
                    <div className="result-meta">
                      Confianza: {(results.rag.confidence * 100).toFixed(1)}% | 
                      Modelo: {results.rag.model}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default VertexAIDemo;