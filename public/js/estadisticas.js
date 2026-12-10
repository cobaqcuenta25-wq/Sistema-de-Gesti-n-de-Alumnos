const ESTAD = (() => {
    const PLANTELES = [{ id: 'P10', nombre: 'Plantel 10 San Juan del Río' }];

    const PERIODOS = [
        { id: '2026-SEP-DIC', nombre: '2026- Sep-Dic' },
        { id: '2026-FEB-JUN', nombre: '2026- Feb-Jun' },
        { id: '2025-SEP-DIC', nombre: '2025- Sep-Dic' }
    ];

    const MATERIAS = ['Matemáticas IV', 'Física II', 'Química I', 'Inglés III'];

    const GRUPOS = {
        1: ['101', '102', '103', '104'],
        2: ['201', '202', '203', '204'],
        3: ['301', '302', '303'],
        4: ['401', '402', '403', '404'],
        5: ['501', '502', '503'],
        6: ['601', '602', '605']
    };

    const TOTALES = {
        '2026-SEP-DIC': { matricula: 1248, irregulares: 148, reprobados: 278, previos: 256, materias: [342, 265, 198, 121] },
        '2026-FEB-JUN': { matricula: 1236, irregulares: 161, reprobados: 263, previos: 251, materias: [318, 251, 187, 133] },
        '2025-SEP-DIC': { matricula: 1205, irregulares: 139, reprobados: 247, previos: 238, materias: [301, 240, 176, 118] }
    };

    function semilla(texto) {
        let h = 2166136261;
        for (const ch of texto) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
        return h >>> 0;
    }

    function aleatorio(seed) {
        return function () {
            seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
            let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function repartir(total, pesos) {
        const suma = pesos.reduce((s, p) => s + p, 0);
        const brutos = pesos.map((p) => (p / suma) * total);
        const base = brutos.map(Math.floor);
        const resto = total - base.reduce((s, v) => s + v, 0);
        brutos.map((v, i) => ({ i, f: v - Math.floor(v) }))
            .sort((a, b) => b.f - a.f)
            .slice(0, resto)
            .forEach((x) => { base[x.i] += 1; });
        return base;
    }

    function datosPorGrupo(periodo) {
        const tot = TOTALES[periodo] || TOTALES['2026-SEP-DIC'];
        const lista = [];
        Object.keys(GRUPOS).forEach((sem) => GRUPOS[sem].forEach((g) => lista.push({ semestre: Number(sem), grupo: g })));
        const rnd = aleatorio(semilla(periodo));
        const w = () => lista.map(() => 0.6 + rnd() * 0.8);
        const matricula = repartir(tot.matricula, lista.map(() => 0.85 + rnd() * 0.3));
        const irregulares = repartir(tot.irregulares, w());
        const reprobados = repartir(tot.reprobados, w());
        const previos = repartir(tot.previos, w());
        const materias = tot.materias.map((t) => repartir(t, w()));
        return lista.map((g, i) => ({
            ...g,
            matricula: matricula[i], irregulares: irregulares[i],
            reprobados: reprobados[i], previos: previos[i],
            materias: materias.map((m) => m[i])
        }));
    }

    function estadisticas(plantel, periodo, filtro) {
        let grupos = datosPorGrupo(periodo);
        if (filtro && filtro.startsWith('S')) grupos = grupos.filter((g) => g.semestre === Number(filtro.slice(1)));
        if (filtro && filtro.startsWith('G')) grupos = grupos.filter((g) => g.grupo === filtro.slice(1));
        const s = (k) => grupos.reduce((acc, g) => acc + g[k], 0);
        const matricula = s('matricula');
        const reprob = matricula ? (s('reprobados') / matricula) * 100 : 0;
        const prev = matricula ? (s('previos') / matricula) * 100 : 0;
        return {
            matricula,
            irregulares: s('irregulares'),
            pctIrregulares: matricula ? (s('irregulares') / matricula) * 100 : 0,
            indiceReprobacion: reprob,
            variacion: Math.round(reprob * 10) / 10 - Math.round(prev * 10) / 10,
            materias: MATERIAS.map((nombre, i) => ({ nombre, valor: grupos.reduce((acc, g) => acc + g.materias[i], 0) }))
        };
    }

    return { PLANTELES, PERIODOS, GRUPOS, estadisticas };
})();