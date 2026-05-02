class Proceso {
	constructor(id, llegada, rafaga) {
		this.id = id;
		this.llegada = llegada;
		this.rafaga = rafaga;
		this.tiempoRestante = rafaga;
		this.estado = 'NUEVO';
		this.color = `hsl(${Math.random() * 360}, 70%, 60%)`;
	}
}


let procesos = []; //lista global de procesos
let contadorId = 1;
let procesoEnCpu = null;
let tiempoActual = 0;
let quantum = 3;
let contadorQuantum = 0;
let intervaloSimulacion = null; // variable para controlar el tiempo automaticamente

function agregarProceso() { 

//Definimos valores aleatorios para la rafaga (entre 3s y 8s) para poder visualizar mejor la simulación

	const rafagaAleatoria = Math.floor(Math.random() * 6) + 3;
	const nuevoProceso = new Proceso(`P${contadorId++}`, 0, rafagaAleatoria);
	procesos.push(nuevoProceso);
	renderizarProceso(nuevoProceso); //Esta función lo dibujará en pantalla

}

function renderizarProceso(proceso) {
	const contenedorNuevos = document.querySelector("#nuevo .contenedor");
	
	//creamos nuestra tarjeta que será la referencia visual

	const card = document.createElement("div");
	card.id = `card-${proceso.id}`;
	card.className = "proceso-card";
	card.style.backgroundColor = proceso.color;
	card.innerHTML = `
		<span>${proceso.id}</span>
		<small>Ráfaga: ${proceso.rafaga}s</small>
	`;

	contenedorNuevos.appendChild(card);
}

////////////////////////////////////////////////////////////////////////////////////

function siguientePaso() {
// Obtenemos el algoritmo seleccionado
	const algoritmo = document.getElementById("algoritmo").value;

// 1. Mover procesos de “Nuevos” a “listos”
// En esta simulación simple, todos los que que llegan pasan al estado listos

	procesos.forEach(p => {
		if (p.estado === 'NUEVO') {
		     p.estado = 'LISTO';
		     moverVisualmente(p.id, 'listo');
        }
     });


// Aqui es donde insertaremos la Lógica de FIFO, SJF o RR


// Agregamos un estructura "Si el procesador esta libre"

if (!procesoEnCpu){
	let colalistos = procesos.filter(p => p.estado === 'LISTO');

	if(colalistos.length > 0){

		// LOGICA DE FIFO
		if (algoritmo === "FIFO"){
			procesoEnCpu = colalistos[0];
		}
		// LOGICA DE SJF
		else if (algoritmo === "SJF"){
			colalistos.sort((a,b) => a.rafaga - b.rafaga);
			procesoEnCpu = colalistos[0];
		}
		// LOGIA DE RR
		else if (algoritmo === "RoRo"){
			procesoEnCpu = colalistos[0];
			contadorQuantum = 0; //Reiniciamos el turno para RR
		}

		// Si seleccionamos uno, lo movemos a ejecución

		if (procesoEnCpu) {
			procesoEnCpu.estado = 'EJECUCION';
			moverVisualmente(procesoEnCpu.id, 'ejecucion');
		}
	}
}

	// LOGICA de ejecución y descuento de tiempo

	if (procesoEnCpu) {
		// 1. Descontamos el tiempo de ráfaga y aumentar tiempo en CPU (Quantum)
		procesoEnCpu.tiempoRestante--;
		contadorQuantum++;

		// 2. Actualizamos visualmente la tarjeta en el tablero

		const tarjeta = document.getElementById(`card-${procesoEnCpu.id}`);
		if (tarjeta) {
			tarjeta.querySelector("small").innerText = `Ráfaga: ${procesoEnCpu.tiempoRestante}s`;
		}
		// 3. Caso A: el proceso ha terminado su tarea
		if (procesoEnCpu.tiempoRestante <= 0){
			procesoEnCpu.estado = 'TERMINADO'
			moverVisualmente(procesoEnCpu.id, 'terminado');
			procesoEnCpu = null; //liberamos la CPU
		}

		// 4. Caso B: Salida por fin de Quantum (Aplica solo para RR)
		else if (algoritmo === "RoRo" && contadorQuantum >= quantum) {
			procesoEnCpu.estado = 'LISTO';

			// Re-encolar: movemos al final de lista para que otros pasen
			const pExpulsado = procesoEnCpu;
			procesos.splice(procesos.indexOf(pExpulsado), 1);
			procesos.push(pExpulsado);

			moverVisualmente(pExpulsado.id, 'listo');
			procesoEnCpu = null; //liberar la CPU para el siguiente en la cola
		}
	}



////////////////////////////////////////////////////////////////////////////////////////
// Incrementar el reloj global

	tiempoActual++;
	console.log("Reloj del sistema: " + tiempoActual + "s");

////////////////
// Detener automáticamente si no hay procesos pendientes ni en CPU

const procesosPendientes = procesos.filter(p => p.estado !== 'TERMINADO').length;
if (procesosPendientes === 0 && !procesoEnCpu && intervaloSimulacion){
	iniciarSimulacion(); // llama a la funcion para pausar y limpiar el intervalo
	console.log("Simulación Finalizada: Tablero vacío");
}

//////////////
     
}

//////////////


function moverVisualmente(id, nuevoEstadoId) {
	const card = document.getElementById(`card-${id}`);
	const nuevoContenedor = document.querySelector(`#${nuevoEstadoId} .contenedor`);

	if (card && nuevoContenedor) {
	     nuevoContenedor.appendChild(card); // El CSS se encarga de la transición
	}
}

// Programar el botón "iniciar" para que ejecute los procesos automaticamente

function iniciarSimulacion () {
	const boton = document.querySelector("button[onclick='iniciarSimulacion()']");

	if (intervaloSimulacion === null){
		intervaloSimulacion = setInterval(siguientePaso, 1000);
		boton.innerText = "Pausar";
		boton.style.backgroundColor = "#e67e22";
		console.log("Simulación Iniciada");
	}
	else {
		clearInterval(intervaloSimulacion);
		intervaloSimulacion = null;
		boton.innerText = "Iniciar"
		boton.style.backgroundColor = "";
		console.log("Simulación Pausada");
	}		
}

/// Creamos la funcion para reiniciar nuestro simulador

function reiniciarSimulador(){
	// 1. Detener cualquier simulación activa
	if(intervaloSimulacion){
		clearInterval(intervaloSimulacion);
		intervaloSimulacion = null;
	}

	// 2. Resetear variables globales
	procesos = [];
	contadorId = 1;
	procesoEnCpu = null;
	tiempoActual = 0;
	contadorQuantum = 0;

	// 3. LImpiar visualmente el tablero
	const columnas = ['nuevo', 'listo', 'ejecucion', 'terminado'];
	columnas.forEach(id => {
		const selector = `#${id} .contenedor`;
		const contenedor = document.querySelector(selector);
		if (contenedor){
			contenedor.innerHTML = ""; //borramos las tarjetas fisicamente
		}
	});

	// 4. Resetear el botón de inicio
	const botonInicio = document.querySelector("button[onclick='iniciarSimulacion()']");
	if (botonInicio) {
		botonInicio.innerText = "Iniciar";
		botonInicio.style.backgroundColor ="";//vuelve al color original
	}
		
	console.log("Sistema reiniciado con éxito.");
}	
	
