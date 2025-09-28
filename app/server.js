const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config();

// S-VIA: Sistema de Prompting Inclusivo
const { getAdaptivePrompt, adaptResponse, trackAdaptation } = require('./utils/inclusivePrompting');

// S-VIA: Servicios GCP Reales
const { VertexAI } = require('@google-cloud/vertexai');
const { SecretManagerServiceClient } = require('@google-cloud/secret-manager');
const mysql = require('mysql2/promise');

// S-VIA: Configuración de servicios
let pool = null;
let vertexAI = null;
const secretClient = new SecretManagerServiceClient();

// S-VIA: Arrays en memoria como fallback (mantener funcionalidad existente)
let adaptiveSessions = [];
let inclusiveProfiles = [];

const app = express();
const PORT = process.env.PORT || 8080;
let JWT_SECRET = process.env.JWT_SECRET || 'mvp-educativo-secret-key';

// S-VIA: Funciones de inicialización GCP
async function getSecret(secretName) {
  try {
    const [version] = await secretClient.accessSecretVersion({
      name: `projects/sv-ia-458405/secrets/${secretName}/versions/latest`,
    });
    return version.payload.data.toString();
  } catch (error) {
    console.log(`⚠️  Secret ${secretName} no disponible, usando fallback`);
    return process.env[secretName.toUpperCase().replace('-', '_')];
  }
}

async function initializeVertexAI() {
  try {
    vertexAI = new VertexAI({
      project: process.env.GOOGLE_CLOUD_PROJECT || 'sv-ia-458405',
      location: process.env.VERTEX_AI_LOCATION || 'us-central1'
    });
    console.log('✅ Vertex AI inicializado correctamente');
    return true;
  } catch (error) {
    console.log('⚠️  Vertex AI no disponible, usando respuestas adaptativas locales');
    return false;
  }
}

async function initializeDatabase() {
  try {
    if (process.env.NODE_ENV === 'production' && process.env.DB_PASSWORD) {
      pool = mysql.createPool({
        host: process.env.DB_HOST || '127.0.0.1',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME || 'svia',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
      
      await createTables();
      console.log('✅ Cloud SQL conectado exitosamente');
    } else {
      console.log('🔄 Usando almacenamiento en memoria para desarrollo');
    }
  } catch (error) {
    console.log('⚠️  Cloud SQL no disponible, usando memoria como fallback');
  }
}

async function createTables() {
  if (!pool) return;
  
  try {
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS inclusive_profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_email VARCHAR(255) UNIQUE,
        condition VARCHAR(50),
        cognitive_level INT,
        preferences JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS adaptive_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id VARCHAR(255),
        condition VARCHAR(50),
        question TEXT,
        response TEXT,
        adaptations_applied JSON,
        success_metrics JSON,
        ai_powered BOOLEAN DEFAULT FALSE,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('✅ Tablas S-VIA creadas exitosamente');
  } catch (error) {
    console.error('❌ Error creando tablas:', error);
  }
}

async function initializeSVIA() {
  console.log('🚀 Inicializando S-VIA con servicios GCP...');
  
  // Inicializar JWT Secret
  try {
    const secret = await getSecret('jwt-secret');
    if (secret) JWT_SECRET = secret;
  } catch (error) {
    console.log('⚠️  Usando JWT_SECRET del entorno');
  }
  
  // Inicializar servicios
  await Promise.all([
    initializeVertexAI(),
    initializeDatabase()
  ]);
  
  console.log('✅ S-VIA inicializado correctamente');
}

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));
app.use(cors());
app.use(express.json());

// Usuarios mock para el MVP (mantener existentes + agregar inclusivo)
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
  },
  // NUEVO: Usuario inclusivo para S-VIA
  {
    id: 4,
    email: 'maria@inclusivo.edu.pe',
    password: bcrypt.hashSync('maria123', 10),
    name: 'María Inclusiva',
    role: 'estudiante',
    inclusive_profile: {
      condition: 'sindrome-down',
      cognitive_level: 2, // 1-5 escala
      learning_preferences: ['visual', 'kinesthetic'],
      attention_span: 5, // minutos
      language_simplification: true,
      sensory_friendly: true,
      font_size: 'large',
      high_contrast: false,
      animations_disabled: true
    }
  }
];

