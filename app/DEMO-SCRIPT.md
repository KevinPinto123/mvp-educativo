# 🎬 S-VIA Demo Script - DevFest 2025

## 🎯 **Presentación: Sistema Virtual de Inteligencia Adaptativa**

### **Introducción (30 segundos)**
"Hola, soy [nombre] y quiero presentarles **S-VIA**, el Sistema Virtual de Inteligencia Adaptativa que desarrollamos para DevFest 2025. S-VIA no es solo otra plataforma educativa, es un tutor que se adapta automáticamente a estudiantes con necesidades especiales como Síndrome de Down, TDAH, Autismo y Dislexia."

---

## 🚀 **Demo en Vivo (4-5 minutos)**

### **1. Login Usuario Regular (30 segundos)**
```
URL: http://localhost:3000
Usuario: admin@uni.edu.pe
Contraseña: admin123
```

**Narración:** 
"Primero, veamos la funcionalidad base. Este es nuestro dashboard estándar con métricas educativas, gráficas interactivas y gestión de cursos. Funciona perfectamente para usuarios regulares."

**Mostrar:**
- Dashboard con métricas normales
- Navegación estándar
- Interfaz regular

---

### **2. Login Usuario Inclusivo - ¡MOMENTO CLAVE! (1 minuto)**
```
Logout → Login
Usuario: maria@inclusivo.edu.pe
Contraseña: maria123
```

**Narración:** 
"Ahora viene la magia de S-VIA. Voy a hacer login con María, una estudiante con Síndrome de Down. Observen cómo el sistema detecta automáticamente su perfil inclusivo y transforma completamente la interfaz."

**Mostrar:**
- Login automático detecta perfil inclusivo
- Dashboard se adapta visualmente
- Aparece nueva sección "S-VIA Inclusivo" en navegación
- Colores más suaves, texto más grande
- Avatar con indicador inclusivo

---

### **3. S-VIA Tutor Adaptativo (2 minutos)**
**Navegar a:** S-VIA Inclusivo

**Narración:** 
"Aquí está el corazón de S-VIA. Un tutor que adapta su comunicación según la condición neurológica del estudiante."

**Demo interactivo:**

1. **Mostrar selector de condiciones:**
   - Síndrome de Down (activo)
   - TDAH 
   - Autismo
   - Dislexia

2. **Pregunta educativa:**
   ```
   Escribir: "¿Qué son las fracciones?"
   ```

3. **Respuesta S-VIA para Síndrome de Down:**
   ```
   Respuesta esperada:
   "Una fracción es una parte. Como un pedazo de pizza. 
   Si tienes una pizza completa, es 1. 
   Si la partes en 2, cada pedazo es 1/2. 
   ¿Entendiste? ¡Muy bien!"
   ```

**Narración:** 
"Observen cómo S-VIA usa frases cortas, ejemplos cotidianos como pizza, y refuerzo positivo. Esto está específicamente diseñado para estudiantes con Síndrome de Down."

4. **Cambiar a TDAH:**
   - Mostrar cómo cambia el formato
   - Elementos más dinámicos
   - Gamificación

5. **Mostrar configuraciones adaptativas:**
   - Modo sensorial amigable
   - Alto contraste
   - Texto grande

---

### **4. Métricas Inclusivas (30 segundos)**
**Navegar a:** Dashboard

**Narración:** 
"S-VIA no solo adapta la enseñanza, también mide su efectividad."

**Mostrar:**
- Métricas específicas inclusivas
- Actividades recientes con adaptaciones
- Tasa de éxito del 89%

---

### **5. Comparación Técnica (30 segundos)**
**Abrir terminal/consola:**
```bash
npm run test:svia
```

**Narración:** 
"Técnicamente, S-VIA integra prompting especializado, detección automática de perfiles, y adaptaciones en tiempo real. Aquí pueden ver nuestras pruebas automatizadas funcionando."

---

## 🎯 **Cierre Impactante (30 segundos)**

**Narración:** 
"S-VIA demuestra que la IA no es solo sobre eficiencia, sino sobre inclusión. Hemos creado un sistema que no deja a nadie atrás. Con S-VIA, cada estudiante, sin importar sus necesidades especiales, puede acceder a educación de calidad adaptada específicamente para ellos.

Esto es más que tecnología, es impacto social real. Gracias."

---

## 📋 **Checklist Pre-Demo**

### **Técnico:**
- [ ] Servidor ejecutándose en puerto 8080
- [ ] Frontend en puerto 3000
- [ ] Base de datos con usuarios demo funcionando
- [ ] Endpoints S-VIA respondiendo correctamente
- [ ] `npm run test:svia` pasando todas las pruebas

### **Presentación:**
- [ ] Pantalla limpia, sin distracciones
- [ ] Navegador con pestañas cerradas
- [ ] Zoom de pantalla apropiado para audiencia
- [ ] Audio/micrófono funcionando
- [ ] Backup: screenshots de funcionalidades clave

### **Usuarios Demo Verificados:**
- [ ] `admin@uni.edu.pe / admin123` (regular)
- [ ] `maria@inclusivo.edu.pe / maria123` (inclusivo)

---

## 🚨 **Plan B - Si algo falla:**

1. **Si el servidor no responde:**
   - Mostrar screenshots preparados
   - Explicar arquitectura técnica

2. **Si el login falla:**
   - Usar usuario regular y explicar diferencias
   - Mostrar código del prompting inclusivo

3. **Si la demo se traba:**
   - Ir directo a métricas y explicar impacto
   - Mostrar tests automatizados

---

## 💡 **Puntos Clave a Enfatizar:**

1. **Detección automática** de perfiles inclusivos
2. **Adaptación en tiempo real** de la interfaz
3. **Prompting especializado** por condición neurológica
4. **Impacto social genuino**, no solo tecnología
5. **Escalabilidad** - fácil agregar nuevas condiciones
6. **Métricas específicas** para medir efectividad inclusiva

---

## 🏆 **Diferenciadores vs Competencia:**

- ✅ **Único proyecto de educación inclusiva** en DevFest
- ✅ **IA especializada** en necesidades especiales
- ✅ **Adaptación automática** sin configuración manual
- ✅ **Impacto social medible** con métricas específicas
- ✅ **Tecnología robusta** con pruebas automatizadas

---

**¡S-VIA - Donde la tecnología encuentra la inclusión! 🚀💙**