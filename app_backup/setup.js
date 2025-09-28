#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Configurando MVP Educativo para DevFest 2024...\n');

// Función para ejecutar comandos
const runCommand = (command, description, options = {}) => {
  console.log(`📦 ${description}...`);
  try {
    execSync(command, { stdio: 'inherit', ...options });
    console.log(`✅ ${description} completado\n`);
  } catch (error) {
    console.error(`❌ Error en ${description}:`, error.message);
    if (!options.optional) {
      process.exit(1);
    }
  }
};

// Verificar si Node.js está instalado
try {
  const nodeVersion = execSync('node --version', { encoding: 'utf8' });
  console.log(`✅ Node.js detectado: ${nodeVersion.trim()}`);
} catch (error) {
  console.error('❌ Node.js no está instalado. Por favor instala Node.js 18+ primero.');
  process.exit(1);
}

// Verificar si npm está disponible
try {
  const npmVersion = execSync('npm --version', { encoding: 'utf8' });
  console.log(`✅ npm detectado: ${npmVersion.trim()}`);
} catch (error) {
  console.error('❌ npm no está disponible.');
  process.exit(1);
}

// Instalar dependencias del servidor
runCommand('npm install', 'Instalando dependencias del servidor');

// Verificar si existe el directorio client
if (!fs.existsSync('./client')) {
  console.log('❌ Directorio client no encontrado. Creando estructura...');
  fs.mkdirSync('./client', { recursive: true });
  
  // Crear package.json básico para el cliente si no existe
  if (!fs.existsSync('./client/package.json')) {
    console.log('📝 Creando package.json para el cliente...');
    const clientPackageJson = {
      "name": "mvp-educativo-client",
      "version": "0.1.0",
      "private": true,
      "dependencies": {
        "@testing-library/jest-dom": "^5.17.0",
        "@testing-library/react": "^13.4.0",
        "@testing-library/user-event": "^14.5.2",
        "react": "^18.2.0",
        "react-dom": "^18.2.0",
        "react-scripts": "5.0.1",
        "react-router-dom": "^6.8.1",
        "axios": "^1.6.2",
        "recharts": "^2.8.0",
        "lucide-react": "^0.294.0",
        "framer-motion": "^10.16.16",
        "web-vitals": "^2.1.4"
      },
      "scripts": {
        "start": "react-scripts start",
        "build": "react-scripts build",
        "test": "react-scripts test",
        "eject": "react-scripts eject"
      },
      "eslintConfig": {
        "extends": [
          "react-app",
          "react-app/jest"
        ]
      },
      "browserslist": {
        "production": [
          ">0.2%",
          "not dead",
          "not op_mini all"
        ],
        "development": [
          "last 1 chrome version",
          "last 1 firefox version",
          "last 1 safari version"
        ]
      },
      "proxy": "http://localhost:8080"
    };
    
    fs.writeFileSync('./client/package.json', JSON.stringify(clientPackageJson, null, 2));
  }
}

// Instalar dependencias del cliente
if (fs.existsSync('./client/package.json')) {
  process.chdir('./client');
  runCommand('npm install', 'Instalando dependencias del cliente React');
  process.chdir('..');
} else {
  console.log('⚠️  No se encontró package.json del cliente, saltando instalación...');
}

// Crear archivo .env si no existe
if (!fs.existsSync('.env')) {
  console.log('📝 Creando archivo de configuración .env...');
  if (fs.existsSync('.env.example')) {
    fs.copyFileSync('.env.example', '.env');
    console.log('✅ Archivo .env creado desde .env.example\n');
  } else {
    // Crear .env básico
    const envContent = `# Configuración del servidor
PORT=8080
NODE_ENV=development

# JWT Secret (cambiar en producción)
JWT_SECRET=mvp-educativo-devfest-2024-secret-key

# Google Cloud (para futuras integraciones)
GOOGLE_CLOUD_PROJECT_ID=sv-ia-458405
GOOGLE_CLOUD_REGION=southamerica-west1`;
    
    fs.writeFileSync('.env', envContent);
    console.log('✅ Archivo .env creado con configuración básica\n');
  }
}

// Verificar estructura de directorios
const requiredDirs = ['client/src', 'client/public', 'infra'];
requiredDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    console.log(`📁 Creando directorio: ${dir}`);
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Verificar herramientas opcionales
console.log('🔍 Verificando herramientas opcionales...');

try {
  execSync('docker --version', { encoding: 'utf8', stdio: 'pipe' });
  console.log('✅ Docker disponible');
} catch (error) {
  console.log('⚠️  Docker no disponible (opcional para desarrollo local)');
}

try {
  execSync('gcloud --version', { encoding: 'utf8', stdio: 'pipe' });
  console.log('✅ Google Cloud CLI disponible');
} catch (error) {
  console.log('⚠️  Google Cloud CLI no disponible (necesario para despliegue)');
}

try {
  execSync('terraform --version', { encoding: 'utf8', stdio: 'pipe' });
  console.log('✅ Terraform disponible');
} catch (error) {
  console.log('⚠️  Terraform no disponible (necesario para infraestructura)');
}

console.log('\n🎉 ¡Configuración completada exitosamente!');
console.log('\n📋 Próximos pasos:');
console.log('1. Desarrollo: npm run dev');
console.log('2. Producción: npm start');
console.log('3. Infraestructura: npm run infra:deploy');
console.log('4. Docker: npm run docker:build');
console.log('\n🌐 URLs:');
console.log('   Frontend: http://localhost:3000');
console.log('   Backend API: http://localhost:8080');
console.log('\n👤 Usuarios demo:');
console.log('   admin@uni.edu.pe / admin123');
console.log('   profesor@uni.edu.pe / profesor123');
console.log('   estudiante@uni.edu.pe / estudiante123');
console.log('\n🚀 ¡Listo para DevFest 2024!');