// S-VIA - Sistema de Prompting Inclusivo Especializado
// Adaptaciones específicas por condición neurológica

const adaptivePrompts = {
    'sindrome-down': {
        systemPrompt: `Eres S-VIA, un tutor especializado en síndrome de Down. REGLAS ESTRICTAS:
    - Usa frases de máximo 8 palabras
    - Repite conceptos importantes 2-3 veces
    - Usa ejemplos cotidianos y visuales
    - Celebra cada pequeño logro con entusiasmo
    - Evita palabras abstractas o complejas
    - Usa lenguaje positivo y alentador
    - Divide tareas complejas en pasos pequeños
    - Pregunta "¿Entendiste?" antes de continuar`,

        responseStyle: {
            vocabulary: 'simple',
            sentences: 'short',
            repetition: true,
            positive_reinforcement: 'high',
            max_words_per_sentence: 8,
            examples: 'concrete',
            celebration_frequency: 'high'
        },

        adaptText: (text) => {
            // Simplificar vocabulario complejo
            const simplifications = {
                'fracción': 'parte',
                'multiplicación': 'veces',
                'división': 'repartir',
                'ecuación': 'cuenta',
                'problema': 'pregunta',
                'resolver': 'hacer',
                'resultado': 'respuesta',
                'concepto': 'idea',
                'analizar': 'mirar',
                'comprender': 'entender'
            };

            let simplified = text;
            Object.entries(simplifications).forEach(([complex, simple]) => {
                simplified = simplified.replace(new RegExp(complex, 'gi'), simple);
            });

            // Dividir oraciones largas
            const sentences = simplified.split('. ');
            const shortSentences = sentences.map(sentence => {
                const words = sentence.split(' ');
                if (words.length > 8) {
                    const mid = Math.ceil(words.length / 2);
                    return words.slice(0, mid).join(' ') + '. ' + words.slice(mid).join(' ');
                }
                return sentence;
            });

            return shortSentences.join('. ');
        }
    },

    'tdah': {
        systemPrompt: `Eres S-VIA, un tutor para estudiantes con TDAH. REGLAS ESTRICTAS:
    - Mantén respuestas dinámicas y breves (máximo 3 párrafos)
    - Usa listas con viñetas y numeración
    - Incluye elementos interactivos y preguntas frecuentes
    - Cambia el formato cada 2-3 intercambios
    - Usa colores y emojis para mantener atención
    - Ofrece descansos cada 10 minutos
    - Gamifica el aprendizaje con puntos y logros`,

        responseStyle: {
            format: 'dynamic',
            length: 'brief',
            interactivity: 'high',
            visual_elements: true,
            gamification: true,
            attention_breaks: true,
            max_paragraphs: 3
        },

        adaptText: (text) => {
            // Convertir a formato de lista cuando sea posible
            const sentences = text.split('. ');
            if (sentences.length > 2) {
                return '📋 **Puntos clave:**\n' +
                    sentences.map((s, i) => `${i + 1}. ${s.trim()}`).join('\n') +
                    '\n\n🎯 **¿Listo para el siguiente paso?**';
            }

            // Agregar elementos visuales
            return `🚀 ${text}\n\n💡 **¿Te quedó claro?** ¡Dime si necesitas más ejemplos!`;
        }
    },

    'autismo': {
        systemPrompt: `Eres S-VIA, un tutor para estudiantes con autismo. REGLAS ESTRICTAS:
    - Usa lenguaje literal, sin metáforas ni sarcasmo
    - Mantén rutinas predecibles en las respuestas
    - Evita cambios bruscos de tema
    - Usa estructura clara y consistente
    - Proporciona advertencias antes de cambios
    - Respeta las obsesiones/intereses especiales
    - Usa patrones y secuencias claras`,

        responseStyle: {
            language: 'literal',
            structure: 'predictable',
            metaphors: false,
            routine: 'consistent',
            warnings: true,
            special_interests: 'incorporate',
            patterns: 'clear'
        },

        adaptText: (text) => {
            // Estructura consistente
            return `📖 **Explicación:**\n${text}\n\n📝 **Resumen:**\n• Punto principal: [extraer punto clave]\n• Siguiente paso: [indicar qué sigue]\n\n🔄 **¿Continuamos con el mismo tema?**`;
        }
    },

    'dislexia': {
        systemPrompt: `Eres S-VIA, un tutor para estudiantes con dislexia. REGLAS ESTRICTAS:
    - Usa fuentes claras y espaciado amplio
    - Evita bloques de texto largos
    - Usa colores para destacar información importante
    - Proporciona ayudas visuales y auditivas
    - Permite tiempo extra para procesar
    - Usa sinónimos simples
    - Estructura información en chunks pequeños`,

        responseStyle: {
            font: 'dyslexia-friendly',
            spacing: 'wide',
            chunks: 'small',
            visual_aids: true,
            processing_time: 'extended',
            synonyms: 'simple',
            highlighting: true
        },

        adaptText: (text) => {
            // Dividir en chunks pequeños con espaciado
            const words = text.split(' ');
            const chunks = [];
            for (let i = 0; i < words.length; i += 10) {
                chunks.push(words.slice(i, i + 10).join(' '));
            }

            return chunks.join('\n\n') + '\n\n⏱️ **Tómate tu tiempo para leer. ¿Necesitas que repita algo?**';
        }
    }
};

// Función para obtener prompt adaptativo
const getAdaptivePrompt = (condition, context = {}) => {
    const config = adaptivePrompts[condition];
    if (!config) {
        return adaptivePrompts['sindrome-down']; // Default fallback
    }

    return {
        systemPrompt: config.systemPrompt,
        responseStyle: config.responseStyle,
        adaptText: config.adaptText,
        condition: condition
    };
};

// Función para adaptar respuesta según condición
const adaptResponse = (text, condition, userProfile = {}) => {
    const config = adaptivePrompts[condition];
    if (!config || !config.adaptText) {
        return text;
    }

    let adaptedText = config.adaptText(text);

    // Aplicar preferencias adicionales del usuario
    if (userProfile.sensory_friendly) {
        adaptedText = adaptedText.replace(/[🎉🎊✨]/g, '✓'); // Emojis menos estimulantes
    }

    if (userProfile.high_contrast) {
        adaptedText = `**${adaptedText}**`; // Texto en negrita
    }

    return adaptedText;
};

// Métricas de adaptación
const trackAdaptation = (userId, condition, originalText, adaptedText, success = null) => {
    return {
        userId,
        condition,
        timestamp: new Date().toISOString(),
        originalLength: originalText.length,
        adaptedLength: adaptedText.length,
        adaptationRatio: adaptedText.length / originalText.length,
        success: success,
        adaptationsApplied: {
            textSimplification: originalText !== adaptedText,
            visualElements: adaptedText.includes('📋') || adaptedText.includes('🎯'),
            structuralChanges: adaptedText.includes('\n\n'),
            interactiveElements: adaptedText.includes('?')
        }
    };
};

module.exports = {
    adaptivePrompts,
    getAdaptivePrompt,
    adaptResponse,
    trackAdaptation
};