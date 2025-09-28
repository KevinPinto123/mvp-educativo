const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;
const JWT_SECRET = process.env.JWT_SECRET || 'mvp-educativo-secret-key';

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors());
app.use(express.json());

// Usuarios mock para el MVP
const users = [
  {
    id: 1,
    email: 'admin@uni.edu.pe',
    password: bcrypt.hashSync('admin123', 10),
    name: 'Administrador UNI',
    role: 'admin'
  },
  {
    id: 2,
    email: 'profesor@uni.edu.pe',
    password: bcrypt.hashSync('profesor123', 10),
    name: 'Dr. Carlos Mendoza',
    role: 'profesor'
  },
  {
    id: 3,
    email: 'estudiante@uni.edu.pe',
    password: bcrypt.hashSync('estudiante123', 10),
    name: 'María González',
    role: 'estudiante'
  }
];

// Datos mock para el dashboard
const dashboardData = {
  metrics: {
    totalStudents: 1247,
    activeProjects: 89,
    completedCourses: 156,
    aiInteractions: 3421
  },
  chartData: {
    monthlyProgress: [
      { month: 'Ene', students: 980, projects: 45 },
      { month: 'Feb', students: 1050, projects: 52 },
      { month: 'Mar', students: 1120, projects: 61 },
      { month: 'Abr', students: 1180, projects: 73 },
      { month: 'May', students: 1247, projects: 89 }
    ],
    courseCategories: [
      { name: 'Ingeniería de Software', value: 35, color: '#4285F4' },
      { name: 'Inteligencia Artificial', value: 28, color: '#EA4335' },
      { name: 'Ciencia de Datos', value: 22, color: '#FBBC04' },
      { name: 'Ciberseguridad', value: 15, color: '#34A853' }
    ]
  },
  recentActivities: [
    { id: 1, user: 'María González', action: 'Completó el curso de Machine Learning', time: '2 min ago', type: 'course' },
    { id: 2, user: 'Carlos Ruiz', action: 'Subió proyecto de IA Generativa', time: '15 min ago', type: 'project' },
    { id: 3, user: 'Ana Torres', action: 'Inició traducción automática con Vertex AI', time: '1 hora ago', type: 'ai' },
    { id: 4, user: 'Luis Vargas', action: 'Generó embeddings para RAG', time: '2 horas ago', type: 'ai' }
  ]
};

// Rutas de autenticación
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// Middleware de autenticación
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token requerido' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token inválido' });
    }
    req.user = user;
    next();
  });
};

// Rutas del dashboard
app.get('/api/dashboard/metrics', authenticateToken, (req, res) => {
  res.json(dashboardData.metrics);
});

app.get('/api/dashboard/charts', authenticateToken, (req, res) => {
  res.json(dashboardData.chartData);
});

app.get('/api/dashboard/activities', authenticateToken, (req, res) => {
  res.json(dashboardData.recentActivities);
});

// Endpoints de Vertex AI (Mock para DevFest)
app.post('/api/vertex-ai/translate', authenticateToken, async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;

    // Simulación de traducción (mock)
    const mockTranslations = {
      'en': {
        'Hola mundo': 'Hello world',
        'Bienvenido': 'Welcome',
        'Gracias': 'Thank you'
      },
      'fr': {
        'Hola mundo': 'Bonjour le monde',
        'Bienvenido': 'Bienvenue',
        'Gracias': 'Merci'
      }
    };

    const translatedText = mockTranslations[targetLanguage]?.[text] || `[Traducido a ${targetLanguage}]: ${text}`;

    // Simular delay de API
    setTimeout(() => {
      res.json({
        originalText: text,
        translatedText,
        targetLanguage,
        confidence: 0.95,
        model: 'vertex-ai-translate-v1'
      });
    }, 800);

  } catch (error) {
    res.status(500).json({ message: 'Error en traducción', error: error.message });
  }
});

app.post('/api/vertex-ai/embeddings', authenticateToken, async (req, res) => {
  try {
    const { text } = req.body;

    // Generar embeddings mock (vector de 768 dimensiones)
    const mockEmbedding = Array.from({ length: 768 }, () => Math.random() * 2 - 1);

    // Simular delay de API
    setTimeout(() => {
      res.json({
        text,
        embedding: mockEmbedding,
        dimensions: 768,
        model: 'vertex-ai-textembedding-gecko',
        timestamp: new Date().toISOString()
      });
    }, 600);

  } catch (error) {
    res.status(500).json({ message: 'Error generando embeddings', error: error.message });
  }
});

app.post('/api/vertex-ai/rag-query', authenticateToken, async (req, res) => {
  try {
    const { question, context } = req.body;

    // Respuestas mock para RAG
    const mockResponses = {
      'machine learning': 'El Machine Learning es una rama de la inteligencia artificial que permite a las máquinas aprender patrones de los datos sin ser programadas explícitamente.',
      'vertex ai': 'Vertex AI es la plataforma unificada de Google Cloud para machine learning que permite entrenar, desplegar y gestionar modelos de ML a escala.',
      'devfest': 'DevFest es una serie de eventos organizados por las comunidades de Google Developer Groups (GDG) alrededor del mundo.'
    };

    const lowerQuestion = question.toLowerCase();
    let answer = 'Lo siento, no tengo información específica sobre esa consulta en mi base de conocimientos actual.';

    for (const [key, response] of Object.entries(mockResponses)) {
      if (lowerQuestion.includes(key)) {
        answer = response;
        break;
      }
    }

    // Simular delay de API
    setTimeout(() => {
      res.json({
        question,
        answer,
        context: context || 'Contexto educativo UNI',
        confidence: 0.87,
        sources: ['Documentación UNI', 'Google Cloud Docs', 'DevFest Resources'],
        model: 'vertex-ai-rag-v1'
      });
    }, 1200);

  } catch (error) {
    res.status(500).json({ message: 'Error en consulta RAG', error: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      auth: 'active',
      dashboard: 'active',
      vertexAI: 'mock-ready'
    }
  });
});

// Servir archivos estáticos del build de React
app.use(express.static(path.join(__dirname, 'client/build')));

// Catch all handler: envía de vuelta el archivo index.html de React
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
  console.log(`🎯 MVP Educativo listo para DevFest!`);
});