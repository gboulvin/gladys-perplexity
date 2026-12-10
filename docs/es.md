# Perplexity

Respuestas con búsqueda web integrada: noticias, horarios y más.

## Instalación

1. En Gladys, abra **Integraciones** y la tienda de integraciones externas.
2. Busque **Perplexity** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

1. Cree una clave de API en su [cuenta de Perplexity](https://docs.perplexity.ai/).
2. Abra la pestaña **Configuración** de la integración y pegue la clave.
3. Opcionalmente elija los modelos (`sonar` por defecto, `sonar-pro` para respuestas más profundas), la antigüedad de la búsqueda y la temperatura.
4. En los ajustes de IA de Gladys, seleccione **Perplexity** como proveedor de IA.

## Uso

Una vez seleccionada, Perplexity responde a toda solicitud de IA de Gladys (chat, enrutador de intenciones, escenas, resumen semanal) con información reciente de la web, como noticias u horarios. Las fuentes encontradas se listan al final de cada respuesta.

Límites: los modelos Sonar de Perplexity no admiten llamadas a herramientas: responden preguntas, pero no pueden controlar dispositivos ni crear escenas por sí solos.

## Privacidad

Perplexity es un servicio en la nube: sus mensajes y los datos que Gladys adjunta se envían a Perplexity, y el uso de su clave de API lo factura Perplexity. Un proveedor de IA no tiene disparadores, acciones de escena ni widgets.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-perplexity/issues).