// Datos mock para el dashboard (S-VIA Enhanced)
const dashboardData = {
  metrics: {
    totalStudents: 1247,
    activeProjects: 89,
    completedCourses: 156,
    aiInteractions: 3421,
    // S-VIA: Nuevas métricas inclusivas
    inclusiveStudents: 1,
    adaptationsApplied: 24,
    inclusiveSuccessRate: 89,
    avgAttentionSpan: 8.5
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
    { id: 1, user: 'María Inclusiva', action: 'Completó lección adaptada de fracciones con S-VIA', time: '1 min ago', type: 'inclusive' },
    { id: 2, user: 'María González', action: 'Completó el curso de Machine Learning', time: '2 min ago', type: 'course' },
    { id: 3, user: 'Carlos Ruiz', action: 'Subió proyecto de IA Generativa', time: '15 min ago', type: 'project' },
    { id: 4, user: 'María Inclusiva', action: 'Activó modo sensorial amigable en S-VIA', time: '30 min ago', type: 'inclusive' },
    { id: 5, user: 'Ana Torres', action: 'Inició traducción automática con Vertex AI', time: '1 hora ago', type: 'ai' },
    { id: 6, user: 'Luis Vargas', action: 'Generó embeddings para RAG', time: '2 horas ago', type: 'ai' }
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
        role: user.role,
        // S-VIA: Información inclusiva
        inclusive_profile: user.inclusive_profile || null,
        is_inclusive: !!user.inclusive_profile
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
    const { text, targetLanguage, condition, simplify = false } = req.body;
    
    // S-VIA: Obtener perfil del usuario para adaptaciones
    const user = users.find(u => u.id === req.user.userId);
    const userCondition = condition || user?.inclusive_profile?.condition;

    // Simulación de traducción inclusiva (expandida)
    const mockTranslations = {
      'en': {
        'Hola mundo': 'Hello world',
        'Bienvenido': 'Welcome',
        'Gracias': 'Thank you',
        '¿Qué son las fracciones?': 'What are fractions?',
        'Las fracciones son partes de un todo': 'Fractions are parts of a whole',
        'Matemáticas': 'Math',
        'Ciencias': 'Science'
      },
      'fr': {
        'Hola mundo': 'Bonjour le monde',
        'Bienvenido': 'Bienvenue',
        'Gracias': 'Merci'
      }
    };

    let translatedText = mockTranslations[targetLanguage]?.[text] || `[Traducido a ${targetLanguage}]: ${text}`;

    // S-VIA: Aplicar adaptaciones inclusivas
    if (userCondition && simplify) {
      translatedText = adaptResponse(translatedText, userCondition, user?.inclusive_profile);
    }

    // S-VIA: Tracking de adaptaciones
    const adaptationMetrics = userCondition ? 
      trackAdaptation(req.user.userId, userCondition, text, translatedText) : null;

    // Simular delay de API
    setTimeout(() => {
      res.json({
        originalText: text,
        translatedText,
        targetLanguage,
        confidence: 0.95,
        model: 'vertex-ai-translate-v1',
        // S-VIA: Información inclusiva
        inclusive_adaptations: userCondition ? {
          condition: userCondition,
          adaptations_applied: adaptationMetrics?.adaptationsApplied || {},
          cognitive_level: user?.inclusive_profile?.cognitive_level,
          simplification_enabled: simplify,
          user_preferences: {
            sensory_friendly: user?.inclusive_profile?.sensory_friendly,
            font_size: user?.inclusive_profile?.font_size,
            animations_disabled: user?.inclusive_profile?.animations_disabled
          }
        } : null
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

// S-VIA: Nuevos endpoints inclusivos
app.post('/api/s-via/tutor', authenticateToken, async (req, res) => {
  try {
    const { question, condition, context = 'educativo' } = req.body;
    
    // Obtener perfil del usuario (mantener lógica existente)
    const user = users.find(u => u.id === req.user.userId);
    const userCondition = condition || user?.inclusive_profile?.condition;
    
    if (!userCondition) {
      return res.status(400).json({ 
        error: 'Condición no especificada',
        fallback: true,
        answer: 'Por favor, selecciona una condición para adaptar mi respuesta.'
      });
    }
    
    // Usar el sistema de prompting inclusivo YA IMPLEMENTADO
    const promptConfig = getAdaptivePrompt(userCondition);
    if (!promptConfig) {
      return res.status(400).json({ error: 'Condición no soportada' });
    }
    
    let answer = '';
    let aiPowered = false;
    let confidence = 0.92;
    
    try {
      // S-VIA: Intentar usar Vertex AI real
      if (vertexAI) {
        const model = vertexAI.preview.getGenerativeModel({
          model: 'gemini-pro',
          generationConfig: {
            maxOutputTokens: 200,
            temperature: 0.7,
          }
        });
        
        // Construir prompt usando sistema inclusivo existente
        const systemPrompt = `${promptConfig.systemPrompt}

Contexto: ${context}
Pregunta del estudiante: ${question}

Responde siguiendo estas reglas específicas para ${userCondition}:
${JSON.stringify(promptConfig.responseStyle, null, 2)}

IMPORTANTE: Tu respuesta debe ser educativa, apropiada para la condición ${userCondition}, y seguir exactamente el estilo especificado.`;
        
        const result = await model.generateContent(systemPrompt);
        const aiResponse = result.response.text();
        
        // Aplicar adaptaciones adicionales usando sistema existente
        answer = adaptResponse(aiResponse, userCondition, user?.inclusive_profile);
        aiPowered = true;
        confidence = 0.95;
        
        console.log(`✅ Respuesta IA generada para ${userCondition}: ${aiResponse.substring(0, 50)}...`);
        
      } else {
        throw new Error('Vertex AI no disponible');
      }
      
    } catch (aiError) {
      console.log(`⚠️  Vertex AI no disponible, usando respuestas adaptativas locales: ${aiError.message}`);
      
      // Fallback: usar respuestas educativas predefinidas (mantener funcionalidad existente)
      const educationalResponses = {
        '¿qué son las fracciones?': {
          'sindrome-down': 'Una fracción es una parte. Como un pedazo de pizza. Si tienes una pizza completa, es 1. Si la partes en 2, cada pedazo es 1/2. ¿Entendiste? ¡Muy bien!',
          'tdah': '🍕 **¡Fracciones = Partes!**\n1. Una pizza entera = 1\n2. Media pizza = 1/2\n3. Un cuarto = 1/4\n\n🎯 **¿Listo para practicar?**',
          'autismo': '📖 **Explicación:** Una fracción representa una parte de un todo. El número de arriba indica cuántas partes tienes. El número de abajo indica en cuántas partes se dividió el todo.\n\n📝 **Resumen:**\n• Punto principal: Las fracciones son partes de algo completo\n• Siguiente paso: Veremos ejemplos con números\n\n🔄 **¿Continuamos con el mismo tema?**',
          'dislexia': 'Una fracción\n\nes una parte\n\nde algo completo.\n\n1/2 = una mitad\n\n1/4 = un cuarto\n\n⏱️ **Tómate tu tiempo para leer. ¿Necesitas que repita algo?**'
        },
        '¿cómo sumar fracciones?': {
          'sindrome-down': 'Para sumar partes iguales, suma los números de arriba. Los de abajo quedan igual. 1/4 + 1/4 = 2/4. ¡Fácil! ¿Quieres otro ejemplo?',
          'tdah': '➕ **Suma de fracciones:**\n1. ¿Mismo número abajo? ¡Suma arriba!\n2. 1/4 + 2/4 = 3/4\n3. ¡Como juntar pedazos de pizza!\n\n🏆 **¡Ganaste 10 puntos!**',
          'autismo': '📖 **Explicación:** Para sumar fracciones con el mismo denominador, se suman los numeradores y se mantiene el denominador.\n\n📝 **Resumen:**\n• Punto principal: Solo se suma la parte de arriba cuando la de abajo es igual\n• Siguiente paso: Practicaremos con ejercicios\n\n🔄 **¿Continuamos con el mismo tema?**'
        }
      };
      
      const questionKey = question.toLowerCase();
      const responses = educationalResponses[questionKey];
      
      if (responses) {
        answer = responses[userCondition] || responses['sindrome-down'];
      } else {
        // Generar respuesta adaptativa genérica
        answer = promptConfig.adaptText(`Lo siento, no tengo información específica sobre "${question}" en mi base de conocimientos actual. ¿Podrías hacer una pregunta más específica sobre matemáticas básicas?`);
      }
      
      // Aplicar adaptaciones adicionales
      answer = adaptResponse(answer, userCondition, user?.inclusive_profile);
    }
    
    // S-VIA: Guardar sesión (usar Cloud SQL si está disponible, sino memoria)
    const session = {
      user_id: req.user.userId,
      condition: userCondition,
      question,
      response: answer,
      adaptations_applied: Object.keys(promptConfig.responseStyle),
      ai_powered: aiPowered,
      timestamp: new Date().toISOString(),
      success_metrics: { confidence, response_length: answer.length }
    };
    
    try {
      if (pool) {
        await pool.execute(
          'INSERT INTO adaptive_sessions (user_id, condition, question, response, adaptations_applied, ai_powered, success_metrics) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [session.user_id, session.condition, session.question, session.response, JSON.stringify(session.adaptations_applied), session.ai_powered, JSON.stringify(session.success_metrics)]
        );
      } else {
        adaptiveSessions.push(session);
      }
    } catch (dbError) {
      console.log('⚠️  Error guardando sesión, continuando...');
      adaptiveSessions.push(session); // Fallback a memoria
    }
    
    // Tracking de la sesión (mantener funcionalidad existente)
    const sessionMetrics = trackAdaptation(req.user.userId, userCondition, question, answer, true);
    
    res.json({
      question,
      answer,
      condition: userCondition,
      context,
      confidence,
      model: aiPowered ? 'vertex-ai-gemini-pro-svia' : 's-via-inclusive-tutor-v1',
      ai_powered: aiPowered,
      session_metrics: sessionMetrics,
      user_profile: user?.inclusive_profile ? {
        cognitive_level: user.inclusive_profile.cognitive_level,
        learning_preferences: user.inclusive_profile.learning_preferences,
        attention_span: user.inclusive_profile.attention_span
      } : null,
      next_suggestions: userCondition === 'sindrome-down' ? 
        ['¿Quieres ver un ejemplo con dibujos?', '¿Practicamos con objetos?'] :
        userCondition === 'tdah' ?
        ['¡Hagamos un juego!', '¿Vemos un video corto?'] :
        userCondition === 'autismo' ?
        ['¿Necesitas más ejemplos?', '¿Continuamos con ejercicios?'] :
        ['¿Te ayudo con otra pregunta?', '¿Quieres practicar más?']
    });
    
  } catch (error) {
    console.error('❌ Error en S-VIA tutor:', error);
    res.status(500).json({ 
      message: 'Error en S-VIA tutor', 
      error: error.message,
      fallback: true,
      answer: 'Lo siento, tengo problemas técnicos. ¿Puedes repetir tu pregunta?'
    });
  }
});

app.get('/api/s-via/profile/:userId', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.userId));
  
  if (!user) {
    return res.status(404).json({ message: 'Usuario no encontrado' });
  }
  
  res.json({
    user_id: user.id,
    name: user.name,
    email: user.email,
    inclusive_profile: user.inclusive_profile || null,
    is_inclusive: !!user.inclusive_profile,
    adaptations_available: user.inclusive_profile ? 
      Object.keys(adaptivePrompts) : []
  });
});

app.get('/api/s-via/metrics', authenticateToken, (req, res) => {
  // Métricas inclusivas simuladas
  res.json({
    total_inclusive_users: 1,
    conditions_supported: ['sindrome-down', 'tdah', 'autismo', 'dislexia'],
    adaptations_applied_today: 15,
    success_rate: 0.89,
    average_session_duration: 8.5, // minutos
    most_requested_adaptations: [
      { type: 'text_simplification', count: 12 },
      { type: 'visual_elements', count: 8 },
      { type: 'interactive_content', count: 6 }
    ],
    learning_progress: {
      'sindrome-down': { completion_rate: 0.78, engagement: 0.92 },
      'tdah': { completion_rate: 0.65, engagement: 0.88 },
      'autismo': { completion_rate: 0.82, engagement: 0.85 }
    }
  });
});

// S-VIA: Health check completo con servicios GCP
app.get('/api/health', async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '2.0.0-svia-gcp',
    services: {
      server: 'running',
      auth: 'active',
      dashboard: 'active',
      database: pool ? 'cloud-sql-connected' : 'memory-fallback',
      vertex_ai: vertexAI ? 'connected' : 'fallback-mode',
      secret_manager: 'configured',
      svia_tutor: 'operational',
      inclusive_adaptations: 'active'
    },
    inclusive_features: {
      conditions_supported: 4,
      adaptive_prompting: 'enabled',
      user_profiling: 'enabled',
      metrics_tracking: 'enabled',
      ai_powered: !!vertexAI,
      database_persistent: !!pool
    },
    statistics: {
      inclusive_profiles: inclusiveProfiles.length,
      adaptive_sessions: adaptiveSessions.length,
      total_users: users.length,
      uptime: process.uptime()
    },
    gcp_integration: {
      project: process.env.GOOGLE_CLOUD_PROJECT || 'sv-ia-458405',
      vertex_ai_location: process.env.VERTEX_AI_LOCATION || 'us-central1',
      environment: process.env.NODE_ENV || 'development'
    }
  };
  
  res.json(health);
});

// Servir archivos estáticos del build de React
app.use(express.static(path.join(__dirname, 'client/build')));

// Catch all handler: envía de vuelta el archivo index.html de React
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

// S-VIA: Inicializar servicios y luego arrancar servidor
initializeSVIA().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 S-VIA ejecutándose en puerto ${PORT}`);
    console.log(`🎯 Sistema Virtual de Inteligencia Adaptativa`);
    console.log(`💙 Educación Inclusiva para DevFest 2025`);
    console.log(`\n🏗️  Servicios GCP:`);
    console.log(`   🧠 Vertex AI: ${vertexAI ? 'CONECTADO' : 'Modo fallback'}`);
    console.log(`   💾 Cloud SQL: ${pool ? 'CONECTADO' : 'Memoria fallback'}`);
    console.log(`   🔐 Secret Manager: CONFIGURADO`);
    console.log(`\n👥 Usuarios demo:`);
    console.log(`   📚 Regulares: admin@uni.edu.pe, profesor@uni.edu.pe, estudiante@uni.edu.pe`);
    console.log(`   🌟 Inclusivo: maria@inclusivo.edu.pe (Síndrome de Down)`);
    console.log(`\n🎯 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`🧪 Pruebas: npm run test:final`);
  });
}).catch(error => {
  console.error('❌ Error inicializando S-VIA:', error);
  console.log('🔄 Iniciando en modo fallback...');
  
  app.listen(PORT, () => {
    console.log(`🚀 S-VIA ejecutándose en puerto ${PORT} (modo fallback)`);
    console.log(`⚠️  Algunos servicios GCP no disponibles, pero S-VIA sigue funcional`);
  });
});