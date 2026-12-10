(function () {
    const $ = (id) => document.getElementById(id);
    const fPlantel = $('fPlantel');
    const fPeriodo = $('fPeriodo');
    const fGrupo = $('fGrupo');
    const plot = $('plot');
    const CLAVE = 'sga_cobaq_filtros';

    fPlantel.innerHTML = ESTAD.PLANTELES.map((p) => `<option value="${p.id}">${p.nombre}</option>`).join('');
    fPeriodo.innerHTML = ESTAD.PERIODOS.map((p) => `<option value="${p.id}">${p.nombre}</option>`).join('');

    let opciones = '<option value="TODOS">Todos</option>';
    Object.keys(ESTAD.GRUPOS).forEach((sem) => {
        opciones += `<optgroup label="${sem}° Semestre"><option value="S${sem}">${sem}° Semestre (todos)</option>`;
        ESTAD.GRUPOS[sem].forEach((g) => {
            opciones += `<option value="G${g}">Grupo ${g}-${g.endsWith('1') ? 'M' : 'V'}</option>`;
        });
        opciones += '</optgroup>';
    });
    fGrupo.innerHTML = opciones;

    try {
        const g = JSON.parse(sessionStorage.getItem(CLAVE) || '{}');
        if (g.periodo) fPeriodo.value = g.periodo;
        if (g.grupo) fGrupo.value = g.grupo;
    } catch (e) { }

    function escala(maximo) {
        const pasos = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500];
        const paso = pasos.find((p) => Math.ceil(maximo / p) <= 7) || 1000;
        return { paso, tope: Math.max(paso, Math.ceil(maximo / paso) * paso) };
    }

    function animar(el, destino, formato) {
        const inicio = performance.now();
        const desde = Number(el.dataset.valor || 0);
        el.dataset.valor = destino;
        (function paso(t) {
            const p = Math.min(1, (t - inicio) / 700);
            el.textContent = formato(desde + (destino - desde) * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(paso);
        })(inicio);
    }

    const entero = (v) => Math.round(v).toLocaleString('en-US');
    const porciento = (v) => `${v.toFixed(1)}%`;

    function pintar() {
        sessionStorage.setItem(CLAVE, JSON.stringify({ periodo: fPeriodo.value, grupo: fGrupo.value }));
        const st = ESTAD.estadisticas(fPlantel.value, fPeriodo.value, fGrupo.value);

        animar($('kMatricula'), st.matricula, entero);
        animar($('kIrregulares'), st.irregulares, entero);
        animar($('kReprobacion'), st.indiceReprobacion, porciento);
        $('kPctIrregulares').textContent = porciento(st.pctIrregulares);
        $('kVariacion').textContent = `${st.variacion >= 0 ? '+' : ''}${st.variacion.toFixed(1)}%`;

        if (!plot.children.length) {
            plot.innerHTML = st.materias.map((m) => `<div class="name">${m.nombre}</div><div class="track"><div class="bar" style="--w:0%"></div></div>`).join('') + '<div class="axis" id="eje"></div>';
        }
        const { paso, tope } = escala(Math.max(...st.materias.map((m) => m.valor), 1));
        const barras = plot.querySelectorAll('.bar');
        st.materias.forEach((m, i) => {
            barras[i].title = `${m.nombre}: ${m.valor} alumnos reprobados`;
            requestAnimationFrame(() => barras[i].style.setProperty('--w', `${(m.valor / tope) * 100}%`));
        });
        let eje = '';
        for (let x = 0; x <= tope; x += paso) eje += `<span>${x}</span>`;
        $('eje').innerHTML = eje;
    }

    [fPlantel, fPeriodo, fGrupo].forEach((s) => s.addEventListener('change', pintar));
    pintar();
})();