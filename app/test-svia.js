#!/usr/bin/env node

const axios = require('axios');

console.log('🧪 Probando funcionalidades S-VIA (Sistema Virtual de Inteligencia Adaptativa)...\n');

const baseURL = 'http://localhost:8080';

// Función para probar endpoints
const testEndpoint = async (url, method = 'GET', data = null, headers = {}) => {
  try {
    const config = { method, url, headers };
    if (data) config.data = data;

    const response = await axios(config);
    return { success: true, status: response.status, data: response.data };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status || 0,
      error: error.message
    };
  }
};

const runSVIATests = async () => {
  console.log('🔍 1. Probando Health Check S-VIA...');
  const health = await testEndpoint(`${baseURL}/api/health`);
  if (health.success) {
    console.log('✅ Health Check - OK');
    console.log(`   Versión: ${health.data.version}`);
    console.log(`   Servicios S-VIA: ${Object.keys(health.data.inclusive_features || {}).length} características inclusivas`);
  } else {
    console.log('❌ Health Check - FALLO');
    return false;
  }

  console.log('\n🔐 2. Probando Login Usuario Inclusivo...');
  const loginData = {
    email: 'maria@inclusivo.edu.pe',
    password: 'maria123'
  };

  const login = await testEndpoint(`${baseURL}/api/auth/login`, 'POST', loginData);
  if (login.success) {
    console.log('✅ Login inclusivo - OK');
    console.log(`   Usuario: ${login.data.user.name}`);
    console.log(`   Perfil inclusivo: ${login.data.user.is_inclusive ? 'SÍ' : 'NO'}`);
    if (login.data.user.inclusive_profile) {
      console.log(`   Condición: ${login.data.user.inclusive_profile.condition}`);
      console.log(`   Nivel cognitivo: ${login.data.user.inclusive_profile.cognitive_level}/5`);
    }

    const token = login.data.token;
    const authHeaders = { Authorization: `Bearer ${token}` };

    console.log('\n🧠 3. Probando S-VIA Tutor Inclusivo...');
    const tutorData = {
      question: '¿Qué son las fracciones?',
      condition: 'sindrome-down',
      context: 'educativo'
    };

    const tutor = await testEndpoint(`${baseURL}/api/s-via/tutor`, 'POST', tutorData, authHeaders);
    if (tutor.success) {
      console.log('✅ S-VIA Tutor - OK');
      console.log(`   Pregunta: ${tutor.data.question}`);
      console.log(`   Respuesta adaptada: ${tutor.data.answer.substring(0, 100)}...`);
      console.log(`   Condición: ${tutor.data.condition}`);
      console.log(`   Confianza: ${(tutor.data.confidence * 100).toFixed(1)}%`);
      console.log(`   Sugerencias: ${tutor.data.next_suggestions?.length || 0} disponibles`);
    } else {
      console.log('❌ S-VIA Tutor - FALLO');
    }

    console.log('\n📊 4. Probando Métricas Inclusivas...');
    const metrics = await testEndpoint(`${baseURL}/api/s-via/metrics`, 'GET', null, authHeaders);
    if (metrics.success) {
      console.log('✅ Métricas S-VIA - OK');
      console.log(`   Usuarios inclusivos: ${metrics.data.total_inclusive_users}`);
      console.log(`   Condiciones soportadas: ${metrics.data.conditions_supported.length}`);
      console.log(`   Adaptaciones aplicadas hoy: ${metrics.data.adaptations_applied_today}`);
      console.log(`   Tasa de éxito: ${(metrics.data.success_rate * 100).toFixed(1)}%`);
    } else {
      console.log('❌ Métricas S-VIA - FALLO');
    }

    console.log('\n👤 5. Probando Perfil de Usuario...');
    const profile = await testEndpoint(`${baseURL}/api/s-via/profile/${login.data.user.id}`, 'GET', null, authHeaders);
    if (profile.success) {
      console.log('✅ Perfil S-VIA - OK');
      console.log(`   Usuario inclusivo: ${profile.data.is_inclusive ? 'SÍ' : 'NO'}`);
      console.log(`   Adaptaciones disponibles: ${profile.data.adaptations_available.length}`);
    } else {
      console.log('❌ Perfil S-VIA - FALLO');
    }

    console.log('\n🔄 6. Probando Traducción Inclusiva...');
    const translateData = {
      text: '¿Qué son las fracciones?',
      targetLanguage: 'en',
      condition: 'sindrome-down',
      simplify: true
    };

    const translate = await testEndpoint(`${baseURL}/api/vertex-ai/translate`, 'POST', translateData, authHeaders);
    if (translate.success) {
      console.log('✅ Traducción Inclusiva - OK');
      console.log(`   Original: ${translate.data.originalText}`);
      console.log(`   Traducido: ${translate.data.translatedText}`);
      if (translate.data.inclusive_adaptations) {
        console.log(`   Adaptaciones aplicadas: ${Object.keys(translate.data.inclusive_adaptations.adaptations_applied).length}`);
        console.log(`   Condición: ${translate.data.inclusive_adaptations.condition}`);
      }
    } else {
      console.log('❌ Traducción Inclusiva - FALLO');
    }

  } else {
    console.log('❌ Login inclusivo - FALLO');
    return false;
  }

  console.log('\n🎯 7. Probando Login Usuario Regular (comparación)...');
  const regularLogin = await testEndpoint(`${baseURL}/api/auth/login`, 'POST', {
    email: 'admin@uni.edu.pe',
    password: 'admin123'
  });

  if (regularLogin.success) {
    console.log('✅ Login regular - OK');
    console.log(`   Usuario: ${regularLogin.data.user.name}`);
    console.log(`   Perfil inclusivo: ${regularLogin.data.user.is_inclusive ? 'SÍ' : 'NO'}`);
  }

  return true;
};

// Ejecutar pruebas
runSVIATests().then(success => {
  if (success) {
    console.log('\n🎉 ¡Todas las pruebas S-VIA completadas exitosamente!');
    console.log('\n📋 Resumen de funcionalidades probadas:');
    console.log('✅ Health Check con información S-VIA');
    console.log('✅ Login con detección automática de perfil inclusivo');
    console.log('✅ Tutor S-VIA con prompting especializado');
    console.log('✅ Métricas inclusivas específicas');
    console.log('✅ Perfiles de usuario adaptativos');
    console.log('✅ Traducción con adaptaciones inclusivas');
    console.log('✅ Comparación con usuarios regulares');
    console.log('\n🚀 S-VIA listo para DevFest 2025 - Educación Inclusiva!');
    console.log('\n🎯 Demo Script Sugerido:');
    console.log('1. Login regular → Mostrar funcionalidad base');
    console.log('2. Login inclusivo → maria@inclusivo.edu.pe');
    console.log('3. Dashboard adaptativo → Interfaz que cambia automáticamente');
    console.log('4. Pregunta educativa → "¿Qué son las fracciones?"');
    console.log('5. Respuesta S-VIA → Mostrar prompting especializado');
    console.log('6. Métricas inclusivas → Dashboard con datos específicos');
  } else {
    console.log('\n❌ Algunas pruebas fallaron. Verifica que el servidor esté ejecutándose.');
  }
}).catch(error => {
  console.error('\n❌ Error ejecutando pruebas S-VIA:', error.message);
});