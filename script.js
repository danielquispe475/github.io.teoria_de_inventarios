// Configurar MathJax
window.MathJax = {
    tex: {
        inlineMath: [['$', '$'], ['\\(', '\\)']],
        displayMath: [['$$', '$$'], ['\\[', '\\]']],
        processEscapes: true
    },
    svg: {
        fontCache: 'global'
    }
};

// Cambiar entre modelos
document.querySelectorAll('.model-btn').forEach(button => {
    button.addEventListener('click', function() {
        // Remover clase active de todos los botones
        document.querySelectorAll('.model-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Agregar clase active al botón clickeado
        this.classList.add('active');
        
        // Ocultar todos los formularios
        document.querySelectorAll('.input-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Mostrar el formulario correspondiente
        const model = this.getAttribute('data-model');
        document.getElementById(`${model}-form`).classList.add('active');
    });
});

// Manejar cambio entre h directo y calculado para Sin Faltantes
document.querySelectorAll('input[name="tipo-h-sf"]').forEach(radio => {
    radio.addEventListener('change', function() {
        if (this.value === 'directo') {
            document.getElementById('h-directo-sf').style.display = 'block';
            document.getElementById('h-calcular-sf').style.display = 'none';
        } else {
            document.getElementById('h-directo-sf').style.display = 'none';
            document.getElementById('h-calcular-sf').style.display = 'block';
        }
    });
});

// Manejar cambio entre h directo y calculado para Con Faltantes
document.querySelectorAll('input[name="tipo-h-cf"]').forEach(radio => {
    radio.addEventListener('change', function() {
        if (this.value === 'directo') {
            document.getElementById('h-directo-cf').style.display = 'block';
            document.getElementById('h-calcular-cf').style.display = 'none';
        } else {
            document.getElementById('h-directo-cf').style.display = 'none';
            document.getElementById('h-calcular-cf').style.display = 'block';
        }
    });
});

// Obtener h según la opción seleccionada
function obtenerH(modelo) {
    const tipoH = document.querySelector(`input[name="tipo-h-${modelo}"]:checked`).value;
    
    if (tipoH === 'directo') {
        return parseFloat(document.getElementById(`costo-mantenimiento-directo-${modelo}`).value);
    } else {
        const c = parseFloat(document.getElementById(`costo-unitario-${modelo}`).value);
        const y = parseFloat(document.getElementById(`tasa-mantenimiento-${modelo}`).value) / 100;
        return c * y;
    }
}

// Función para redondear a entero
function redondearEntero(valor) {
    return Math.round(valor);
}

// Calcular modelo sin faltantes
function calcularSinFaltantes() {
    // Obtener valores
    const D = parseFloat(document.getElementById('demanda-sf').value);
    const K = parseFloat(document.getElementById('costo-pedido-sf').value);
    const h = obtenerH('sf');
    const diasLaborales = parseFloat(document.getElementById('dias-laborales-sf').value);
    const L = parseFloat(document.getElementById('plazo-entrega-sf').value);
    
    // Validar datos
    if (!D || !K || !h || !diasLaborales || !L) {
        alert('Por favor, complete todos los campos');
        return;
    }
    
    // Calcular Q* y redondear
    const QCalculado = Math.sqrt((2 * D * K) / h);
    const Q = redondearEntero(QCalculado);
    
    // Calcular N*
    const N = D / Q;
    
    // Calcular T*
    const T = diasLaborales / N;
    
    // Calcular demanda diaria
    const d = D / diasLaborales;
    
    // Calcular ROP
    const ROP = d * L;
    
    // Calcular costos
    const costoPedido = K * (D / Q);
    const costoMantenimiento = h * (Q / 2);
    const costoTotal = costoPedido + costoMantenimiento;
    
    // Mostrar resultados
    mostrarResultadosSinFaltantes({
        D, K, h, diasLaborales, L, Q, N, T, d, ROP, 
        costoPedido, costoMantenimiento, costoTotal,
        QCalculado
    });
}

// Calcular modelo con faltantes
function calcularConFaltantes() {
    // Obtener valores
    const D = parseFloat(document.getElementById('demanda-cf').value);
    const K = parseFloat(document.getElementById('costo-pedido-cf').value);
    const h = obtenerH('cf');
    const p = parseFloat(document.getElementById('costo-faltante-cf').value);
    const diasLaborales = parseFloat(document.getElementById('dias-laborales-cf').value);
    
    // Validar datos
    if (!D || !K || !h || !p || !diasLaborales) {
        alert('Por favor, complete todos los campos');
        return;
    }
    
    // Calcular Q* y S* y redondear
    const QCalculado = Math.sqrt((2 * D * K) / h) * Math.sqrt((h + p) / p);
    const SCalculado = Math.sqrt((2 * D * K) / h) * Math.sqrt(p / (h + p));
    
    const Q = redondearEntero(QCalculado);
    const S = redondearEntero(SCalculado);
    
    // Calcular faltantes máximos
    const faltantesMaximos = Q - S;
    
    // Calcular N*
    const N = D / Q;
    
    // Calcular T*
    const T = diasLaborales / N;
    
    // Calcular costo total
    const costoTotal = Math.sqrt(2 * D * K * h * (p / (h + p)));
    
    // Calcular costos detallados
    const costoPedido = K * (D / Q);
    const costoMantenimiento = h * (Math.pow(S, 2) / (2 * Q));
    const costoFaltante = p * (Math.pow(Q - S, 2) / (2 * Q));
    
    // Mostrar resultados
    mostrarResultadosConFaltantes({
        D, K, h, p, diasLaborales, Q, S, faltantesMaximos, N, T, 
        costoTotal, costoPedido, costoMantenimiento, costoFaltante,
        QCalculado, SCalculado
    });
}

// Mostrar resultados para modelo sin faltantes
function mostrarResultadosSinFaltantes(data) {
    const formulasHTML = `
        <div class="formula-section">
            <div class="formula-title">🧮 Fórmulas Matemáticas Utilizadas</div>
            
            <div class="formula-item">
                <div class="formula-expression">$$Q^* = \\sqrt{\\frac{2DK}{h}}$$</div>
                <div class="formula-calculation">Cálculo: Q* = √(2 × ${data.D} × ${data.K} / ${data.h.toFixed(2)}) = ${data.QCalculado.toFixed(2)}</div>
                <div class="formula-result">Q* Redondeado = ${data.Q} unidades</div>
            </div>
            
            <div class="formula-item">
                <div class="formula-expression">$$N^* = \\frac{D}{Q^*}$$</div>
                <div class="formula-calculation">Cálculo: N* = ${data.D} / ${data.Q} = ${data.N.toFixed(2)}</div>
                <div class="formula-result">N* = ${data.N.toFixed(2)} pedidos/año</div>
            </div>
            
            <div class="formula-item">
                <div class="formula-expression">$$T^* = \\frac{\\text{Días Laborales}}{N^*}$$</div>
                <div class="formula-calculation">Cálculo: T* = ${data.diasLaborales} / ${data.N.toFixed(2)} = ${data.T.toFixed(2)}</div>
                <div class="formula-result">T* = ${data.T.toFixed(2)} días</div>
            </div>
            
            <div class="formula-item">
                <div class="formula-expression">$$ROP = d \\times L = \\frac{D}{\\text{Días}} \\times L$$</div>
                <div class="formula-calculation">Cálculo: ROP = (${data.D} / ${data.diasLaborales}) × ${data.L} = ${data.d.toFixed(2)} × ${data.L}</div>
                <div class="formula-result">ROP = ${data.ROP.toFixed(2)} unidades</div>
            </div>
            
            <div class="formula-item">
                <div class="formula-expression">$$CT = K \\times \\frac{D}{Q} + h \\times \\frac{Q}{2}$$</div>
                <div class="formula-calculation">Cálculo: CT = ${data.K} × (${data.D}/${data.Q}) + ${data.h.toFixed(2)} × (${data.Q}/2)</div>
                <div class="formula-result">CT = $${data.costoTotal.toFixed(2)}</div>
            </div>
        </div>
    `;
    
    const resultsHTML = `
        <div class="results-grid">
            <div class="result-item">
                <div class="result-label">Cantidad Óptima de Pedido (Q*)</div>
                <div class="result-value">${data.Q} unidades</div>
            </div>
            <div class="result-item">
                <div class="result-label">Número de Pedidos al Año (N*)</div>
                <div class="result-value">${data.N.toFixed(2)}</div>
            </div>
            <div class="result-item">
                <div class="result-label">Tiempo entre Pedidos (T*)</div>
                <div class="result-value">${data.T.toFixed(2)} días</div>
            </div>
            <div class="result-item">
                <div class="result-label">Punto de Reorden (ROP)</div>
                <div class="result-value">${data.ROP.toFixed(2)} unidades</div>
            </div>
            <div class="result-item">
                <div class="result-label">Costo de Pedido Anual</div>
                <div class="result-value">$${data.costoPedido.toFixed(2)}</div>
            </div>
            <div class="result-item">
                <div class="result-label">Costo de Mantenimiento Anual</div>
                <div class="result-value">$${data.costoMantenimiento.toFixed(2)}</div>
            </div>
            <div class="result-item">
                <div class="result-label">Costo Total Anual</div>
                <div class="result-value">$${data.costoTotal.toFixed(2)}</div>
            </div>
        </div>
    `;
    
    document.getElementById('formulas').innerHTML = formulasHTML;
    document.getElementById('results').innerHTML = resultsHTML;
    document.getElementById('results-section').classList.add('active');
    
    // Reprocesar MathJax
    if (window.MathJax) {
        MathJax.typeset();
    }
}

// Mostrar resultados para modelo con faltantes
function mostrarResultadosConFaltantes(data) {
    const formulasHTML = `
        <div class="formula-section">
            <div class="formula-title">🧮 Fórmulas Matemáticas Utilizadas</div>
            
            <div class="formula-item">
                <div class="formula-expression">$$Q^* = \\sqrt{\\frac{2DK}{h}} \\times \\sqrt{\\frac{h + p}{p}}$$</div>
                <div class="formula-calculation">Cálculo: Q* = √(2×${data.D}×${data.K}/${data.h.toFixed(2)}) × √((${data.h.toFixed(2)}+${data.p})/${data.p}) = ${data.QCalculado.toFixed(2)}</div>
                <div class="formula-result">Q* Redondeado = ${data.Q} unidades</div>
            </div>
            
            <div class="formula-item">
                <div class="formula-expression">$$S^* = \\sqrt{\\frac{2DK}{h}} \\times \\sqrt{\\frac{p}{h + p}}$$</div>
                <div class="formula-calculation">Cálculo: S* = √(2×${data.D}×${data.K}/${data.h.toFixed(2)}) × √(${data.p}/(${data.h.toFixed(2)}+${data.p})) = ${data.SCalculado.toFixed(2)}</div>
                <div class="formula-result">S* Redondeado = ${data.S} unidades</div>
            </div>
            
            <div class="formula-item">
                <div class="formula-expression">$$Faltantes_{max} = Q^* - S^*$$</div>
                <div class="formula-calculation">Cálculo: Faltantes = ${data.Q} - ${data.S} = ${data.faltantesMaximos}</div>
                <div class="formula-result">Faltantes Máximos = ${data.faltantesMaximos} unidades</div>
            </div>
            
            <div class="formula-item">
                <div class="formula-expression">$$N^* = \\frac{D}{Q^*}$$</div>
                <div class="formula-calculation">Cálculo: N* = ${data.D} / ${data.Q} = ${data.N.toFixed(2)}</div>
                <div class="formula-result">N* = ${data.N.toFixed(2)} pedidos/año</div>
            </div>
            
            <div class="formula-item">
                <div class="formula-expression">$$CT^* = \\sqrt{2DKh \\times \\frac{p}{h + p}}$$</div>
                <div class="formula-calculation">Cálculo: CT* = √(2×${data.D}×${data.K}×${data.h.toFixed(2)}×(${data.p}/(${data.h.toFixed(2)}+${data.p})))</div>
                <div class="formula-result">CT* = $${data.costoTotal.toFixed(2)}</div>
            </div>
        </div>
    `;
    
    const resultsHTML = `
        <div class="results-grid">
            <div class="result-item">
                <div class="result-label">Cantidad Óptima de Pedido (Q*)</div>
                <div class="result-value">${data.Q} unidades</div>
            </div>
            <div class="result-item">
                <div class="result-label">Inventario Máximo (S*)</div>
                <div class="result-value">${data.S} unidades</div>
            </div>
            <div class="result-item">
                <div class="result-label">Faltantes Máximos</div>
                <div class="result-value">${data.faltantesMaximos} unidades</div>
            </div>
            <div class="result-item">
                <div class="result-label">Número de Pedidos al Año (N*)</div>
                <div class="result-value">${data.N.toFixed(2)}</div>
            </div>
            <div class="result-item">
                <div class="result-label">Tiempo entre Pedidos (T*)</div>
                <div class="result-value">${data.T.toFixed(2)} días</div>
            </div>
            <div class="result-item">
                <div class="result-label">Costo de Pedido Anual</div>
                <div class="result-value">$${data.costoPedido.toFixed(2)}</div>
            </div>
            <div class="result-item">
                <div class="result-label">Costo de Mantenimiento Anual</div>
                <div class="result-value">$${data.costoMantenimiento.toFixed(2)}</div>
            </div>
            <div class="result-item">
                <div class="result-label">Costo por Faltante Anual</div>
                <div class="result-value">$${data.costoFaltante.toFixed(2)}</div>
            </div>
            <div class="result-item">
                <div class="result-label">Costo Total Anual (CT*)</div>
                <div class="result-value">$${data.costoTotal.toFixed(2)}</div>
            </div>
        </div>
    `;
    
    document.getElementById('formulas').innerHTML = formulasHTML;
    document.getElementById('results').innerHTML = resultsHTML;
    document.getElementById('results-section').classList.add('active');
    
    // Reprocesar MathJax
    if (window.MathJax) {
        MathJax.typeset();
    }
}

// Volver a calcular
function volverACalcular() {
    document.getElementById('results-section').classList.remove('active');
    // Limpiar formularios
    document.querySelectorAll('input').forEach(input => {
        if (input.type !== 'radio') {
            input.value = '';
        }
    });
}