// 📖 NOCHES PARA CRECER · lecturas para antes de dormir, como un librito con narradora.
// Cada lectura se escucha con la voz de la locutora (un solo audio, sigue sonando con la pantalla apagada)
// o se lee en silencio pasando las hojas. {n} es el nombre de la usuaria. El panel /admin/voz lee este bloque.
// Una lectura nueva cada mes: la 4.ª casilla es su fecha de estreno ('2027-01-01'); antes de ese día no aparece.
(() => {
    const LECTURAS_NOCHE = [
        ["Aprender a poner límites sin culpa", "🌙", [
            "Hola, {n}.",
            "Esta noche quiero hablarte de algo que posiblemente te ha robado más tranquilidad de la que imaginas: la costumbre de decir que sí cuando por dentro estás deseando decir que no.",
            "¿Cuántas veces has aceptado hacer algo que no querías, simplemente para evitar que alguien se molestara contigo?",
            "Quizás cambiaste tus planes para resolver los problemas de otra persona. Quizás contestaste una llamada cuando necesitabas descansar. O permitiste un comentario que te lastimó, pero preferiste quedarte callada para no crear una discusión.",
            "Y después, cuando finalmente estuviste sola, te quedaste pensando en todo lo que debiste haber dicho.",
            "¿Sabes qué sucede cuando haces esto constantemente?",
            "Que las personas se acostumbran a tu disponibilidad, mientras tú te acostumbras a ignorar tus propias necesidades.",
            "Y poco a poco comienzas a sentir un cansancio que no se resuelve durmiendo. Porque no siempre estás cansada de hacer cosas. A veces estás cansada de hacer cosas que no deseas hacer.",
            "Poner límites no significa dejar de ser una buena mujer. Significa comprender que tu tiempo, tu energía y tu tranquilidad también tienen valor.",
            "Puedes amar profundamente a alguien y no estar disponible para esa persona en todo momento.",
            "Puedes ayudar sin convertirte en la responsable de resolver todos los problemas ajenos.",
            "Puedes cambiar de opinión, aunque anteriormente hayas aceptado algo.",
            "Y puedes decir que no sin presentar una larga lista de explicaciones para justificar tu decisión.",
            "Ahora bien, quiero que comprendas algo importante.",
            "Cuando comienzas a establecer límites, posiblemente algunas personas se incomoden. Especialmente aquellas que estaban acostumbradas a que siempre cedieras.",
            "Pero la incomodidad de otra persona no significa necesariamente que estés haciendo algo incorrecto.",
            "Imagina que mañana alguien te pide un favor y tú ya tienes tus propios compromisos.",
            "En lugar de reorganizar toda tu vida para complacerle, puedes responder con tranquilidad:",
            "«Hoy no puedo ayudarte. Tengo otros compromisos».",
            "Sin inventar una enfermedad. Sin exagerar tus responsabilidades. Sin sentir que necesitas demostrar que estás suficientemente ocupada para merecer decir que no.",
            "Incluso descansar es un compromiso válido contigo misma.",
            "Y si después de establecer ese límite aparece la culpa, no corras a cambiar tu decisión solamente para dejar de sentirla.",
            "La culpa no siempre significa que has cometido un error. A veces aparece porque estás aprendiendo a actuar de una manera diferente a la que te acostumbraste durante años.",
            "Dale tiempo a esa nueva versión de ti.",
            "Esta noche quiero que pienses en una situación de tu vida en la que necesitas establecer un límite.",
            "No tienes que resolverla ahora.",
            "Simplemente identifica qué estás permitiendo, cómo te hace sentir y qué te gustaría que cambiara.",
            "Pregúntate:",
            "¿Qué estoy sacrificando para mantener contenta a esta persona?",
            "¿Estoy actuando desde el cariño o desde el miedo a decepcionarla?",
            "¿Qué le aconsejaría a una mujer que amo si estuviera viviendo exactamente esta misma situación?",
            "Escucha tus propias respuestas.",
            "Muchas veces tenemos una claridad extraordinaria para aconsejar a los demás, pero nos cuesta aplicar esa misma sabiduría a nuestra propia vida.",
            "Mañana, antes de aceptar algo, regálate unos segundos para pensar.",
            "No respondas por compromiso ni por costumbre.",
            "Pregúntate si realmente puedes, si realmente quieres y si tienes la energía necesaria.",
            "Puedes empezar con una frase muy sencilla:",
            "«Déjame pensarlo y te respondo».",
            "Ese pequeño espacio entre lo que te piden y lo que decides puede ayudarte a recuperar el control de muchas situaciones.",
            "No necesitas transformar todas tus relaciones de un día para otro.",
            "Empieza respetando una decisión propia. Un compromiso contigo. Una necesidad que llevas demasiado tiempo ignorando.",
            "Recuerda que una relación saludable no debería exigir que renuncies constantemente a ti misma para conservarla.",
            "Esta noche descansa con esta enseñanza:",
            "Tu bondad no se mide por la cantidad de veces que te sacrificas.",
            "También puedes ser generosa, amorosa y comprensiva sin dejar de respetarte.",
            "No necesitas desaparecer de tu propia vida para ocupar un lugar en la vida de los demás.",
            "Buenas noches, {n}.",
            "Eres una reina, no lo olvides."]],
        ["Dejar de vivir para la aprobación de los demás", "⭐", [
            "Hola, {n}.",
            "Esta noche quiero hacerte una pregunta que quizás nunca te has detenido a responder.",
            "¿Cuántas decisiones de tu vida has tomado pensando en lo que realmente deseabas y cuántas has tomado pensando en lo que los demás iban a decir de ti?",
            "Piénsalo por un momento.",
            "Quizás alguna vez quisiste cambiar tu manera de vestir, comenzar un negocio, estudiar algo nuevo o tomar una decisión importante. Pero antes de hacerlo, comenzaste a imaginar las opiniones de tu familia, tus amistades o tu pareja.",
            "Y aquello que inicialmente te llenaba de ilusión terminó convirtiéndose en una preocupación.",
            "Lo curioso es que, en ocasiones, ni siquiera necesitamos escuchar una crítica para detenernos. Nos basta con imaginarla.",
            "Nos adelantamos a conversaciones que todavía no han sucedido y renunciamos a oportunidades por opiniones que quizás nadie llegue a expresar.",
            "Así, sin darnos cuenta, comenzamos a pedir permiso para vivir nuestra propia vida.",
            "Pero ¿qué sucede cuando construyes tu felicidad alrededor de la aprobación de los demás?",
            "Que tu satisfacción comienza a depender de algo que no puedes controlar.",
            "Si alguien reconoce tu esfuerzo, te sientes capaz. Si nadie lo reconoce, comienzas a dudar.",
            "Si alguien celebra tus decisiones, avanzas con seguridad. Si alguien las cuestiona, empiezas a preguntarte si estás equivocada.",
            "Y terminas entregándoles a otras personas la autoridad de decidir cuánto vales.",
            "Quiero que esta noche aprendas a distinguir entre escuchar un consejo y necesitar una aprobación.",
            "Escuchar un consejo puede ayudarte a tomar mejores decisiones. Necesitar aprobación puede impedirte tomar cualquier decisión por ti misma.",
            "No todas las personas que te quieren comprenderán tus sueños. Algunas interpretarán tus decisiones desde sus propias experiencias, sus temores y sus limitaciones.",
            "Quizás alguien te diga que es demasiado tarde para comenzar algo nuevo. Pero esa persona no necesariamente conoce tus capacidades, tu determinación ni las razones que te impulsan.",
            "Su opinión puede ser sincera y, aun así, no ser la adecuada para tu vida.",
            "Imagina que llevas meses deseando comenzar un proyecto.",
            "Finalmente reúnes el valor para compartir tu idea con alguien importante para ti. Esperas entusiasmo, pero recibes indiferencia.",
            "Esa noche comienzas a cuestionarlo todo.",
            "¿Será una mala idea? ¿Estaré perdiendo el tiempo? ¿Y si no soy capaz?",
            "Pero detente a pensar.",
            "¿Qué cambió realmente en tu proyecto después de aquella conversación?",
            "Posiblemente nada.",
            "Lo único que cambió fue la confianza que sentías hacia él.",
            "Y eso es precisamente lo que necesitas aprender a proteger: tu capacidad de creer en tus decisiones, incluso cuando otras personas todavía no comprenden tu visión.",
            "No significa que debas ignorar todas las críticas. Significa que debes aprender a evaluarlas sin convertirlas automáticamente en verdades.",
            "Antes de aceptar una opinión, pregúntate si contiene algo útil, si está basada en hechos o si simplemente refleja la perspectiva de quien la expresa.",
            "Toma lo que te ayude a crecer. No tienes que cargar con todo lo demás.",
            "Esta noche quiero que recuerdes algo que hayas dejado de hacer por miedo al qué dirán.",
            "Quizás una oportunidad que rechazaste, una fotografía que nunca publicaste, una conversación que evitaste o un sueño que guardaste en silencio.",
            "Ahora pregúntate:",
            "Si nadie pudiera juzgarme, ¿qué haría diferente?",
            "No necesitas responder en voz alta. Esa respuesta te pertenece.",
            "Mañana intenta hacer algo pequeño sin buscar primero la aprobación de otra persona.",
            "Elige algo porque te gusta. Expresa una opinión con respeto. Avanza en una idea que te ilusiona. Toma una decisión consciente y permítete confiar en ella.",
            "La confianza en ti misma también se construye cuando descubres que puedes tomar decisiones, equivocarte, corregir y continuar sin necesitar que alguien valide cada paso.",
            "Habrá personas que aplaudan tu crecimiento y otras que no lo comprendan.",
            "Pero sería demasiado triste llegar a una etapa de tu vida en la que descubras que cumpliste las expectativas de todos, excepto las tuyas.",
            "Esta noche, antes de dormir, reconoce que tienes derecho a construir una vida que tenga sentido para ti.",
            "No necesitas convertirte en una mujer perfecta ante los ojos de los demás.",
            "Necesitas aprender a ser una mujer cuya propia opinión también cuenta.",
            "Descansa con la tranquilidad de saber que tu valor no aumenta cuando alguien te aplaude ni disminuye cuando alguien deja de hacerlo.",
            "Buenas noches, {n}.",
            "Eres una reina, no lo olvides."]],
        ["Recuperar la confianza en tus propias decisiones", "🕯️", [
            "Hola, {n}.",
            "Esta noche quiero hablarte de una mujer que quizás conozcas muy bien.",
            "Una mujer que antes se atrevía a tomar decisiones, que tenía ilusiones, que hacía planes y que confiaba en su capacidad para salir adelante.",
            "Pero en algún momento de su vida, algo cambió.",
            "Quizás confió en la persona equivocada. Invirtió tiempo y dinero en un proyecto que no funcionó. Permaneció demasiado tiempo en una relación que no le hacía bien. O tomó una decisión cuyas consecuencias fueron mucho más dolorosas de lo que imaginaba.",
            "Desde entonces, cada vez que tiene que decidir algo importante, una pequeña voz aparece en su interior y le pregunta:",
            "¿Y si vuelves a equivocarte?",
            "Quizás esa mujer seas tú.",
            "Y quizás llevas tanto tiempo intentando evitar otro error que has comenzado a desconfiar incluso de tus propias capacidades.",
            "Pero quiero que esta noche comprendas algo.",
            "No puedes juzgar todas tus decisiones del pasado utilizando los conocimientos que tienes en el presente.",
            "Aquella mujer que tomó esas decisiones tenía otras circunstancias, otras necesidades, otras experiencias y una manera diferente de comprender la vida.",
            "Hoy puedes ver cosas que antes no veías, precisamente porque has vivido y aprendido.",
            "Entonces, ¿por qué sigues castigando a aquella versión de ti por no saber lo que sabes ahora?",
            "Imagina que una amiga te cuenta que dedicó varios años a un proyecto que finalmente no funcionó.",
            "Seguramente no le dirías que es incapaz, que perdió su oportunidad o que nunca debería volver a intentarlo.",
            "Probablemente le recordarías todo lo que aprendió, las habilidades que desarrolló y las posibilidades que todavía tiene por delante.",
            "¿Por qué te cuesta tanto ofrecerte esa misma comprensión?",
            "A veces confundimos una decisión que tuvo un mal resultado con nuestra incapacidad para decidir.",
            "Y son dos cosas completamente diferentes.",
            "Puedes tomar una decisión razonable y obtener un resultado inesperado. Porque no todas las circunstancias dependen de ti.",
            "También puedes reconocer que cometiste un error sin convertir ese error en una descripción de quién eres.",
            "Quiero enseñarte una manera diferente de tomar decisiones.",
            "Cuando tengas que elegir algo importante, en lugar de preguntarte constantemente si saldrá bien, hazte tres preguntas.",
            "Primero: ¿qué información tengo para tomar esta decisión?",
            "Segundo: ¿esta decisión está alineada con la vida que quiero construir?",
            "Y tercero: si las cosas no salen como espero, ¿qué alternativas tendría?",
            "Estas preguntas te permiten decidir desde la conciencia, en lugar de hacerlo desde el miedo o la impulsividad.",
            "No necesitas conocer cada detalle del futuro. Necesitas aprender a evaluar tus posibilidades y confiar en tu capacidad para responder ante las circunstancias.",
            "Porque la verdadera seguridad personal no consiste en controlar todo lo que pueda suceder.",
            "Consiste en saber que puedes adaptarte, buscar soluciones y cambiar de dirección cuando sea necesario.",
            "Hay otro hábito que quizás esté debilitando tu confianza sin que te des cuenta.",
            "Es revisar constantemente una decisión después de haberla tomado.",
            "Decides algo y, cinco minutos después, comienzas a imaginar todas las razones por las que quizás debiste elegir otra cosa.",
            "Consultas nuevamente a otras personas. Comparas posibilidades. Repasas conversaciones. Y terminas agotada por una decisión que ya habías tomado.",
            "Aprender a confiar en ti también significa darle espacio a tus decisiones para que se desarrollen antes de cuestionarlas nuevamente.",
            "Eso no significa ser inflexible. Si aparece información nueva, puedes reconsiderar tu elección.",
            "Pero no necesitas cambiar de dirección cada vez que aparece una duda.",
            "Esta noche quiero proponerte un pequeño ejercicio.",
            "Recuerda tres situaciones difíciles que hayas logrado superar.",
            "No tienen que ser grandes acontecimientos.",
            "Quizás resolviste un problema económico, aprendiste algo que inicialmente parecía imposible, comenzaste de nuevo en un lugar desconocido o encontraste una solución cuando nadie podía ayudarte.",
            "Recuerda cómo te sentías antes de resolver aquellas situaciones.",
            "Posiblemente también tenías miedo. Posiblemente tampoco sabías exactamente qué hacer.",
            "Y, sin embargo, encontraste una manera de continuar.",
            "Esas experiencias son evidencias de tus capacidades.",
            "No son promesas ni palabras bonitas. Son acontecimientos reales de tu propia historia.",
            "Cuando dudes de ti, recuerda también las veces que encontraste soluciones, no solamente aquellas en las que te equivocaste.",
            "Mañana comienza a practicar la confianza en pequeñas decisiones cotidianas.",
            "Elige algo sin consultar innecesariamente a otras personas. Organiza tu tiempo según tus prioridades. Cumple un compromiso que hayas establecido contigo misma.",
            "Y cuando termines el día, reconoce aquellas decisiones que tomaste con conciencia y responsabilidad.",
            "Así comenzarás a construir una relación diferente contigo.",
            "Una relación en la que tu palabra tenga valor, tus decisiones merezcan respeto y tus errores puedan convertirse en aprendizajes, en lugar de condenas.",
            "Esta noche no necesitas resolver tu futuro.",
            "Tampoco necesitas tener todas las respuestas.",
            "Solamente quiero que recuerdes que la mujer que eres hoy tiene conocimientos, experiencias y recursos que aquella mujer del pasado todavía no tenía.",
            "Permítete utilizar todo lo que has aprendido.",
            "No dejes que una antigua decepción decida por ti durante el resto de tu vida.",
            "Todavía tienes oportunidades por descubrir, decisiones por tomar y capítulos por escribir.",
            "Y mereces vivirlos sin pedirle permiso a tus errores del pasado.",
            "Descansa, hermosa.",
            "Mañana tendrás otra oportunidad para demostrarte que puedes confiar en ti.",
            "Buenas noches, {n}.",
            "Eres una reina, no lo olvides."]],
        ["El arte de comenzar de nuevo", "🌅", [
            "Hola, {n}.",
            "Hay momentos en la vida en los que miramos a nuestro alrededor y descubrimos que aquello que durante años imaginamos para nuestro futuro ya no existe de la misma manera.",
            "Los hijos crecen. Las relaciones cambian. Los negocios terminan. Las amistades toman caminos diferentes. Y hasta nuestros propios sueños dejan de parecernos tan importantes como antes.",
            "Entonces llega una pregunta que puede resultar incómoda:",
            "¿Y ahora qué hago con mi vida?",
            "Quizás has llegado a una edad en la que pensabas que tendrías todo resuelto. Imaginabas cierta estabilidad económica, una relación duradera, una carrera consolidada o simplemente la tranquilidad de sentir que estabas exactamente donde querías estar.",
            "Pero la vida no siempre respeta nuestros calendarios.",
            "Y encontrarte en un lugar diferente al que imaginaste no significa que hayas fracasado.",
            "A veces, lo más difícil de comenzar de nuevo no es construir algo diferente, sino despedirnos de la vida que pensábamos que tendríamos.",
            "Porque también existe un duelo por los sueños que no se cumplieron, por los años que dedicamos a algo que terminó y por las versiones de nosotras mismas que ya no existen.",
            "Permítete reconocer esa pérdida sin convertirla en una sentencia sobre tu futuro.",
            "Imagina a una mujer de cuarenta y ocho años que durante gran parte de su vida se dedicó a cuidar de su familia.",
            "Conoce los gustos de todos, recuerda sus compromisos, organiza sus celebraciones y sabe identificar cuándo alguien necesita ayuda.",
            "Sin embargo, cuando alguien le pregunta qué le gustaría hacer exclusivamente para ella, no sabe qué responder.",
            "No porque carezca de sueños, sino porque durante demasiado tiempo dejó de preguntarse cuáles eran.",
            "Un día decide aprender algo nuevo. Se inscribe en un curso, comienza a desarrollar una habilidad y descubre una parte de sí misma que llevaba años sin explorar.",
            "Al principio se siente insegura. Se compara con personas más jóvenes y piensa que quizás comenzó demasiado tarde.",
            "Pero con el tiempo descubre algo extraordinario.",
            "Su edad no le impide aprender. Su experiencia le permite comprender muchas cosas desde una perspectiva diferente.",
            "Tiene paciencia, conoce sus prioridades y sabe cuánto esfuerzo está dispuesta a dedicarle a aquello que realmente le importa.",
            "No está comenzando desde cero.",
            "Está comenzando desde todo lo que ha vivido.",
            "Y esa es una diferencia que quiero que recuerdes.",
            "Cuando decides comenzar de nuevo, no desaparecen tus conocimientos, tus habilidades ni las experiencias que has acumulado.",
            "Todo eso viaja contigo.",
            "Incluso aquellas etapas que consideras equivocadas pueden haberte enseñado a reconocer oportunidades, identificar comportamientos, administrar tus recursos o comprender mejor lo que necesitas.",
            "Sin embargo, existe una trampa que puede mantenerte durante años en un lugar donde ya no deseas estar.",
            "Es pensar que, porque has invertido mucho tiempo en algo, necesariamente debes continuar.",
            "Quizás llevas diez años trabajando en algo que ya no te satisface. Quizás has dedicado años a perseguir un objetivo que dejó de representar tus verdaderos deseos.",
            "Y te dices que abandonarlo sería desperdiciar todo ese tiempo.",
            "Pero pregúntate:",
            "¿Continuar otros diez años en una dirección que ya no deseas recuperará los diez anteriores?",
            "El tiempo que has invertido merece ser reconocido, pero no tiene por qué determinar todas tus decisiones futuras.",
            "Puedes agradecer lo que una etapa te enseñó y reconocer que ha llegado el momento de transformarla.",
            "Cambiar de dirección no siempre significa rendirse.",
            "En ocasiones, significa que finalmente has comprendido hacia dónde quieres ir.",
            "También quiero hablarte de la comparación.",
            "Cuando comienzas algo nuevo, es fácil mirar a quienes llevan años haciéndolo y sentir que estás demasiado atrasada.",
            "Observas sus resultados, sus conocimientos, su seguridad y sus logros.",
            "Pero estás comparando tus primeras páginas con capítulos que otras personas llevan años escribiendo.",
            "Esa comparación no te proporciona una medida justa de tus capacidades.",
            "Si deseas aprender algo nuevo, concéntrate en cuánto sabes hoy en comparación con lo que sabías ayer.",
            "Si deseas reconstruir tu economía, reconoce cada decisión que mejora tu situación.",
            "Si deseas recuperar tu independencia, celebra cada paso que te permite depender un poco más de tus propias capacidades.",
            "El progreso no siempre llega acompañado de grandes acontecimientos.",
            "Muchas veces ocurre en silencio, mientras aprendes, organizas tus ideas, corriges errores y desarrollas habilidades que todavía nadie conoce.",
            "Ahora quiero proponerte un ejercicio.",
            "Mañana, cuando abras tu diario, divide una página en tres partes.",
            "En la primera, escribe: «Lo que ya no quiero continuar».",
            "Sé sincera. Identifica hábitos, compromisos, expectativas o situaciones que ya no representan la vida que deseas.",
            "En la segunda parte, escribe: «Lo que me llevo de mi historia».",
            "Anota tus conocimientos, tus fortalezas, las habilidades que has desarrollado y las enseñanzas que has obtenido de tus experiencias.",
            "Y en la tercera parte, escribe: «Lo que quiero construir».",
            "No escribas lo que otras personas esperan de ti. Tampoco lo que crees que deberías haber conseguido a tu edad.",
            "Escribe aquello que genuinamente te gustaría experimentar, aprender, alcanzar o transformar.",
            "Después, elige una sola acción concreta que puedas realizar durante los próximos siete días.",
            "No necesitas renunciar a tu trabajo, cambiar toda tu vida ni tomar decisiones precipitadas.",
            "Puedes investigar una oportunidad, comenzar a estudiar, organizar tus finanzas, retomar una actividad que disfrutabas o dedicar una hora a desarrollar una idea propia.",
            "Lo importante es que esa acción represente un movimiento consciente hacia la vida que deseas.",
            "Porque comenzar de nuevo no es un acontecimiento que sucede de repente.",
            "Es una sucesión de decisiones que, con el tiempo, transforma tu realidad.",
            "Quizás todavía sientas tristeza por algunas oportunidades que no aprovechaste.",
            "Pero procura que el arrepentimiento por el pasado no te impida reconocer las oportunidades del presente.",
            "No puedes regresar a los treinta años con los conocimientos que tienes hoy.",
            "Pero sí puedes utilizar esos conocimientos para construir los próximos años de tu vida.",
            "Y eso tiene un valor inmenso.",
            "Esta noche quiero que dejes de preguntarte cuánto tiempo has perdido y comiences a preguntarte qué deseas hacer con el tiempo que tienes por delante.",
            "Todavía puedes descubrir talentos que desconocías.",
            "Todavía puedes desarrollar nuevas habilidades, crear recuerdos, conocer personas y alcanzar objetivos que antes parecían imposibles.",
            "No tienes que convertirte en la mujer que soñabas ser hace veinte años.",
            "Tienes derecho a descubrir quién deseas ser ahora.",
            "Tu historia no necesita terminar de la misma manera en que comenzó.",
            "Y si algún día miras hacia atrás, deseo que puedas reconocer este momento como aquella etapa en la que decidiste dejar de vivir pendiente de lo que pudo haber sido y comenzaste a construir lo que todavía podía ser.",
            "Descansa, hermosa.",
            "No necesitas tener toda tu vida resuelta para comenzar a transformarla.",
            "Sueña bonito, {n}."], "2027-01-01"],
        ["Reconocer tu propio valor", "💎", [
            "Hola, {n}.",
            "Esta noche quiero que imagines que alguien te entrega una hoja en blanco y te pide que describas quién eres, pero con una condición.",
            "No puedes mencionar tu profesión, tu estado civil, tus hijos, tus propiedades, tu apariencia física ni cuánto dinero tienes.",
            "¿Qué escribirías?",
            "Tómate un momento.",
            "Puede parecer una pregunta sencilla, pero muchas mujeres descubren que les resulta difícil responderla.",
            "Hemos aprendido a presentarnos ante el mundo a través de nuestras responsabilidades, nuestros logros y las personas que forman parte de nuestra vida.",
            "Soy madre. Soy esposa. Soy empresaria. Soy trabajadora.",
            "Pero cuando desaparecen esos títulos, ¿qué queda?",
            "Quedas tú.",
            "Una mujer con pensamientos propios, sentimientos, capacidades, deseos, principios y una historia que merece ser reconocida.",
            "Durante muchos años, quizás has medido tu valor por lo que eres capaz de hacer por los demás.",
            "Si resuelves problemas, te sientes útil. Si produces dinero, te sientes importante. Si alguien te necesita, sientes que ocupas un lugar significativo en su vida.",
            "Pero ¿qué sucede cuando atraviesas una etapa en la que no puedes producir tanto, cuando nadie necesita tu ayuda o cuando tus esfuerzos no generan los resultados que esperabas?",
            "¿Dejas de ser valiosa?",
            "Por supuesto que no.",
            "Sin embargo, comprenderlo intelectualmente y sentirlo verdaderamente son dos cosas diferentes.",
            "Imagina a una mujer que decide comenzar un pequeño negocio.",
            "Dedica semanas a preparar sus productos, aprende nuevas habilidades, organiza sus ideas y finalmente comienza a vender.",
            "Pasan los días y apenas recibe pedidos.",
            "En lugar de analizar su estrategia comercial, comienza a cuestionar su capacidad.",
            "Piensa que quizás no tiene talento, que otras mujeres son mejores que ella o que nunca conseguirá alcanzar sus objetivos.",
            "Pero está cometiendo un error de interpretación.",
            "Está utilizando los resultados de su negocio para determinar su valor como persona.",
            "Un producto puede necesitar mejoras. Una estrategia puede estar equivocada. Un negocio puede atravesar dificultades.",
            "Pero ninguna de esas circunstancias define el valor de la mujer que está detrás de él.",
            "Aprender a separar quién eres de los resultados que obtienes es una de las habilidades emocionales más importantes que puedes desarrollar.",
            "Porque habrá días en los que conseguirás grandes cosas y otros en los que apenas tendrás energía para cumplir con tus responsabilidades.",
            "Si tu autoestima depende exclusivamente de tus resultados, vivirás emocionalmente atrapada entre la satisfacción y la decepción.",
            "También existe otra manera silenciosa de disminuir nuestro propio valor.",
            "Es restarle importancia a todo lo que hacemos bien.",
            "Cuando alguien reconoce tu talento, respondes que no es para tanto.",
            "Cuando consigues algo importante, dices que cualquiera podría hacerlo.",
            "Cuando recibes un cumplido, inmediatamente encuentras una razón para rechazarlo.",
            "Pero cuando cometes un error, lo analizas durante horas.",
            "Observa esa diferencia.",
            "Tus errores reciben toda tu atención, mientras que tus capacidades apenas reciben unos segundos de reconocimiento.",
            "¿Cómo puedes construir una imagen equilibrada de ti misma si solamente prestas atención a aquello que consideras negativo?",
            "Reconocer tus cualidades no es arrogancia.",
            "La arrogancia consiste en necesitar sentirte superior a los demás.",
            "La autoestima saludable consiste en reconocer tus capacidades sin necesitar disminuir las de nadie.",
            "Puedes sentirte orgullosa de lo que sabes hacer y, al mismo tiempo, reconocer que todavía tienes mucho por aprender.",
            "Puedes admirar la belleza de otra mujer sin cuestionar la tuya.",
            "Puedes celebrar el éxito de alguien sin interpretar que su éxito representa tu fracaso.",
            "El valor de otra persona no reduce el tuyo.",
            "Quiero que también reflexiones sobre la relación que tienes con tu imagen física.",
            "Con el paso de los años, nuestro cuerpo cambia. Aparecen nuevas líneas en el rostro, cambia nuestra figura y quizás dejamos de parecernos a aquella mujer que vemos en las fotografías antiguas.",
            "Pero sería injusto reducir toda una vida de experiencias, conocimientos y crecimiento a los cambios que observamos frente a un espejo.",
            "Cuidar tu apariencia, arreglarte y disfrutar de tu feminidad son formas maravillosas de expresarte.",
            "Sin embargo, procura que ese cuidado nazca del cariño que sientes por ti y no de la necesidad de corregir constantemente aquello que consideras insuficiente.",
            "Tu cuerpo merece cuidado en todas sus etapas, no solamente cuando cumple con tus expectativas.",
            "Esta noche quiero enseñarte un ejercicio que puedes realizar mañana en tu diario.",
            "Escribe como título: «Reconozco mi valor».",
            "Después, identifica cinco cualidades tuyas que no estén relacionadas con tu apariencia, tu dinero ni tus posesiones.",
            "Pero no quiero que escribas palabras solamente porque suenan bonitas.",
            "Quiero que encuentres evidencias.",
            "Si escribes que eres perseverante, recuerda una situación en la que continuaste a pesar de las dificultades.",
            "Si escribes que eres creativa, identifica algo que hayas construido utilizando tus propias ideas.",
            "Si escribes que eres valiente, recuerda una ocasión en la que actuaste a pesar del miedo.",
            "Si escribes que eres generosa, piensa en algún momento en el que ofreciste ayuda desde el cariño.",
            "Cada cualidad debe estar acompañada de una experiencia de tu propia vida.",
            "Este ejercicio te ayudará a construir una percepción de ti misma basada en hechos, no únicamente en afirmaciones.",
            "Y durante los próximos días, presta atención a la manera en que hablas de ti.",
            "Cuando algo no te salga bien, en lugar de decir «soy un desastre», reconoce exactamente lo que ocurrió.",
            "«Cometí un error».",
            "«Necesito aprender más sobre esto».",
            "«Esta vez no obtuve el resultado que esperaba».",
            "Parece un cambio pequeño, pero existe una diferencia enorme entre describir una dificultad y convertirla en tu identidad.",
            "No eres cada error que cometes.",
            "Tampoco eres únicamente cada éxito que consigues.",
            "Eres una persona que está aprendiendo, evolucionando y desarrollando nuevas capacidades.",
            "Quizás durante años has esperado que alguien reconozca todo lo que haces, que valore tus esfuerzos o que finalmente comprenda cuánto has entregado.",
            "Es natural desear ese reconocimiento.",
            "Pero mientras esperas recibirlo de los demás, no olvides ofrecértelo tú.",
            "No permitas que la falta de reconocimiento externo te impida apreciar tu propia historia.",
            "Esta noche, cuando cierres los ojos, recuerda que no tienes que conseguir otro logro para merecer respeto.",
            "No necesitas alcanzar determinada edad, tener determinada figura, ganar determinada cantidad de dinero ni demostrar constantemente que eres indispensable.",
            "Puedes tener ambiciones, trabajar por tus sueños y desear una vida mejor sin considerar que tu versión actual carece de valor.",
            "Crecer no significa convertirte en alguien que finalmente merezca ser amada.",
            "Significa aprender a cuidar, respetar y desarrollar a la mujer que ya eres.",
            "Y quizás uno de los mayores logros de tu vida sea llegar a un momento en el que puedas mirarte con admiración, no porque todo te haya salido bien, sino porque has aprendido a reconocer quién eres, incluso cuando las circunstancias no son perfectas.",
            "Descansa, hermosa.",
            "Mañana tendrás nuevas oportunidades para crecer, pero esta noche no tienes nada que demostrar.",
            "Que tengas una linda noche, {n}."], "2027-02-01"],
        ["Superar el miedo al cambio", "🦋", [
            "Hola, {n}.",
            "¿Alguna vez has sentido que necesitas cambiar algo en tu vida, pero cada vez que estás a punto de hacerlo encuentras una razón para permanecer exactamente donde estás?",
            "Te dices que necesitas estar mejor preparada, que las circunstancias todavía no son las adecuadas o que debes esperar hasta sentirte completamente segura.",
            "Y mientras esperas, pasan los meses. A veces, incluso los años.",
            "Lo interesante del miedo al cambio es que no siempre se presenta como miedo.",
            "En ocasiones se disfraza de prudencia, de perfeccionismo, de exceso de preparación o de una necesidad constante de tenerlo todo bajo control.",
            "Puedes pasar meses investigando una oportunidad sin atreverte a dar el primer paso. Puedes tener suficientes conocimientos para comenzar algo y seguir convenciéndote de que necesitas aprender un poco más.",
            "Prepararte es importante. Pero también necesitas reconocer cuándo la preparación se ha convertido en una manera de evitar aquello que te produce incertidumbre.",
            "Imagina a una mujer que lleva quince años trabajando en el mismo lugar.",
            "Conoce perfectamente sus responsabilidades, sabe cuánto dinero recibirá cada mes y puede anticipar prácticamente todo lo que sucederá durante su jornada.",
            "Sin embargo, hace tiempo que dejó de sentirse satisfecha.",
            "Tiene otras aspiraciones. Le gustaría desarrollar sus talentos, aprender nuevas habilidades y explorar oportunidades que le permitan mejorar su calidad de vida.",
            "Pero cada vez que considera hacerlo, aparece una preocupación.",
            "¿Y si pierdo la estabilidad que tengo?",
            "Esa preocupación es válida. Cambiar implica riesgos que merecen ser evaluados.",
            "Sin embargo, esta mujer lleva años analizando los riesgos de cambiar sin detenerse a considerar los riesgos de permanecer igual.",
            "¿Qué sucederá si dentro de cinco años continúa sintiéndose exactamente como ahora?",
            "¿Qué oportunidades podría perder si nunca explora sus capacidades?",
            "¿Cuánto le está costando emocionalmente mantener una situación que ya no la satisface?",
            "Permanecer en un lugar conocido también tiene consecuencias.",
            "Y aprender a reconocerlas puede ayudarte a tomar decisiones más equilibradas.",
            "Nuestro cerebro suele sentirse más cómodo con aquello que puede anticipar. Incluso cuando una situación conocida no nos hace felices, sabemos cómo desenvolvernos dentro de ella.",
            "Lo desconocido, en cambio, nos obliga a aprender, adaptarnos y aceptar que no tenemos todas las respuestas.",
            "Por eso, a veces confundimos lo familiar con lo seguro.",
            "Pero conocer perfectamente una situación no significa necesariamente que sea la mejor para nosotras.",
            "Quiero enseñarte a distinguir entre dos tipos de miedo.",
            "El miedo que te advierte de un peligro concreto y el miedo que aparece simplemente porque estás entrando en un territorio desconocido.",
            "El primero necesita atención, información y medidas de protección.",
            "El segundo necesita experiencias que te permitan descubrir de qué eres capaz.",
            "Supongamos que deseas comenzar un negocio.",
            "Si tu preocupación es invertir dinero que necesitas para pagar tus responsabilidades, existe un riesgo concreto que debes evaluar. Puedes establecer un presupuesto, investigar el mercado y comenzar con una inversión pequeña.",
            "Pero si tu preocupación es que nunca has tenido un negocio y no sabes cómo te sentirás al presentarte como empresaria, estás enfrentando la incomodidad de asumir una identidad nueva.",
            "Esa incomodidad difícilmente desaparecerá únicamente pensando.",
            "Necesitas comenzar a experimentar esa nueva realidad de manera gradual.",
            "Hay algo que muchas personas esperan antes de realizar un cambio importante: sentirse valientes.",
            "Pero la valentía no siempre aparece antes de actuar.",
            "Muchas veces se desarrolla después de comprobar que podemos afrontar situaciones que anteriormente nos parecían difíciles.",
            "Recuerda la primera vez que aprendiste a conducir, utilizaste una herramienta desconocida o comenzaste un trabajo nuevo.",
            "Probablemente necesitabas concentrarte en cada movimiento. Tenías dudas y cometías errores.",
            "Con la práctica, aquello que inicialmente te parecía complicado comenzó a formar parte de tu vida cotidiana.",
            "No fue necesario eliminar completamente el miedo para aprender.",
            "Fue necesario permitirte practicar.",
            "También quiero que comprendas que cambiar no significa destruir todo lo que has construido.",
            "Puedes conservar aquello que funciona mientras desarrollas nuevas posibilidades.",
            "Puedes aprender una profesión sin abandonar inmediatamente tu empleo.",
            "Puedes transformar tus hábitos sin modificar toda tu rutina en una semana.",
            "Puedes descubrir nuevos intereses sin renunciar a las cosas que siempre has disfrutado.",
            "El crecimiento personal no exige que vivas tomando decisiones radicales.",
            "Exige que aprendas a reconocer cuándo una transformación es necesaria y encuentres una manera responsable de realizarla.",
            "Esta noche quiero proponerte un ejercicio que puedes realizar mañana en tu diario.",
            "Escribe el nombre de un cambio que llevas tiempo deseando hacer.",
            "Debajo, responde cuatro preguntas.",
            "¿Qué deseo conseguir con este cambio?",
            "¿Qué es exactamente lo que temo que suceda?",
            "¿Qué puedo hacer para reducir los riesgos reales?",
            "¿Cuál sería el paso más pequeño que me permitiría comenzar a explorar esta posibilidad?",
            "Sé específica.",
            "No escribas solamente que tienes miedo de fracasar. Define qué significaría fracasar para ti.",
            "¿Perder dinero? ¿Sentirte avergonzada? ¿Descubrir que necesitas aprender más? ¿Tener que modificar tus planes?",
            "Cuando identificas aquello que verdaderamente te preocupa, puedes comenzar a buscar soluciones concretas.",
            "El miedo deja de ser una preocupación enorme e indefinida y comienza a convertirse en una serie de situaciones que puedes evaluar.",
            "Y quizás descubras que no necesitas cambiar toda tu vida de inmediato.",
            "Solamente necesitas dejar de permanecer inmóvil frente a una posibilidad que merece ser explorada.",
            "También habrá cambios que no elegirás.",
            "Situaciones inesperadas que modificarán tus planes y te obligarán a reorganizar tu vida.",
            "En esos momentos, recuerda que adaptarte no significa estar de acuerdo con todo lo que sucede.",
            "Significa reconocer las circunstancias y descubrir qué decisiones todavía están en tus manos.",
            "No siempre podrás elegir lo que ocurre, pero puedes trabajar en la manera en que respondes.",
            "Esta noche quiero que reflexiones sobre cuántas versiones diferentes de ti han existido a lo largo de tu vida.",
            "La mujer que eras hace diez años posiblemente tenía preocupaciones, conocimientos y aspiraciones muy diferentes a las que tienes hoy.",
            "Has cambiado muchas veces, incluso sin proponértelo.",
            "Has aprendido cosas que antes desconocías. Has superado situaciones que alguna vez parecían demasiado difíciles. Has desarrollado capacidades que ni siquiera imaginabas tener.",
            "Tu propia historia demuestra que tienes la capacidad de adaptarte.",
            "No permitas que el miedo te convenza de que la única vida que puedes manejar es aquella que ya conoces.",
            "Todavía existen experiencias que podrían enriquecer tu historia, habilidades que podrías desarrollar y oportunidades que merecen ser consideradas.",
            "No necesitas lanzarte hacia lo desconocido sin preparación.",
            "Pero tampoco necesitas permanecer toda tu vida detrás de una puerta esperando que desaparezca el miedo para abrirla.",
            "Prepárate. Evalúa tus posibilidades. Protege aquello que realmente importa.",
            "Y cuando encuentres una oportunidad que tenga sentido para ti, permítete avanzar, aunque todavía sientas cierta incertidumbre.",
            "Porque una vida construida exclusivamente alrededor de evitar riesgos también puede terminar alejándote de aquello que deseas experimentar.",
            "Descansa, hermosa.",
            "Que el miedo sea una señal para prepararte mejor, no una orden permanente de permanecer donde estás.",
            "Dulces sueños, {n}."], "2027-03-01"],
        ["Perdonarte a ti misma", "🌸", [
            "Hola, {n}.",
            "Esta noche quiero hablarte de una conversación que posiblemente llevas años teniendo contigo misma, casi siempre en voz baja y casi siempre a la misma hora: cuando el día termina y todo se queda en silencio.",
            "Es esa voz que te recuerda lo que hiciste mal. Lo que dijiste en un mal momento. La decisión que hoy no volverías a tomar. La oportunidad que dejaste pasar.",
            "¿Te has dado cuenta de que a otras personas les perdonas con mucha más facilidad de la que te perdonas a ti?",
            "A una amiga que se equivocó le dirías: «Hiciste lo que pudiste con lo que sabías en ese momento».",
            "Pero cuando se trata de ti, la sentencia es mucho más dura.",
            "Te exiges haber sabido antes lo que solamente la vida te enseñó después.",
            "Y eso no es justo contigo.",
            "La mujer que tomó aquella decisión no tenía la información que tú tienes hoy. No tenía la experiencia, la claridad ni la fuerza que fuiste construyendo precisamente a partir de lo que vivió.",
            "Juzgarla con los ojos de hoy es como reprocharle a una semilla no haber sido flor.",
            "Perdonarte no significa decir que lo que pasó no importó.",
            "Tampoco significa olvidar, ni justificar todo lo que hiciste.",
            "Significa dejar de castigarte una y otra vez por algo que ya no puedes cambiar, para poder usar esa energía en lo que sí puedes construir.",
            "Porque la culpa tiene una función: avisarte de que algo no estuvo bien, para que aprendas y, si es posible, repares.",
            "Pero cuando la culpa se queda a vivir contigo durante años, deja de enseñarte y empieza a quitarte la paz.",
            "Esta noche te invito a hacer algo sencillo.",
            "Piensa en una situación por la que todavía te reprochas. No tiene que ser la más grande. Puede ser una pequeña.",
            "Ahora imagina a la mujer que eras en ese momento. Mírala con calma. ¿Qué estaba sintiendo? ¿Qué miedo tenía? ¿Qué necesitaba y nadie le dio?",
            "Quizás estaba cansada. Quizás tenía miedo de quedarse sola. Quizás estaba tratando de sobrevivir con lo poco que tenía.",
            "Y ahora, si puedes, dile en tu mente:",
            "«Te entiendo. Hiciste lo que pudiste. Ya aprendí. Ya no tienes que cargar con esto sola».",
            "Quizás no lo sientas completamente la primera vez. El perdón hacia una misma no suele llegar de golpe. Llega poco a poco, como la luz de la mañana.",
            "Y si hay algo que todavía puedes reparar, como pedir una disculpa o cambiar una costumbre, hazlo cuando estés lista. Reparar también es una forma de perdonarte.",
            "Pero si no hay nada más que hacer, entonces lo único que queda es soltar.",
            "No le debes a nadie una vida entera de castigo por un error que ya entendiste.",
            "Tú también mereces la compasión que tan fácilmente le das a los demás.",
            "Descansa, hermosa.",
            "Que esta noche duermas un poquito más liviana, sin esa carga que ya cumpliste de sobra.",
            "Que descanses, {n}."], "2027-04-01"],
        ["Cuidarte mientras cuidas a otros", "🌷", [
            "Hola, {n}.",
            "Este mes se habla mucho de las madres, de las mujeres que cuidan, que sostienen, que siempre están.",
            "Y quizás tú eres una de ellas. Madre, hija, hermana, abuela, tía, amiga. La que se acuerda de todo, la que resuelve, la que pregunta cómo están los demás.",
            "Esta noche quiero hacerte una pregunta que tal vez nadie te hace con frecuencia:",
            "¿Y a ti quién te cuida?",
            "Muchas mujeres aprendimos desde pequeñas que una buena mujer es la que se olvida de sí misma.",
            "La que come de última. La que descansa cuando todos ya están bien. La que deja sus sueños para después, para cuando los demás ya no la necesiten.",
            "Pero ese «después» casi nunca llega.",
            "Y un día te miras al espejo y no reconoces a la mujer cansada que te devuelve la mirada.",
            "Quiero que sepas algo importante: cuidarte no es egoísmo.",
            "Es lo que te permite seguir cuidando sin vaciarte por completo.",
            "Nadie puede dar agua de un vaso vacío. Y tú llevas mucho tiempo sirviendo a otros de un vaso que casi nunca vuelves a llenar.",
            "Cuidarte no tiene que ser algo grande ni costoso.",
            "A veces es tomarte el café caliente, sentada, sin hacer nada más.",
            "Es ir al médico cuando lo necesitas, en lugar de dejarlo para cuando tengas tiempo.",
            "Es decir: «Hoy necesito una hora para mí», y tomarla sin pedir perdón.",
            "Es pedir ayuda, aunque estés acostumbrada a poder con todo.",
            "Y también es permitir que los demás aprendan a hacer algunas cosas sin ti.",
            "Porque cuando lo haces todo, sin querer les enseñas que tú no necesitas nada.",
            "Las personas que te quieren de verdad no desean verte agotada. Desean verte bien.",
            "Y si alguna persona solamente te valora por todo lo que haces por ella, quizás es momento de preguntarte si ese amor es tan recíproco como mereces.",
            "Esta noche te propongo un pequeño compromiso.",
            "Mañana haz una sola cosa solamente para ti. Una sola. Puede durar diez minutos.",
            "Una caminata. Un baño largo. Una canción que te guste. Un libro. Una siesta. Un rato de silencio.",
            "Y mientras la haces, recuérdate que también eres una persona que merece ser cuidada.",
            "No después. No cuando todo esté resuelto. Ahora.",
            "Gracias por todo lo que das, todos los días, aunque muchas veces nadie lo vea.",
            "Hoy te toca recibir un poquito de ese cariño. Y empieza por ti.",
            "Descansa, hermosa.",
            "Esta noche no tienes que cuidar de nadie más. Solamente de ti.",
            "Hasta mañana, {n}."], "2027-05-01"],
        ["Aprender a recibir", "🎁", [
            "Hola, {n}.",
            "Esta noche quiero hablarte de algo que a muchas mujeres nos cuesta más de lo que parece: recibir.",
            "Recibir un halago. Recibir ayuda. Recibir un regalo, una atención, un abrazo largo.",
            "Piensa en la última vez que alguien te dijo «qué bonita te ves hoy».",
            "¿Qué respondiste?",
            "Quizás dijiste «ay, no, si estoy toda despeinada». O «esta blusa es viejísima». O cambiaste el tema lo más rápido que pudiste.",
            "Y cuando alguien te ofrece ayuda, ¿cuántas veces dices «no te preocupes, yo puedo», aunque por dentro estés agotada?",
            "Muchas aprendimos que dar es una virtud, pero que recibir es casi un abuso. Que pedir es molestar. Que aceptar algo nos deja en deuda.",
            "Y así vamos por la vida dando mucho y dejando entrar muy poco.",
            "Pero el cariño es como el agua: necesita circular. Si solamente sale y nunca entra, tarde o temprano te quedas seca.",
            "Cuando rechazas un halago, sin querer le dices a la otra persona que está equivocada. Que lo que ve en ti no es verdad.",
            "Y cuando rechazas una ayuda, a veces le quitas a alguien que te quiere la alegría de hacer algo por ti.",
            "Recuerda lo bien que te sientes tú cuando ayudas a alguien que quieres. Los demás también merecen sentir eso contigo.",
            "Recibir no te hace débil. Te hace humana.",
            "Y no te hace menos independiente. Te hace parte de una red de personas que se cuidan entre sí.",
            "Esta noche te propongo practicar algo muy sencillo.",
            "La próxima vez que alguien te diga algo bonito, no lo corrijas, no lo expliques, no lo devuelvas de inmediato.",
            "Solamente sonríe y di: «Gracias».",
            "Al principio se va a sentir raro. Quizás hasta incómodo. Es normal. Es un músculo que no has usado mucho.",
            "Y la próxima vez que alguien te ofrezca ayuda y la necesites, prueba a decir: «Sí, gracias, me vendría muy bien».",
            "Sin dar diez explicaciones. Sin sentir que ahora debes algo.",
            "También puedes practicar recibiendo de ti misma.",
            "Recibe el descanso que te das sin sentir culpa. Recibe tus propios logros sin decir «no es para tanto». Recibe tu cuerpo, tu historia y tu presente sin pedirles que sean otra cosa.",
            "Porque una mujer que sabe recibir no está pidiendo de más.",
            "Está dejando entrar lo que la vida, y la gente que la quiere, desean darle.",
            "Descansa, hermosa.",
            "Abre las manos esta noche. Lo bueno también tiene derecho a llegar a ti.",
            "Sueña bonito, {n}."], "2027-06-01"],
        ["Aprender a disfrutar de tu propia compañía", "☕", [
            "Hola, {n}.",
            "¿Cuándo fue la última vez que disfrutaste de un momento a solas contigo misma?",
            "Y no me refiero a quedarte sola en casa mientras haces los quehaceres, organizas tus pendientes o resuelves los problemas de los demás. Me refiero a dedicarte un momento simplemente porque disfrutas de tu propia compañía.",
            "Muchas veces nos acostumbramos tanto a compartir nuestra vida con otras personas que olvidamos cómo disfrutarla por nuestra cuenta.",
            "Queremos ir a tomar un café, pero esperamos que alguien nos acompañe. Vemos un lugar bonito que nos gustaría visitar, pero si nadie está disponible, cambiamos de planes. Tenemos ganas de salir, de caminar o de disfrutar de una buena comida, pero terminamos quedándonos en casa.",
            "¿Por qué dejamos de vivir experiencias bonitas solamente porque no tenemos con quién compartirlas?",
            "Tu propia compañía también puede ser maravillosa.",
            "Aprender a estar contigo misma no significa alejarte de las personas que amas, ni dejar de disfrutar de los momentos en familia. Significa descubrir que tu felicidad también puede existir en esos pequeños espacios que te pertenecen únicamente a ti.",
            "Quizás durante muchos años has sido madre, esposa, hija, amiga o la persona que siempre está disponible para los demás.",
            "Pero detrás de todas esas responsabilidades existe una mujer con gustos, ilusiones, curiosidades y deseos propios.",
            "¿Recuerdas qué cosas disfrutabas hacer antes de que tu vida estuviera llena de responsabilidades?",
            "Quizás te gustaba pintar, escuchar música mientras te arreglabas, bailar, cuidar tus plantas, leer un libro o sentarte tranquilamente a disfrutar de una taza de café.",
            "Esas pequeñas cosas también forman parte de quien eres.",
            "No necesitas organizar un viaje ni gastar grandes cantidades de dinero para comenzar a disfrutar de ti misma.",
            "Puedes preparar tu desayuno favorito, servirlo en esa vajilla bonita que guardas para las ocasiones especiales, poner música y disfrutarlo sin mirar constantemente el teléfono.",
            "Puedes salir a caminar, entrar en una tienda que te gusta, comprarte unas flores o sentarte en un parque a observar cómo transcurre la tarde.",
            "No tienes que esperar una celebración para regalarte un momento bonito.",
            "Y quizás al principio te resulte extraño. Tal vez sientas cierta incomodidad al salir sola o no sepas muy bien qué hacer con tu tiempo.",
            "Es comprensible. Cuando llevamos mucho tiempo acostumbradas a compartir cada experiencia, necesitamos aprender a disfrutar de otras maneras.",
            "Comienza poco a poco.",
            "Descubre qué música te gusta escuchar cuando nadie más está eligiendo. Qué lugares te transmiten tranquilidad. Qué actividades despiertan tu creatividad. Qué cosas te hacen sonreír sin necesidad de compartirlas inmediatamente con alguien.",
            "Permítete descubrir nuevos gustos, cambiar de opinión y explorar intereses que nunca antes habías considerado.",
            "También habrá días en los que necesites compañía, una conversación o un abrazo. Y eso está bien. Disfrutar de estar contigo misma no significa que tengas que dejar de necesitar a otras personas.",
            "La vida también se enriquece con las relaciones que construimos.",
            "Pero qué bonito es poder compartir tu felicidad con alguien sin sentir que, cuando esa persona no está, tu vida tiene que detenerse.",
            "Esta noche quiero proponerte algo sencillo.",
            "Piensa en una actividad que siempre has querido hacer, pero que has ido posponiendo porque esperabas que alguien te acompañara.",
            "Ahora imagina cómo sería realizarla por tu cuenta.",
            "¿Qué lugar elegirías? ¿Cómo te vestirías? ¿Qué te gustaría hacer? ¿Cómo crees que te sentirías al regresar a casa después de haberte regalado esa experiencia?",
            "No necesitas tener todas las respuestas ahora.",
            "Solo quiero que comiences a contemplar la posibilidad de disfrutar más de esa mujer que eres cuando nadie más está alrededor.",
            "Porque todavía tienes mucho por descubrir de ti misma.",
            "Mañana, cuando despiertes, recuerda que también puedes ser tu mejor compañía, tu cómplice de aventuras y esa persona con la que disfrutas de los pequeños placeres de la vida.",
            "Por ahora, deja descansar tus pensamientos. Acomódate, cierra los ojos y permite que la tranquilidad te acompañe.",
            "Ojalá mañana descubras una nueva razón para disfrutar de estar contigo.",
            "Sueña bonito, {n}."], "2027-07-01"],
        ["Dejar de compararte con otras mujeres", "💫", [
            "Hola, {n}.",
            "Hay una mujer a la que posiblemente llevas mucho tiempo siendo injusta. Una mujer a la que le has cuestionado su belleza, su inteligencia, sus capacidades y hasta la manera en que ha construido su vida.",
            "Esa mujer eres tú.",
            "Y lo más curioso es que muchas de esas críticas han nacido de observar la vida de otras personas.",
            "Miras a una mujer que ha conseguido aquello que tú deseas y, en lugar de sentir inspiración, comienzas a preguntarte qué te falta.",
            "¿Por qué ella sí pudo y yo todavía no?",
            "¿Por qué ella se ve tan bien a su edad?",
            "¿Por qué parece tener una vida tan maravillosa mientras yo sigo intentando encontrar mi camino?",
            "Sin darte cuenta, conviertes los logros de otra persona en argumentos para desvalorizar los tuyos.",
            "Pero quiero que consideres algo.",
            "Estás comparando historias que comenzaron en lugares diferentes, con circunstancias distintas, oportunidades diferentes y experiencias que posiblemente jamás conocerás por completo.",
            "Imagina a una mujer de cuarenta y cinco años que está comenzando un negocio. Cada mañana se levanta con ilusión, trabaja, aprende, comete errores y vuelve a intentarlo.",
            "Una tarde, mientras revisa sus redes sociales, descubre a otra mujer de su misma edad que tiene una empresa exitosa, viaja constantemente y parece haber alcanzado la estabilidad económica que ella tanto desea.",
            "De repente, todo lo que había conseguido durante los últimos meses comienza a parecerle insignificante.",
            "Lo que desconoce es que esa empresaria lleva quince años construyendo su negocio.",
            "Está comparando sus primeros pasos con quince años de experiencia.",
            "Y quizás tú también has hecho eso en algún momento de tu vida.",
            "Has querido medir tu progreso utilizando el resultado de alguien que lleva mucho más tiempo recorriendo su camino.",
            "Te has exigido llegar a lugares para los que apenas estás preparando tus alas.",
            "La comparación puede ser tan silenciosa que muchas veces ni siquiera reconocemos cuánto espacio ocupa en nuestros pensamientos.",
            "Comienza con una fotografía, continúa con una duda y termina convenciéndonos de que deberíamos ser diferentes.",
            "Más jóvenes. Más delgadas. Más exitosas. Más inteligentes. Más interesantes.",
            "Y mientras intentamos reunir todas esas características que admiramos en otras personas, dejamos de apreciar las cualidades que nos hacen únicas.",
            "Piensa por un instante en todo lo que has aprendido a lo largo de tu vida.",
            "En las situaciones que has sabido resolver. En las veces que has tenido que reinventarte. En aquellas decisiones difíciles que tomaste sin tener la certeza de que todo saldría bien.",
            "Hay conocimientos que adquiriste a través de tus experiencias y que ninguna universidad podría enseñarte de la misma manera.",
            "Hay una sensibilidad en ti que nació de lo que has vivido.",
            "Hay talentos que posiblemente todavía no has explorado lo suficiente porque has estado demasiado ocupada observando los talentos de los demás.",
            "¿Y si comenzaras a invertir esa energía en descubrir hasta dónde puedes llegar?",
            "Cuando admires algo en otra mujer, pregúntate qué puedes aprender de ella, en lugar de preguntarte por qué no eres como ella.",
            "Si admiras su disciplina, aprende de su constancia.",
            "Si te inspira su elegancia, descubre tu propio estilo.",
            "Si te impresiona su capacidad para emprender, investiga, prepárate y desarrolla tus ideas.",
            "Transforma la comparación en aprendizaje.",
            "Puedes reconocer la belleza de otra mujer sin cuestionar la tuya. Puedes celebrar sus triunfos sin sentir que los tuyos pierden importancia.",
            "Su éxito no disminuye tus posibilidades.",
            "Hay espacio para que ambas crezcan.",
            "Y existe algo todavía más importante que quiero compartir contigo.",
            "No permitas que la edad se convierta en otra razón para compararte.",
            "La vida no tiene un calendario universal que determine cuándo debes alcanzar el éxito, encontrar el amor, comenzar un negocio, cambiar de profesión o cumplir un sueño.",
            "Puedes descubrir una pasión a los cincuenta años que nunca habías imaginado a los veinte.",
            "Puedes construir una empresa cuando tus hijos ya han crecido.",
            "Puedes aprender algo completamente nuevo en una etapa de tu vida en la que otras personas creen que ya deberías conformarte con lo que tienes.",
            "Tu capacidad de crecer no tiene una fecha de vencimiento.",
            "Esta noche quiero que hagas un ejercicio diferente.",
            "Recuerda quién eras hace cinco años.",
            "No pienses únicamente en lo material. Piensa en tu manera de enfrentar las dificultades, en las cosas que ahora comprendes, en las conversaciones que antes te daban miedo y en las experiencias que te han hecho madurar.",
            "¿Qué sabes hacer hoy que antes parecía imposible?",
            "¿Qué has aprendido sobre ti?",
            "¿Qué situaciones ya no aceptarías porque ahora comprendes mejor lo que mereces?",
            "Tal vez descubras que has avanzado muchísimo más de lo que pensabas.",
            "El problema es que estabas mirando en la dirección equivocada.",
            "Estabas tan pendiente de cuánto habían avanzado otras mujeres que olvidaste detenerte a reconocer la distancia que tú misma habías recorrido.",
            "A partir de mañana, cuando encuentres a alguien cuya vida te inspire, permite que esa admiración despierte tu curiosidad, no tus inseguridades.",
            "Y cuando aparezca ese pensamiento que intenta convencerte de que vas demasiado tarde, recuerda que todavía estás escribiendo tu historia.",
            "No necesitas convertirte en una copia de alguien a quien admiras.",
            "Necesitas darle una oportunidad a esa mujer original, creativa, inteligente y capaz que vive dentro de ti.",
            "Quizás el mundo todavía no conoce todo lo que tienes para ofrecer.",
            "Quizás ni siquiera tú has descubierto la magnitud de tus capacidades.",
            "Pero sería una verdadera lástima que pasaras el resto de tu vida deseando tener la historia de otra persona, sin descubrir lo extraordinaria que podría llegar a ser la tuya.",
            "Quédate con este pensamiento mientras termina el día:",
            "No quiero despertar mañana intentando parecerme a nadie. Quiero despertar con la curiosidad de descubrir todo aquello que soy capaz de construir siendo yo misma.",
            "Que esta noche tus pensamientos encuentren serenidad y que mañana te mires con nuevos ojos.",
            "Todavía te quedan muchas cosas hermosas por descubrir de ti.",
            "Dulces sueños, {n}."], "2027-08-01"]
    ];
    const $ = id => document.getElementById(id);
    const esc = t => String(t || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const huella = t => { let h = 5381; for (const c of t) h = ((h << 5) + h + c.codePointAt(0)) >>> 0; return h.toString(36); };
    const conNombre = (t, n) => { t = t.replace('{n}', n || 'hermosa'); const i = t.search(/[A-Za-zÁÉÍÓÚáéíóú¿¡]/); if (i < 0) return t; const j = t.slice(i).search(/[A-Za-zÁÉÍÓÚáéíóú]/) + i; return t.slice(0, j) + t[j].toUpperCase() + t.slice(j + 1); };
    const nombre = () => { try { const u = (typeof obtenerUsuarioActual === 'function' && obtenerUsuarioActual()) || {}; return (u.nombre || '').trim().split(' ')[0]; } catch (e) { return ''; } };
    const SALUDOS = ['Hola, {n}.', 'Buenas noches, {n}.', 'Sueña bonito, {n}.', 'Que tengas una linda noche, {n}.', 'Dulces sueños, {n}.', 'Que descanses, {n}.', 'Hasta mañana, {n}.'];   // en el mismo orden que SALUDOS_RITUAL['noche'] del servidor
    const clave = (k, i) => `l-noc${String.fromCharCode(97 + k)}-${i}`;
    const pausa = t => /\?$/.test(t) ? 2.4 : /:$/.test(t) ? 1.2 : /\{n\}/.test(t) ? 0.7 : 1.1;
    const hoyN = () => Math.floor(new Date().setHours(12, 0, 0, 0) / 864e5);
    const ROMANO = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];

    const hoyTxt = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const visible = k => !LECTURAS_NOCHE[k][3] || LECTURAS_NOCHE[k][3] <= hoyTxt();
    const esNueva = k => { const f = LECTURAS_NOCHE[k][3]; return !!f && f <= hoyTxt() && (new Date(hoyTxt()) - new Date(f)) / 864e5 < 30; };
    const marca = () => { try { return JSON.parse(localStorage.getItem('nl-marca') || 'null'); } catch (e) { return null; } };
    const guardarMarca = () => { try { if (L) localStorage.setItem('nl-marca', JSON.stringify({ k: L.k, p: pag, n: paginas.length })); } catch (e) { } };
    let L = null, paginas = [], pag = 0, actual = -1, audio = null, armado = null, sonando = false, temporizador = 0, tFin = 0, conVoz = true;
    try { conVoz = localStorage.getItem('nl-voz') !== '0'; temporizador = +localStorage.getItem('nl-tiempo') || 0; } catch (e) { }

    // ---------- abrir el librito ----------
    window.nlAbrir = function (k) {
        cerrarTodo(true);
        const v = document.createElement('div'); v.id = 'nl'; v.innerHTML = '<div class="nl-cielo"></div><div class="nl-luna"></div><div class="nl-escena" id="nlEscena"></div>';
        document.body.appendChild(v); document.body.classList.add('nl-abierto');
        if (k === undefined) portada(); else leer(k);
    };
    const lista = () => LECTURAS_NOCHE.map((x, k) => k).filter(visible);
    // esta noche: la nueva del mes si salió hace poco; si no, va rotando
    const deEstaNoche = () => { const v = lista(), n = v.filter(esNueva); return n.length ? n[n.length - 1] : v[hoyN() % v.length]; };
    function portada() {
        pararTodo(); L = null;
        const k = deEstaNoche(), [tit, emo] = LECTURAS_NOCHE[k], m = marca();
        const seguir = m && visible(m.k) && LECTURAS_NOCHE[m.k] && m.p > 0 && m.p < (m.n || 99) - 1 ? m : null;
        $('nlEscena').innerHTML = `
          <button type="button" class="nl-x" onclick="nlCerrar()" aria-label="Cerrar">×</button>
          <div class="nl-tapa">
            <p class="nl-sup">Lecturas para antes de dormir</p>
            <h2>Noches para crecer</h2>
            <span class="nl-adorno">✦ ☾ ✦</span>
            ${seguir ? `<div class="nl-hoy nl-seguir">
              <small>Seguir leyendo</small>
              <b>${LECTURAS_NOCHE[seguir.k][1]} ${esc(LECTURAS_NOCHE[seguir.k][0])}</b>
              <button type="button" class="nl-btn" onclick="nlLeer(${seguir.k}, ${seguir.p})">Seguir en la hoja ${seguir.p + 1}</button>
            </div>` : ''}
            <div class="nl-hoy">
              <small>${esNueva(k) ? '✨ Nueva este mes' : 'Esta noche'}</small>
              <b>${emo} ${esc(tit)}</b>
              <button type="button" class="nl-btn${seguir ? ' nl-btn-sec' : ''}" onclick="nlLeer(${k})">Abrir mi lectura</button>
            </div>
            <p class="nl-indice-t">Todas las lecturas</p>
            <ol class="nl-indice">${lista().map(i => `<li><button type="button" onclick="nlLeer(${i})"><span>${ROMANO[i] || i + 1}</span>${esc(LECTURAS_NOCHE[i][0])}${esNueva(i) ? '<em>Nueva</em>' : ''}</button></li>`).join('')}</ol>
            <p class="nl-pronto">☾ Cada mes llega una lectura nueva</p>
          </div>`;
    }
    window.nlLeer = (k, p) => leer(k, p);
    window.nlCerrar = () => cerrarTodo();

    // ---------- leer: las hojas se arman según el tamaño de la pantalla ----------
    function leer(k, desde) {
        if (!LECTURAS_NOCHE[k] || !visible(k)) return portada();
        pararTodo(); armado = null;
        const [tit, emo, ps] = LECTURAS_NOCHE[k], n = nombre();
        L = { k, tit, emo, ps: ps.map(p => conNombre(p, n)), crudo: ps };
        $('nlEscena').innerHTML = `
          <div class="nl-cab"><button type="button" class="nl-volver" onclick="nlPortada()" aria-label="Volver al índice">‹ Índice</button><span>${emo} ${esc(tit)}</span><button type="button" class="nl-x" onclick="nlCerrar()" aria-label="Cerrar">×</button></div>
          <div class="nl-libro"><div class="nl-hoja" id="nlHoja"></div></div>
          <div class="nl-pie">
            <button type="button" class="nl-flecha" onclick="nlPasar(-1)" aria-label="Hoja anterior">‹</button>
            <button type="button" class="nl-play" id="nlPlay" onclick="nlPlay()">▶ Escuchar</button>
            <button type="button" class="nl-flecha" onclick="nlPasar(1)" aria-label="Hoja siguiente">›</button>
          </div>
          <div class="nl-opciones">
            <label class="nl-op"><input type="checkbox" id="nlVoz" ${conVoz ? 'checked' : ''} onchange="nlVoz(this.checked)"> Con narradora</label>
            <label class="nl-op">🌙 Apagar <select id="nlTiempo" onchange="nlTiempo(this.value)">
              ${[[0, 'al terminar'], [15, 'en 15 min'], [30, 'en 30 min'], [45, 'en 45 min']].map(([v, t]) => `<option value="${v}" ${temporizador === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
            ${window.ellaFondo ? `<label class="nl-musica"><span>🎵 Música</span><span class="nl-menos">🔈</span><input type="range" min="0" max="100" value="${Math.round(ellaFondo.volumen() * 100)}" oninput="ellaFondo.vol(this.value / 100)" aria-label="Volumen de la música"><span class="nl-mas">🔊</span></label>` : ''}
          </div>`;
        paginar(); pag = 0; actual = -1;
        if (desde == null && marcadores()[k] != null) desde = marcadores()[k];
        pintarHoja(Math.min(+desde || 0, paginas.length - 1));
        document.getElementById('nlPlay').textContent = conVoz ? '▶ Escuchar' : '📖 Leer';
    }
    window.nlPortada = () => portada();
    window.nlAlDiario = () => { cerrarTodo(); try { a3Ir('diario'); } catch (e) { } };

    function paginar() {
        const hoja = $('nlHoja'); if (!hoja || !L) return;
        const med = document.createElement('div'); med.className = 'nl-hoja nl-medir';
        med.style.width = hoja.clientWidth + 'px'; med.style.height = hoja.clientHeight + 'px';
        hoja.parentNode.appendChild(med);
        const alto = hoja.clientHeight - 54;   // espacio para el número de hoja
        paginas = []; let actualP = [];
        med.innerHTML = '<div class="nl-texto"></div>'; const caja = med.firstChild;
        const portadilla = () => `<div class="nl-titulo"><small>${ROMANO[L.k] || L.k + 1}</small><h3>${esc(L.tit)}</h3><span>✦ ☾ ✦</span></div>`;
        caja.innerHTML = portadilla();
        L.ps.forEach((p, i) => {
            const el = document.createElement('p'); el.className = 'nl-p'; el.textContent = p; caja.appendChild(el);
            if (caja.scrollHeight > alto && actualP.length) {
                paginas.push(actualP); actualP = []; caja.innerHTML = ''; caja.appendChild(el);
            }
            actualP.push(i);
        });
        if (actualP.length) paginas.push(actualP);
        med.remove();
    }
    function pintarHoja(p, dir) {
        const hoja = $('nlHoja'); if (!hoja || !L) return;
        pag = Math.max(0, Math.min(paginas.length - 1, p)); guardarMarca();
        const ids = paginas[pag] || [];
        const html = `<div class="nl-texto">${pag === 0 ? `<div class="nl-titulo"><small>${ROMANO[L.k] || L.k + 1}</small><h3>${esc(L.tit)}</h3><span>✦ ☾ ✦</span></div>` : ''}${ids.map(i => `<p class="nl-p${i === actual ? ' on' : ''}" data-i="${i}">${conSubrayado(i)}</p>`).join('')}${pag === paginas.length - 1 ? `<p class="nl-fin">☾</p>${typeof window.a3Ir === 'function' ? '<button type="button" class="nl-diario" onclick="nlAlDiario()">✍️ Escribir en mi diario</button>' : ''}` : ''}</div><span class="nl-num">${pag + 1} / ${paginas.length}</span>${cintaHTML()}`;
        if (!dir) { hoja.innerHTML = html; return; }
        window.efSonidos?.hoja();
        hoja.classList.remove('entra-d', 'entra-i'); hoja.classList.add(dir > 0 ? 'sale-d' : 'sale-i');
        setTimeout(() => { hoja.innerHTML = html; hoja.classList.remove('sale-d', 'sale-i'); void hoja.offsetWidth; hoja.classList.add(dir > 0 ? 'entra-d' : 'entra-i'); }, 260);
    }
    window.nlPasar = d => { if (!L) return; const p = pag + d; if (p < 0 || p >= paginas.length) return; pintarHoja(p, d); };
    function marcar(i) {
        if (i === actual) return; actual = i;
        const p = paginas.findIndex(x => x.includes(i));
        if (p >= 0 && p !== pag) pintarHoja(p, p > pag ? 1 : -1);
        else document.querySelectorAll('#nlHoja .nl-p').forEach(el => el.classList.toggle('on', +el.dataset.i === i));
    }

    // ---------- marcador con coronita ----------
    const marcadores = () => { try { return JSON.parse(localStorage.getItem('nl-marcadores') || '{}'); } catch (e) { return {}; } };
    const cintaHTML = () => { const m = marcadores()[L.k] === pag; return `<button type="button" class="nl-cinta${m ? ' on' : ''}" onclick="nlMarcador()" aria-label="${m ? 'Quitar el marcador' : 'Poner el marcador en esta hoja'}"><span>👑</span></button>`; };
    window.nlMarcador = () => {
        if (!L) return; const m = marcadores();
        if (m[L.k] === pag) { delete m[L.k]; aviso('Quitaste tu marcador'); }
        else { m[L.k] = pag; aviso(`👑 Tu marcador quedó en la hoja ${pag + 1}`); try { localStorage.setItem('nl-marca', JSON.stringify({ k: L.k, p: pag, n: paginas.length })); } catch (e) { } }
        try { localStorage.setItem('nl-marcadores', JSON.stringify(m)); } catch (e) { }
        const c = document.querySelector('#nlHoja .nl-cinta'); if (c) { c.outerHTML = cintaHTML(); }
    };

    // ---------- subrayar frases con colores ----------
    const COLORES_SUB = ['#FFE58A', '#F9B9D2', '#D8C2F2', '#BDE8C9', '#BFE0F7'];
    const subrayados = () => { try { return JSON.parse(localStorage.getItem('nl-subrayados') || '{}'); } catch (e) { return {}; } };
    const deParrafo = i => (subrayados()[L.k] || []).filter(x => x.i === i).sort((a, b) => a.a - b.a);
    function conSubrayado(i) {
        const t = L.ps[i]; let out = '', ult = 0;
        deParrafo(i).forEach(x => { if (x.a < ult || x.b > t.length) return; out += esc(t.slice(ult, x.a)) + `<mark class="nl-sub" style="background:${x.c}" data-a="${x.a}">${esc(t.slice(x.a, x.b))}</mark>`; ult = x.b; });
        return out + esc(t.slice(ult));
    }
    function guardarSub(i, a, b, c) {
        const todo = subrayados(), l = (todo[L.k] || []).filter(x => !(x.i === i && x.a < b && x.b > a));   // lo que se encima, se reemplaza
        if (c) l.push({ i, a, b, c });
        todo[L.k] = l; try { localStorage.setItem('nl-subrayados', JSON.stringify(todo)); } catch (e) { }
        const p = document.querySelector(`#nlHoja .nl-p[data-i="${i}"]`); if (p) p.innerHTML = conSubrayado(i);
    }
    // posición (en letras) de un punto dentro del párrafo
    const offsetEn = (p, nodo, off) => { const r = document.createRange(); r.setStart(p, 0); r.setEnd(nodo, off); return r.toString().length; };
    function frase(t, pos) {   // la oración donde tocó
        let a = pos, b = pos;
        while (a > 0 && !/[.!?…:]\s/.test(t.slice(a - 2, a))) a--;
        while (b < t.length && !/[.!?…]/.test(t[b])) b++;
        if (b < t.length) b++;
        while (t[a] === ' ') a++;
        return [a, b];
    }
    let paleta = null;
    function cerrarPaleta() { if (paleta) { paleta.remove(); paleta = null; } }
    function abrirPaleta(x, y, i, a, b, hay) {
        cerrarPaleta();
        paleta = document.createElement('div'); paleta.className = 'nl-paleta';
        paleta.innerHTML = COLORES_SUB.map(c => `<button type="button" data-c="${c}" style="background:${c}" aria-label="Subrayar con este color"></button>`).join('') + (hay ? '<button type="button" class="nl-quitar" data-c="" aria-label="Quitar el subrayado">✕</button>' : '');
        document.getElementById('nl').appendChild(paleta);
        const w = paleta.offsetWidth; paleta.style.left = Math.max(10, Math.min(innerWidth - w - 10, x - w / 2)) + 'px'; paleta.style.top = Math.max(10, y - 64) + 'px';
        paleta.onclick = e => { const bt = e.target.closest('[data-c]'); if (!bt) return; e.stopPropagation(); guardarSub(i, a, b, bt.dataset.c); try { getSelection().removeAllRanges(); } catch (e) { } cerrarPaleta(); };
    }
    document.addEventListener('click', e => {
        if (paleta && !e.target.closest('.nl-paleta')) cerrarPaleta();
        const p = e.target.closest && e.target.closest('#nlHoja .nl-p'); if (!p || !L) return;
        const sel = getSelection(); if (sel && !sel.isCollapsed && String(sel).trim()) return;   // eso lo maneja la selección
        const i = +p.dataset.i, m = e.target.closest('mark.nl-sub');
        if (m) { const x = deParrafo(i).find(s => s.a === +m.dataset.a); if (x) return abrirPaleta(e.clientX, e.clientY, i, x.a, x.b, true); }
        let pos = null;
        if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(e.clientX, e.clientY); if (r && p.contains(r.startContainer)) pos = offsetEn(p, r.startContainer, r.startOffset); }
        else if (document.caretPositionFromPoint) { const r = document.caretPositionFromPoint(e.clientX, e.clientY); if (r && p.contains(r.offsetNode)) pos = offsetEn(p, r.offsetNode, r.offset); }
        if (pos == null) return;
        const [a, b] = frase(L.ps[i], pos); if (b > a) abrirPaleta(e.clientX, e.clientY, i, a, b, false);
    }, true);
    // si ella selecciona unas palabras con el dedo, también le sale la paleta
    let tSel = 0;
    document.addEventListener('selectionchange', () => {
        clearTimeout(tSel);
        tSel = setTimeout(() => {
            const sel = getSelection(); if (!L || !sel || sel.isCollapsed || !sel.rangeCount) return;
            const r = sel.getRangeAt(0), p = r.startContainer.parentElement && r.startContainer.parentElement.closest('#nlHoja .nl-p');
            if (!p || !p.contains(r.endContainer)) return;
            const a = offsetEn(p, r.startContainer, r.startOffset), b = offsetEn(p, r.endContainer, r.endOffset); if (b - a < 2) return;
            const caja = r.getBoundingClientRect(); abrirPaleta(caja.left + caja.width / 2, caja.top, +p.dataset.i, a, b, false);
        }, 450);
    });

    // ---------- la narradora ----------
    window.nlVoz = si => { conVoz = si; try { localStorage.setItem('nl-voz', si ? '1' : '0'); } catch (e) { } if (!si) pararTodo(); const b = $('nlPlay'); if (b) b.textContent = si ? '▶ Escuchar' : '📖 Leer'; };
    window.nlTiempo = v => { temporizador = +v || 0; try { localStorage.setItem('nl-tiempo', temporizador); } catch (e) { } programarFin(); };
    function programarFin() {
        clearTimeout(tFin);
        if (sonando && temporizador) tFin = setTimeout(() => { pararTodo(); aviso('Buenas noches 🌙'); }, temporizador * 60000);
    }
    async function musica() {
        if (!window.ellaFondo) return;
        try {
            const l = await (await fetch('/api/musica')).json();
            const p = l.find(x => x.categoria === 'dormir') || l.find(x => x.categoria === 'calma') || l.find(x => x.categoria === 'meditar') || l[0];
            if (p) ellaFondo.iniciar(`/api/musica/${p.id}.mp3`);
        } catch (e) { }
    }
    async function armar() {
        const n = nombre();
        let loc = {}; try { const r = await fetch('/api/locutora'); loc = r.ok ? await r.json() : {}; } catch (e) { }
        const segs = L.crudo.map((p, i) => {
            const c = clave(L.k, i), seg = { c, h: huella(conNombre(p, '')), p: pausa(p) };
            const s = SALUDOS.indexOf(p); if (s >= 0 && n) seg.s = s;
            return seg;
        });
        if (!segs.some(x => loc[x.c] && loc[x.c] === x.h)) return null;
        const r = await fetch('/api/noche/armar', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ segs }) });
        const j = await r.json().catch(() => ({}));
        return j.ok ? j : null;
    }
    window.nlPlay = async function () {
        if (!L) return;
        if (!conVoz) { aviso('Pasa las hojas con las flechitas 📖'); return; }
        const b = $('nlPlay');
        if (sonando) { pararTodo(); return; }
        if (window.ellaCallar) ellaCallar();
        if (!audio || !armado) {
            b.disabled = true; b.textContent = 'Preparando tu lectura…';
            armado = await armar().catch(() => null);
            b.disabled = false;
            if (!armado) { b.textContent = '▶ Escuchar'; aviso('Esta lectura todavía no tiene voz. Puedes leerla pasando las hojas 💗'); return; }
            audio = new Audio(`/api/noche/${armado.id}.mp3`); audio.preload = 'auto';
            audio.addEventListener('timeupdate', () => {
                if (!armado) return; const t = audio.currentTime; let i = -1;
                armado.tiempos.forEach((x, j) => { if (x !== null && x <= t + 0.15) i = j; });
                if (i >= 0) marcar(i);
            });
            audio.addEventListener('ended', terminar);
            audio.addEventListener('error', () => { if (audio && audio.error) reintentar(); });
            if ('mediaSession' in navigator) try { navigator.mediaSession.metadata = new MediaMetadata({ title: L.tit, artist: 'Nació la Reina', album: 'Noches para crecer' }); } catch (e) { }
        }
        try { await audio.play(); } catch (e) {
            if (e && e.name === 'NotAllowedError') { aviso('Toca otra vez para escuchar'); return; }
            return reintentar();   // el audio no cargó: se arma de nuevo
        }
        reintentos = 0; sonando = true; b.textContent = '⏸ Pausar'; musica(); programarFin();
    };
    let reintentos = 0;
    function reintentar() {
        const seguia = audio ? audio.currentTime : 0;
        try { if (audio) { audio.pause(); audio.removeAttribute('src'); } } catch (e) { }
        audio = null; armado = null; sonando = false;
        const b = $('nlPlay'); if (b) { b.disabled = false; b.textContent = '▶ Escuchar'; }
        if (reintentos++ >= 2) { aviso('No se pudo cargar el audio. Revisa tu internet y toca Escuchar otra vez'); reintentos = 0; return; }
        window.nlPlay().then(() => { if (audio && seguia > 1) try { audio.currentTime = seguia; } catch (e) { } });
    }
    function terminar() {
        sonando = false; const b = $('nlPlay'); if (b) b.textContent = '▶ Escuchar otra vez';
        marcar(L.ps.length - 1); pintarHoja(paginas.length - 1);
        clearTimeout(tFin); tFin = setTimeout(() => { if (window.ellaFondo) ellaFondo.parar(); }, temporizador ? Math.max(0, temporizador * 60000 - (audio ? audio.currentTime * 1000 : 0)) : 90000);
        if (typeof window.jardinRegar === 'function') window.jardinRegar('noche');
    }
    function pararTodo() {
        clearTimeout(tFin);
        if (audio) try { audio.pause(); } catch (e) { }
        if (sonando && window.ellaFondo) ellaFondo.parar();
        sonando = false; const b = $('nlPlay'); if (b) b.textContent = conVoz ? '▶ Escuchar' : '📖 Leer';
    }
    function cerrarTodo(sinAnim) {
        pararTodo(); if (audio) { try { audio.src = ''; } catch (e) { } audio = null; }
        armado = null; L = null;
        const v = $('nl'); if (v) v.remove(); document.body.classList.remove('nl-abierto');
    }
    function aviso(t) { if (typeof mostrarNotificacion === 'function') return mostrarNotificacion(t); const d = document.createElement('div'); d.className = 'nl-aviso'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3200); }
    window.addEventListener('resize', () => { if (!L || !$('nlHoja')) return; const i = actual; paginar(); pintarHoja(i >= 0 ? paginas.findIndex(x => x.includes(i)) : 0); });
    document.addEventListener('keydown', e => { if (!$('nl')) return; if (e.key === 'ArrowRight') nlPasar(1); if (e.key === 'ArrowLeft') nlPasar(-1); if (e.key === 'Escape') nlCerrar(); });
    // deslizar para pasar la hoja
    let x0 = null;
    document.addEventListener('touchstart', e => { if (e.target.closest && e.target.closest('#nlHoja')) x0 = e.touches[0].clientX; }, { passive: true });
    document.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) nlPasar(dx < 0 ? 1 : -1); }, { passive: true });

    const css = document.createElement('style');
    css.textContent = `
    body.nl-abierto{overflow:hidden}
    #nl{position:fixed;inset:0;z-index:9000;color:#F6EEDC;background:radial-gradient(ellipse at 50% 0%,#3B2E5E 0%,#22183D 45%,#120C24 100%);overflow:hidden;animation:nlEntra .5s ease}
    @keyframes nlEntra{from{opacity:0}}
    .nl-cielo{position:absolute;inset:0;pointer-events:none;opacity:.8;background-image:
      radial-gradient(1.4px 1.4px at 12% 18%,#fff,transparent),radial-gradient(1px 1px at 28% 8%,#fff,transparent),radial-gradient(1.6px 1.6px at 44% 22%,#FBE9B7,transparent),
      radial-gradient(1px 1px at 63% 12%,#fff,transparent),radial-gradient(1.3px 1.3px at 81% 26%,#fff,transparent),radial-gradient(1px 1px at 92% 9%,#FBE9B7,transparent),
      radial-gradient(1px 1px at 8% 48%,#fff,transparent),radial-gradient(1.2px 1.2px at 22% 70%,#fff,transparent),radial-gradient(1px 1px at 88% 58%,#fff,transparent),
      radial-gradient(1.4px 1.4px at 72% 84%,#FBE9B7,transparent),radial-gradient(1px 1px at 38% 92%,#fff,transparent),radial-gradient(1px 1px at 55% 60%,#fff,transparent);animation:nlTitila 5s ease-in-out infinite alternate}
    @keyframes nlTitila{to{opacity:.45}}
    .nl-luna{position:absolute;top:28px;right:26px;width:58px;height:58px;border-radius:50%;box-shadow:-12px 6px 0 0 #F3DFA6;transform:rotate(-20deg);filter:drop-shadow(0 0 14px rgba(243,223,166,.45));pointer-events:none}
    .nl-escena{position:relative;height:100%;display:flex;flex-direction:column;align-items:center;padding:max(16px,env(safe-area-inset-top)) 16px max(14px,env(safe-area-inset-bottom));box-sizing:border-box}
    .nl-x{position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(243,223,166,.4);background:rgba(255,255,255,.06);color:#F3DFA6;font-size:1.5rem;line-height:1;cursor:pointer;z-index:3}
    .nl-cab .nl-x{position:static}
    .nl-tapa{margin:auto 0;width:100%;max-width:420px;text-align:center;padding:2.2rem 1.6rem;border-radius:18px 18px 18px 18px;border:1.5px solid rgba(243,223,166,.55);box-shadow:inset 0 0 0 6px rgba(243,223,166,.08);background:linear-gradient(160deg,rgba(52,40,86,.92),rgba(30,22,52,.94));overflow-y:auto;max-height:calc(100% - 40px)}
    .nl-sup{margin:0;font:600 .72rem system-ui,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#D9C38C}
    .nl-tapa h2{margin:.4rem 0 .2rem;font:400 3.1rem/1.05 'Great Vibes','GV',cursive;color:#F3DFA6;text-shadow:0 2px 16px rgba(243,223,166,.25)}
    .nl-adorno{display:block;color:#D9C38C;letter-spacing:.4em;margin:.4rem 0 1.4rem}
    .nl-hoy{background:rgba(243,223,166,.09);border:1px solid rgba(243,223,166,.3);border-radius:16px;padding:1.1rem 1rem 1.2rem}
    .nl-hoy small{display:block;font:600 .7rem system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#D9C38C}
    .nl-hoy b{display:block;margin:.45rem 0 .9rem;font:italic 600 1.15rem 'Lora','Libre Baskerville',Georgia,serif;color:#FBF3E2}
    .nl-btn,.nl-play{border:0;border-radius:999px;padding:12px 26px;background:linear-gradient(135deg,#F3DFA6,#C9A04A);color:#2A1E45;font:700 1rem system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.3)}
    .nl-play:disabled{opacity:.7}
    .nl-indice-t{margin:1.6rem 0 .5rem;font:600 .72rem system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:#D9C38C}
    .nl-indice{list-style:none;margin:0;padding:0;text-align:left}
    .nl-indice button{display:flex;gap:12px;align-items:baseline;width:100%;border:0;border-bottom:1px solid rgba(243,223,166,.15);background:none;color:#F6EEDC;padding:11px 4px;font:italic 1rem 'Lora','Libre Baskerville',Georgia,serif;text-align:left;cursor:pointer}
    .nl-indice em{margin-left:auto;align-self:center;font:700 .62rem system-ui,sans-serif;font-style:normal;letter-spacing:.08em;text-transform:uppercase;color:#2A1E45;background:#F3DFA6;border-radius:999px;padding:3px 8px}
    .nl-seguir{margin-bottom:12px}
    .nl-btn-sec{background:transparent;color:#F3DFA6;border:1.5px solid rgba(243,223,166,.6);box-shadow:none}
    .nl-pronto{margin:1.3rem 0 0;font:italic .85rem 'Lora',Georgia,serif;color:#BFAE8A}
    .nl-indice span{min-width:30px;color:#D9C38C;font:600 .85rem 'Libre Baskerville',Georgia,serif;font-style:normal}
    .nl-cab{width:100%;max-width:560px;display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
    .nl-cab span{flex:1;text-align:center;font:italic .95rem 'Lora',Georgia,serif;color:#E8DABC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .nl-volver{border:0;background:none;color:#F3DFA6;font:600 .9rem system-ui,sans-serif;cursor:pointer;padding:8px 4px}
    .nl-libro{flex:1;width:100%;max-width:560px;display:flex;min-height:0;perspective:1600px}
    .nl-hoja{position:relative;flex:1;border-radius:4px 14px 14px 4px;background:linear-gradient(90deg,#E9DDC7 0,#FBF5EA 5%,#FDF9F1 60%,#F6EEDF 100%);color:#4A3A45;box-shadow:0 18px 40px rgba(0,0,0,.45),inset 3px 0 0 #E0D1B6;padding:1.6rem 1.5rem 2.6rem 1.9rem;box-sizing:border-box;overflow:hidden;transform-origin:left center}
    .nl-hoja::before{content:'';position:absolute;left:10px;top:0;bottom:0;width:1px;background:rgba(160,120,80,.18)}
    .nl-medir{position:absolute;visibility:hidden;pointer-events:none;left:-9999px;top:0}
    .nl-texto{font:400 1.08rem/1.72 'Lora','Libre Baskerville',Georgia,serif}
    .nl-titulo{text-align:center;margin:.2rem 0 1.2rem}
    .nl-titulo small{font:600 .8rem 'Libre Baskerville',Georgia,serif;letter-spacing:.3em;color:#B08C4A}
    .nl-titulo h3{margin:.3rem 0 .2rem;font:400 2.15rem/1.15 'Great Vibes','GV',cursive;color:#6E3F6A}
    .nl-titulo span{color:#C2A060;letter-spacing:.35em;font-size:.85rem}
    .nl-p{margin:0 0 .85rem;padding:2px 6px;margin-left:-6px;margin-right:-6px;border-radius:6px;transition:background .5s,color .5s}
    .nl-p.on{background:rgba(214,176,94,.22);color:#3A2A35}
    .nl-diario{display:block;margin:.8rem auto 0;border:1.5px solid #C9A04A;background:#FFF8EA;color:#6E3F6A;border-radius:999px;padding:9px 18px;font:600 .9rem system-ui,sans-serif;cursor:pointer}
    .nl-fin{text-align:center;color:#C2A060;font-size:1.4rem;margin:.6rem 0 0}
    .nl-num{position:absolute;bottom:12px;left:0;right:0;text-align:center;font:600 .72rem system-ui,sans-serif;color:#B9A27A;letter-spacing:.1em}
    .nl-hoja.sale-d{transition:transform .26s ease-in,opacity .26s;transform:rotateY(-35deg);opacity:0}
    .nl-hoja.sale-i{transition:transform .26s ease-in,opacity .26s;transform:rotateY(25deg) translateX(20px);opacity:0}
    .nl-hoja.entra-d{animation:nlEntraD .45s ease-out}
    .nl-hoja.entra-i{animation:nlEntraI .45s ease-out}
    @keyframes nlEntraD{from{transform:rotateY(18deg) translateX(30px);opacity:0}}
    @keyframes nlEntraI{from{transform:rotateY(-25deg);opacity:0}}
    .nl-pie{display:flex;align-items:center;justify-content:center;gap:18px;margin-top:14px}
    .nl-flecha{width:46px;height:46px;border-radius:50%;border:1px solid rgba(243,223,166,.45);background:rgba(255,255,255,.06);color:#F3DFA6;font-size:1.5rem;cursor:pointer}
    .nl-sub{color:inherit;border-radius:3px;padding:1px 0;-webkit-box-decoration-break:clone;box-decoration-break:clone}
    .nl-p{-webkit-user-select:text;user-select:text;cursor:text}
    .nl-paleta{position:fixed;z-index:10;display:flex;gap:8px;align-items:center;background:#2A1E45;border:1px solid rgba(243,223,166,.4);border-radius:999px;padding:8px 10px;box-shadow:0 10px 26px rgba(0,0,0,.45);animation:nlPal .18s ease-out}
    .nl-paleta button{width:32px;height:32px;border-radius:50%;border:2px solid rgba(255,255,255,.85);cursor:pointer;padding:0}
    .nl-paleta .nl-quitar{background:transparent;color:#F3DFA6;border-color:rgba(243,223,166,.6);font:700 .9rem system-ui,sans-serif}
    @keyframes nlPal{from{transform:scale(.85);opacity:0}}
    .nl-cinta{position:absolute;top:0;right:22px;width:30px;height:34px;border:0;padding:0;cursor:pointer;background:linear-gradient(90deg,#6E2E5B,#9B4C82 50%,#6E2E5B);clip-path:polygon(0 0,100% 0,100% 100%,50% 80%,0 100%);opacity:.35;transition:height .35s ease,opacity .35s;display:flex;align-items:flex-end;justify-content:center;padding-bottom:10px;box-sizing:border-box}
    .nl-cinta span{font-size:.75rem;filter:saturate(.6)}
    .nl-cinta.on{height:76px;opacity:1;box-shadow:0 4px 8px rgba(0,0,0,.2)}
    .nl-cinta.on span{font-size:1.05rem;filter:none}
    .nl-musica{flex-basis:100%;display:flex;align-items:center;justify-content:center;gap:8px;font:600 .88rem system-ui,sans-serif;color:#F3DFA6}
    .nl-musica input{width:min(220px,48vw);accent-color:#C9A04A;height:28px}
    .nl-menos,.nl-mas{font-size:.95rem}
    .nl-opciones{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 16px;margin-top:12px;font:.84rem system-ui,sans-serif;color:#E8DABC}
    .nl-op{display:flex;align-items:center;gap:6px}
    .nl-op select{background:rgba(255,255,255,.08);color:#F6EEDC;border:1px solid rgba(243,223,166,.35);border-radius:999px;padding:4px 8px;font:inherit}
    .nl-op select option{color:#2A1E45}
    .nl-op input[type=checkbox]{accent-color:#C9A04A;width:16px;height:16px}
    .nl-vol input{width:90px;accent-color:#C9A04A}
    .nl-aviso{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#3B2E5E;color:#fff;padding:11px 18px;border-radius:999px;z-index:9600;font:500 .9rem system-ui,sans-serif;border:1px solid rgba(243,223,166,.4)}
    @media (prefers-reduced-motion:reduce){.nl-cielo{animation:none}.nl-hoja.sale-d,.nl-hoja.sale-i{transition:none}.nl-hoja.entra-d,.nl-hoja.entra-i{animation:none}}`;
    document.head.appendChild(css);
})();
