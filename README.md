# Marcos Queiroz — Portfólio Interativo & Nokia Snake 3D

Portfólio pessoal de **Antonio Marcos Castro de Queiroz Silva** (`@am-castro`), Desenvolvedor Fullstack Sênior na **F13 Tecnologia** e graduando em **Ciência da Computação na UECE** (Fortaleza, CE).

## Destaques

- **Nokia 3310 Snake 3D fixo na tela (Three.js + WebGL):**
  - Arena voxel 3D retrô no clássico LCD verde Nokia com 5 fases progressivas (**Clássico Aberto**, **Arena Murada**, **Túnel Nokia II**, **Labirinto Sênior**, **Núcleo F13**) + **Turbo Infinito**.
  - 3 modos de câmera (`3D ISO`, `3D CAM`, `2D TOP`), maçã bônus temporizada, partículas 3D, recorde salvo em `localStorage`, D-Pad tátil, suporte a toque/swipe e fallback automático 2D isométrico.
  - Efeitos sonoros 8-bit sintetizados em tempo real via **Web Audio API**.
  - Ticker retrô no LCD exibindo fatos e tecnologias do perfil a cada pontuação.
- **Modo Automático (Auto Tour):**
  - Apresenta automaticamente todas as seções do portfólio (Hero, Sobre, categorias de Skills, destaque de Projetos, Serviços e Contato) com barra de controle flutuante (Pausar/Retomar, Anterior/Próximo, velocidade `1x`/`1.5x`) enquanto o visitante joga Snake 3D sem interrupção.
- **Trilíngue (PT-BR / EN / DE):** alternância instantânea com persistência em `localStorage` e redirecionamento compatível em `/en/` e `/de/`.
- **Zero Build Step (GitHub Pages Ready):** HTML5 semântico, CSS3 moderno, ES Modules e Three.js empacotado localmente em `assets/vendor/three.module.min.js`.

## Estrutura

```text
.
├── index.html
├── en/index.html
└── assets/
    ├── css/portfolio.css
    ├── images/
    ├── js/
    │   ├── audio.js
    │   ├── automode.js
    │   ├── data.js
    │   ├── i18n.js
    │   ├── main.js
    │   └── snake3d.js
    └── vendor/three.module.min.js
```

## Executar localmente

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000`.

## Contato

- **Email:** antoniomarcos.job@gmail.com
- **LinkedIn:** [linkedin.com/in/antoniosoft](https://www.linkedin.com/in/antoniosoft/)
- **GitHub:** [github.com/am-castro](https://github.com/am-castro)
