"use strict";

(() => {
  const AJUSTES = {
    colunas: 2,
    proporcao: 0.6,
    telas: 3.6,
    curva: 100,
    folgaTopo: 0.18,
    folgaBase: 0.1,
  };

  const limitar = (valor, minimo = 0, maximo = 1) =>
    Math.min(maximo, Math.max(minimo, valor));
  const suavizar = (t) => t * t * (3 - 2 * t);

  const criar = (tag, classe) => {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    return elemento;
  };

  const criarConteudo = ({ titulo, texto }) => {
    const face = criar("div", "carta-face");
    const miolo = criar("div", "carta-miolo");
    const nome = criar("span", "carta-titulo");
    const descricao = criar("span", "carta-texto");
    nome.textContent = titulo;
    descricao.textContent = texto;
    miolo.append(nome, descricao);
    face.append(miolo);
    return face;
  };

  const criarFace = (modelo) => {
    const base = criar("div", "face-camada");
    const luz = criar("div", "face-camada face-luz");
    base.append(modelo.cloneNode(true));
    luz.append(modelo.cloneNode(true));
    return [
      base,
      luz,
      criar("span", "face-sombra"),
      criar("span", "face-borda face-borda-direita"),
      criar("span", "face-borda face-borda-esquerda"),
    ];
  };

  const criarCarta = (item) => {
    const carta = criar("div", "carta");
    carta.append(...criarFace(criarConteudo(item)));
    return carta;
  };

  const montar = (secao) => {
    const itens = [...secao.querySelectorAll(".lista-tratamentos > div")].map(
      (bloco) => ({
        titulo: bloco.querySelector("dt").textContent.trim(),
        texto: bloco.querySelector("dd").textContent.trim(),
      }),
    );

    const palco = criar("div", "baralho-palco");
    const fundo = criar("div", "baralho-fundo");
    const brilho = criar("div", "baralho-brilho");
    const pe = criar("div", "baralho-pe");
    const luz = criar("div", "baralho-luz");
    const mesa = criar("div", "baralho-mesa");
    const cartas = itens.map(criarCarta);

    [fundo, brilho, pe, luz, mesa].forEach((camada) =>
      camada.setAttribute("aria-hidden", "true"),
    );
    mesa.append(...cartas);
    palco.append(fundo, brilho, pe, secao.querySelector(".tratamentos-cabeca"), luz, mesa);
    secao.prepend(palco);
    secao.classList.add("com-baralho");

    return { palco, luz, cartas };
  };

  const animar = (secao, { palco, luz, cartas }) => {
    const total = cartas.length;
    let anterior = performance.now();
    let progresso = -1;
    let largura = 0;
    let altura = 0;
    let tamanho = { w: 0, h: 0 };
    let grade = [];
    let excesso = 0;
    let lados = [];
    let caixa = { y: 0, h: 0 };
    let rodando = false;
    let visivel = true;
    const brilho = { x: 0, y: 0, alvoX: 0, alvoY: 0 };

    const diagramar = () => {
      largura = palco.clientWidth;
      altura = palco.clientHeight;
      const { colunas, proporcao, telas, folgaTopo, folgaBase } = AJUSTES;
      const celular = largura < 640;
      const cols = celular ? 1 : Math.min(colunas, total);
      const linhas = Math.ceil(total / cols);
      const espaco = celular ? 14 : Math.min(22, Math.max(12, largura * 0.014));
      const livreL = Math.min(largura * 0.9, 1100);
      const livreA = altura * (1 - folgaTopo - folgaBase);
      const w = celular
        ? Math.min(livreL, 520)
        : Math.min(
            (livreL - espaco * (cols - 1)) / cols,
            (livreA - espaco * (linhas - 1)) / linhas / proporcao,
          );
      tamanho = { w, h: w * proporcao };
      const totalL = cols * w + (cols - 1) * espaco;
      const totalA = linhas * tamanho.h + (linhas - 1) * espaco;
      excesso = Math.max(0, totalA - livreA);
      const topo = altura * folgaTopo + Math.max(0, (livreA - totalA) / 2) - altura / 2;

      lados = cartas.map((_, i) =>
        cols === 1 ? (i % 2 ? 1 : -1) : i % cols < cols / 2 ? -1 : 1,
      );
      grade = cartas.map((_, i) => {
        const linha = Math.floor(i / cols);
        const coluna = i % cols;
        return {
          x: -totalL / 2 + coluna * (w + espaco) + w / 2,
          y: topo + linha * (tamanho.h + espaco) + tamanho.h / 2,
        };
      });
      caixa = { y: topo, h: totalA };
      cartas.forEach((carta) => {
        carta.style.width = `${w}px`;
        carta.style.height = `${tamanho.h}px`;
        carta.style.margin = `${-tamanho.h / 2}px 0 0 ${-w / 2}px`;
      });
      palco.style.perspective = `${Math.max(900, largura * 1.1)}px`;
      secao.style.height = `calc(${telas} * 100svh + ${Math.round(excesso * 1.6)}px)`;
    };

    const desenhar = (agora) => {
      const dt = Math.min(0.05, (agora - anterior) / 1000);
      anterior = agora;

      const retangulo = secao.getBoundingClientRect();
      const alvo = limitar(-retangulo.top / Math.max(1, retangulo.height - altura));
      progresso =
        progresso < 0 ? alvo : progresso + (alvo - progresso) * (1 - Math.exp(-dt * 7));
      palco.style.setProperty("--p", progresso.toFixed(4));

      const INICIO = 0.04;
      const VOO = total > 1 ? (0.8 - INICIO) / (1 + (total - 1) * 0.32) : 0.76;
      const PASSO = VOO * 0.32;
      const subida = limitar(
        (progresso - (INICIO + VOO * 0.8)) / (0.95 - (INICIO + VOO * 0.8)),
      );
      const deslocamento = excesso * suavizar(subida);

      let pousadas = 0;
      cartas.forEach((carta, i) => {
        const destino = { x: grade[i].x, y: grade[i].y - deslocamento };
        const lado = lados[i];
        const corrida = (progresso - INICIO - i * PASSO) / VOO;
        const t = limitar(corrida);
        const e = 1 - (1 - t) ** 1.45;
        const u = 1 - e;
        const origem = {
          x: destino.x + lado * largura * 0.2,
          y: altura / 2 + tamanho.h * 0.75 + altura * 0.08,
        };
        const meio = { x: destino.x + lado * largura * 0.03, y: destino.y + altura * 0.3 };
        const x = u * u * origem.x + 2 * u * e * meio.x + e * e * destino.x;
        const y = u * u * origem.y + 2 * u * e * meio.y + e * e * destino.y;
        const z = Math.sin(Math.PI * t) * 140;
        const v = (1 - t) ** 1.5;
        const rx = 28 * v;
        const ry = -lado * 62 * v ** 1.3;
        const rz = -lado * 58 * v ** 1.2;
        carta.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
        carta.style.visibility = t <= 0 ? "hidden" : "visible";

        const dobra = AJUSTES.curva * (1 - t) ** 1.2;
        const frente = Math.cos((ry * Math.PI) / 180) * Math.cos((rx * Math.PI) / 180);
        carta.style.setProperty("--sh", (0.35 * (1 - frente * frente)).toFixed(3));
        const borda = Math.min(0.32, dobra / 320).toFixed(3);
        carta.style.setProperty("--edge-r", lado < 0 ? borda : "0");
        carta.style.setProperty("--edge-l", lado < 0 ? "0" : borda);
        carta.style.setProperty(
          "--fill",
          (suavizar(limitar(t / 0.55)) * (1 - suavizar(limitar((corrida - 0.95) / 0.4)))).toFixed(3),
        );
        pousadas += suavizar(limitar((t - 0.6) / 0.4)) / total;
      });
      palco.style.setProperty("--form", pousadas.toFixed(3));

      const k = 1 - Math.exp(-dt * 6);
      brilho.x += (brilho.alvoX - brilho.x) * k;
      brilho.y += (brilho.alvoY - brilho.y) * k;
      luz.style.setProperty("--gx", `${(largura / 2 + brilho.x).toFixed(1)}px`);
      luz.style.setProperty("--gy", `${(altura / 2 + brilho.y).toFixed(1)}px`);

      const mexendo =
        Math.abs(alvo - progresso) > 1e-4 ||
        Math.abs(brilho.alvoX - brilho.x) + Math.abs(brilho.alvoY - brilho.y) > 0.5;
      if (visivel && mexendo) requestAnimationFrame(desenhar);
      else rodando = false;
    };

    const acordar = () => {
      if (rodando || !visivel) return;
      rodando = true;
      anterior = performance.now();
      requestAnimationFrame(desenhar);
    };

    new IntersectionObserver(
      ([entrada]) => {
        visivel = entrada.isIntersecting;
        acordar();
      },
      { rootMargin: "100px" },
    ).observe(secao);
    addEventListener("scroll", acordar, { passive: true });

    diagramar();
    new ResizeObserver(() => {
      diagramar();
      acordar();
    }).observe(palco);

    palco.addEventListener("pointermove", (evento) => {
      const area = palco.getBoundingClientRect();
      brilho.alvoX = evento.clientX - area.left - area.width / 2;
      brilho.alvoY = evento.clientY - area.top - area.height / 2;
      acordar();
    });
    const centralizar = () => {
      brilho.alvoX = 0;
      brilho.alvoY = caixa.y + caixa.h / 2;
      acordar();
    };
    palco.addEventListener("pointerleave", centralizar);
    centralizar();
    acordar();
  };

  const secao = document.querySelector("#tratamentos");
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const suporta = CSS.supports("transform-style", "preserve-3d") && CSS.supports("color", "color-mix(in srgb, red, blue)");
  if (!secao || semMovimento || !suporta) return;
  animar(secao, montar(secao));
})();
