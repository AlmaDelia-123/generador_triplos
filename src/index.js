import '../dist/public/css/main.css';
  const historialOperaciones = [];
  // Convierte infija a postfija
  const infijaAPostfija = expr => {//convierte de A+B*C-(D/E) a ABC*E/D-+
    const prioridad = { 
      '+': 1, 
      '-': 1, 
      '*': 2, 
      '/': 2 
    };
    
    const salida = [];//Guarda los tokens ya en orden postfijo
    const pila = [];//Guarda operadores temporalmente mientras se evalúan prioridades
    
    const tokens = expr.match(/\d+(\.\d+)?|[+\-*/()]/g) || [];//divide la expresion en tokens ejemplo: "3 + 4 * 2 / ( 1 - 5 )" => ["3", "+", "4", "*", "2", "/", "(", "1", "-", "5", ")"]
    
    for (const token of tokens) {
      if (!isNaN(token)) salida.push(token);
      else if (token === '(') pila.push(token);
      else if (token === ')') {
        while (pila.length && pila.at(-1) !== '(') salida.push(pila.pop());
        pila.pop();
      } else {
        while (pila.length && prioridad[pila.at(-1)] >= prioridad[token]) salida.push(pila.pop());
        pila.push(token);
      }
    }
    while (pila.length) salida.push(pila.pop());
    return salida;
  };
  
  // Genera Cuádruplos y Triplos desde la postfija
  const generarCuadruplosYTriplos = postfija => {
    const cuadruplos = [];
    const triplos = [];
    const pila = [];
    let tempCount = 1;
    
    for (const token of postfija) {
      if (!isNaN(token)) {
        pila.push(token);
      } else {
        const arg2 = pila.pop();
        const arg1 = pila.pop();
        const temp = `t${tempCount++}`;
        cuadruplos.push({ op: token, arg1, arg2, res: temp });
        triplos.push({ op: token, arg1, arg2 });
        pila.push(temp);
      }
    }
    cuadruplos.push({ op: '=', arg1: '', arg2: pila.pop(), res: 'r' });
    triplos.push({ op: '=', arg1: '', arg2: 'Resultado' });
    return { cuadruplos, triplos };
  };
  
  const evaluarExpresion = expr => {
    try {
      // Función segura, sin acceso a variables globales
      return new Function(`return (${expr})`)();
    } catch {
      throw new Error("Expresión inválida");
    }
  };
  
  // Crear tabla HTML
  const crearTabla = (lista, titulo, esTriplo = false) => `
    <h6 class="mt-3">${titulo}</h6>
    <table class="table table-bordered text-center">
      <thead class="table-secondary">
        <tr>
          <th>#</th>
          <th>Op</th>
          <th>Arg1</th>
          <th>Arg2</th>
          ${esTriplo ? '' : '<th>Res</th>'}
        </tr>
      </thead>
      <tbody>
        ${lista.map((c, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${c.op}</td>
            <td>${c.arg1}</td>
            <td>${c.arg2}</td>
            ${esTriplo ? '' : `<td>${c.res}</td>`}
          </tr>`).join('')}
      </tbody>
    </table>
  `;
  // Mostrar historial
  const actualizarHistorial = () => {
    const historialDiv = document.getElementById("historial");
    historialDiv.innerHTML = historialOperaciones.length
    ? historialOperaciones.map((item, i) =>
      `<div class="border-bottom py-1">
            <strong>${i + 1}.</strong> ${item.expr} = 
            <b>${item.resultado}</b> (${item.modo})
          </div>`
  ).join('')
  : "<em>Sin operaciones aún.</em>";
};
// Función principal de cálculo
const calcular = () => {
  const expr = document.getElementById("expresion").value.trim();
  const modo = document.getElementById("modo").value;
  
  if (!expr) {
    alert("Por favor ingresa una expresión.");
    return;
  }
  
  if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
    alert("Solo se permiten números y operadores aritméticos (+ - * / ()).");
    return;
  }
  
  const postfija = infijaAPostfija(expr);
  const { cuadruplos, triplos } = generarCuadruplosYTriplos(postfija);
  let resultado;
  
  try {
    resultado = evaluarExpresion(expr);
  } catch {
    alert("Error en la expresión.");
    return;
  }
  
  document.getElementById("resultado").textContent = resultado;
  
  let html = "";
  if (modo === "cuadruplos" || modo === "ambos")
    html += crearTabla(cuadruplos, "Cuádruplos");
  if (modo === "triplos" || modo === "ambos")
    html += crearTabla(triplos, "Triplos", true);
  document.getElementById("tablaContainer").innerHTML = html;
  
  historialOperaciones.unshift({ expr, resultado, modo });
  actualizarHistorial();
};

// Limpiar interfaz
const limpiar = () => {
  document.getElementById("expresion").value = "";
  document.getElementById("resultado").textContent = "";
  document.getElementById("tablaContainer").innerHTML = "";
};

document.getElementById("btn_calcular").addEventListener("click", calcular);
document.getElementById("btn_Limpiar").addEventListener("click", limpiar);
actualizarHistorial();
