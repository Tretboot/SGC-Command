/* =====================================================================
   SGC Command · i18n-languages.js (0.40 "Chevron 9: 3D-Kanon & Planeten-Biome")
   Vollständige Mehrsprachigkeits-Engine & Sprachpakete (9 Weltsprachen):
   DE, EN, ES (Español), ZH (中文), JA (日本語), RU (Русский),
   FR (Français), PT (Português), AR (العربية).
   ===================================================================== */

const I18N_LANGUAGES = {
  de: {
    name: 'Deutsch',
    nameNative: 'Deutsch',
    flag: '🇩🇪',
    priority: 0,
    status: 'implemented',
    coverage: 'Europa (DACH)',
    viewershipNote: 'Stargate SG-1 hatte hohe Popularität in Deutschland (ProSieben / RTL II)'
  },
  en: {
    name: 'English',
    nameNative: 'English',
    flag: '🇬🇧',
    priority: 0,
    status: 'implemented',
    coverage: 'Global (Primary)',
    viewershipNote: 'Original language, worldwide distribution'
  },
  es: {
    name: 'Spanish',
    nameNative: 'Español',
    flag: '🇪🇸',
    priority: 1,
    status: 'implemented',
    coverage: 'Latin America, Spain, USA (41M+ speakers)',
    viewershipNote: 'Stargate SG-1 & Atlantis had strong ratings in Spain and Latin America'
  },
  zh: {
    name: 'Chinese',
    nameNative: '中文',
    flag: '🇨🇳',
    priority: 2,
    status: 'implemented',
    coverage: 'China, Taiwan, Singapore (1B+ speakers)',
    viewershipNote: 'Growing sci-fi market, strong Stargate community in Asia'
  },
  ja: {
    name: 'Japanese',
    nameNative: '日本語',
    flag: '🇯🇵',
    priority: 3,
    status: 'implemented',
    coverage: 'Japan (125M speakers)',
    viewershipNote: 'Strong sci-fi culture, Stargate aired on AXN / Animax'
  },
  ru: {
    name: 'Russian',
    nameNative: 'Русский',
    flag: '🇷🇺',
    priority: 4,
    status: 'implemented',
    coverage: 'Eastern Europe & CIS (150M+ speakers)',
    viewershipNote: 'Stargate SG-1 aired on TV-3, TNT and 2x2'
  },
  fr: {
    name: 'French',
    nameNative: 'Français',
    flag: '🇫🇷',
    priority: 5,
    status: 'implemented',
    coverage: 'France, Canada, Africa (280M+ speakers)',
    viewershipNote: 'Huge popularity on M6 (France) and strong Canadian production ties'
  },
  pt: {
    name: 'Portuguese',
    nameNative: 'Português',
    flag: '🇵🇹',
    priority: 6,
    status: 'implemented',
    coverage: 'Brazil, Portugal (250M+ speakers)',
    viewershipNote: 'Strong syndication ratings in Brazil and Portugal'
  },
  ar: {
    name: 'Arabic',
    nameNative: 'العربية',
    flag: '🇸🇦',
    priority: 7,
    status: 'implemented',
    coverage: 'Middle East, North Africa (420M+ speakers)',
    viewershipNote: 'Abydos & Egyptian mythology lore resonates deeply across MENA'
  }
};

const I18N_95_COVERAGE = ['en', 'es', 'zh', 'ja', 'ru', 'de', 'fr', 'pt', 'ar'];

function getImplementedLanguages() {
  return Object.keys(I18N_LANGUAGES).filter(lang => I18N_LANGUAGES[lang].status === 'implemented');
}

function getPlannedLanguages() {
  return Object.keys(I18N_LANGUAGES).filter(lang => I18N_LANGUAGES[lang].status === 'planned');
}

function getLanguagesByPriority() {
  return Object.entries(I18N_LANGUAGES)
    .sort((a, b) => a[1].priority - b[1].priority)
    .map(entry => entry[0]);
}

// Registriere die internationalen Sprachpakete (ES, FR, ZH, JA, RU, PT, AR)
if (typeof I18N !== 'undefined' && typeof I18N.add === 'function') {
  // 1. ESPAÑOL (es)
  I18N.add('es', {
    'portal.title': 'SGC Command – Comando Stargate 0.67 ("Chevron 16: cambio de guardia y marchas de guerra")',
    'portal.brand.sub': 'Comando Stargate · 0.67 · "Chevron 16: cambio de guardia y marchas de guerra"',
    'portal.nav.game': 'Juego',
    'portal.nav.wiki': 'Base de Datos y Lore',
    'portal.nav.about': 'Acerca de y Laboratorio',
    'portal.lang.btn': 'ES',
    'portal.lang.title': 'Cambiar idioma (Español)',
    'portal.game.title': '🎮 SGC Command 0.67 Instancia en Vivo',
    'portal.game.sub': 'Motor Cuádruple: Voxel Isométrico ⇄ ASCII-3D ⇄ 3D-WebGL ⇄ 2D (Tecla [V]) · SGC-AMP v2.80',
    'portal.game.openTab': '↗ Abrir en nueva pestaña',
    'portal.game.fullscreen': '⛶ Pantalla completa',
    'portal.game.status': '<b>Estado:</b> Operativo · SGC-AMP v2.80 · Remixes C&C Hell March, Lo-Fi y Foothold activos · Strudel Core en línea',
    'portal.game.controls': 'Controles: <b>WASD/Flechas</b> = Cámara · <b>Q/E</b> = Rotar 90° · <b>V</b> = Modo Gráfico (3D/ASCII/Pixel) · <b>TAB</b> = Siguiente · <b>ESC</b> = Menú',
    'portal.wiki.h2': '📚 Base de Datos y Manual del SGC',
    'portal.wiki.intro': 'Bienvenido a los archivos del Complejo Cheyenne Mountain (Nivel 28). Acceso autorizado para personal de Nivel 4+.',
    'portal.wiki.planets.h3': '🪐 Sistemas Planetarios',
    'portal.wiki.gear.h3': '🛡 Equipo Táctico',
    'portal.wiki.gear.1': '<b>Fusil de asalto FN P90:</b> Alta cadencia de fuego, alcance 5.',
    'portal.wiki.colony.h3': '🏗 Gestión de Colonias',
    'portal.footer.1': '◎ COMANDO STARGATE · SGC COMMAND 0.67 · "Chevron 16: cambio de guardia y marchas de guerra"',
    'game.clipboard.title': 'Portapapeles y Oficina de Hammond (Personal)',
    'game.research.header_title': 'Laboratorio e Investigación SGC (Nivel 19)',
    'game.save.title': 'Partidas Guardadas e Importar/Exportar',
    'game.gfx.title': 'Cambiar modo gráfico: Pixel-Voxel / ASCII-3D / 3D-WebGL / 2D (Tecla V)',
    'game.strudel.title': 'Motor de Sonido Strudel y Live-Coding',
    'game.help.title': 'Manual de Instrucciones',
    'game.sound.title': 'Sonido activado/desactivado',
    'game.go': '▶ Terminar Día',
    'game.lang.btn': 'ES',
    'game.lang.title': 'Cambiar idioma (Español)',
    'game.nav.base': '🏗 Base',
    'game.nav.map': '🗺 Mapa Estelar',
    'game.nav.colonies': '🪐 Colonias',
    'game.nav.medbay': '🏥 Enfermería',
    'game.nav.roster': '👥 Equipo y Arsenal',
    'game.nav.log': '📜 Registro',
    'game.gate.skip': 'Saltar <span>ESC / Clic</span>',
    'game.boot.sublevel': 'COMPLEJO CHEYENNE MOUNTAIN · SUBNIVEL 28',
    'game.boot.status': 'ESTADO DE LA SALA DEL PORTAL: ENERGÍA LISTA<br>SUBSISTEMA DE AUDIO Y SINTETIZADOR WEBAUDIO INICIALIZADOS',
    'game.boot.btn': '▶ CLIC / PULSAR TECLA PARA MARCAR EL PORTAL',
    'game.intro.audio': '🔊 Activar Sonido',
    'game.intro.skip': 'Saltar <span>ESC</span>',
    'game.combat.aria.map': 'Mapa táctico de misión',
    'game.combat.aria.minimap': 'Minimapa: clic para mover la vista',
    'game.combat.continue': 'Continuar',
    'game.menu.sub': 'PAUSA Y CONFIGURACIÓN DEL SISTEMA',
    'game.menu.resume': '▶ Reanudar',
    'game.menu.gfx': '🖥 Motor Gráfico',
    'game.menu.advanced': '⚙ Avanzado · Motor Gráfico (Predet.: 3D-Voxel WebGL)',
    'game.menu.gfx.webgl3d': '3D-Voxel WebGL (Predet.)',
    'game.menu.tutorial': '🎓 Iniciar Tutorial Interactivo SGC',
    'game.menu.gfx.pixel': 'Voxel Isométrico (Pixel-Art)',
    'game.menu.gfx.topdown': 'Clásico 2D Vista Superior',
    'game.menu.diff': '⚔ Dificultad',
    'game.menu.diff.easy': 'Fácil',
    'game.menu.diff.normal': 'Normal',
    'game.menu.diff.hard': 'Difícil',
    'game.menu.strudel': '🎵 Motor de Sonido Strudel y Live-Code',
    'game.menu.midi': '🎛 Controlador MIDI (Configuración Akai)',
    'game.menu.keybinds': '⌨ Teclado y Controles',
    'game.menu.clipboard': '📋 Portapapeles de Hammond (Personal)',
    'game.menu.saves': '💾 Partidas Guardadas e Importar/Exportar',
    'game.menu.help': '📖 Manual',
    'game.menu.replay': '🎬 Ver Intro de Nuevo',
    'game.menu.sound': '🔊 Sonido sí/no',
    'game.menu.newgame': '⟲ Nueva Partida',
    'game.menu.reset': '⏏ Reiniciar (sin preguntar)',
    'game.menu.foot': 'ESC = Menú · V = Modo 3D/ASCII/Pixel · Q/E = Cámara · TAB = Siguiente',
    'game.dyn.combat.res_victory': '✔ VICTORIA',
    'game.dyn.combat.res_defeat': '✘ DERROTA',
    'game.dyn.combat.res_extract': '🌀 EXTRAÍDO',
    'game.dyn.combat.cover_heavy': 'Cobertura Pesada',
    'game.dyn.combat.cover_light': 'Cobertura Ligera',
    'game.dyn.combat.cover_rubble': 'Escombros'
  });

  // 2. FRANÇAIS (fr)
  I18N.add('fr', {
    'portal.title': 'SGC Command – Stargate Command 0.67 ("Chevron 16 : changement de garde et marches de guerre")',
    'portal.brand.sub': 'Stargate Command · 0.67 · "Chevron 16 : changement de garde et marches de guerre"',
    'portal.nav.game': 'Jeu',
    'portal.nav.wiki': 'Base de Données & Lore',
    'portal.nav.about': 'À propos & Labo',
    'portal.lang.btn': 'FR',
    'portal.lang.title': 'Changer de langue (Français)',
    'portal.game.title': '🎮 SGC Command 0.67 Instance Active',
    'portal.game.sub': 'Moteur Quadruple : Voxel Isométrique ⇄ ASCII-3D ⇄ 3D-WebGL ⇄ 2D (Touche [V]) · SGC-AMP v2.80',
    'portal.game.openTab': '↗ Ouvrir dans un nouvel onglet',
    'portal.game.fullscreen': '⛶ Plein écran',
    'portal.game.status': '<b>Statut :</b> Opérationnel · SGC-AMP v2.80 · Remixes C&C Hell March, Lo-Fi & Foothold actifs · Strudel Core En Ligne',
    'portal.game.controls': 'Contrôles : <b>WASD/Flèches</b> = Caméra · <b>Q/E</b> = Rotation 90° · <b>V</b> = Mode 3D/ASCII/Pixel · <b>TAB</b> = Suivant · <b>ESC</b> = Menu',
    'portal.wiki.h2': '📚 Base de Données & Manuel du SGC',
    'portal.wiki.intro': 'Bienvenue dans les archives du Complexe de Cheyenne Mountain (Niveau 28). Accès autorisé au personnel de niveau 4+.',
    'portal.wiki.planets.h3': '🪐 Systèmes Planétaires',
    'portal.wiki.gear.h3': '🛡 Équipement Tactique',
    'portal.wiki.gear.1': '<b>Fusil d’assaut FN P90 :</b> Cadence élevée, portée 5.',
    'portal.wiki.colony.h3': '🏗 Gestion des Colonies',
    'portal.footer.1': '◎ STARGATE COMMAND · SGC COMMAND 0.67 · "Chevron 16 : changement de garde et marches de guerre"',
    'game.clipboard.title': 'Presse-papiers & Bureau de Hammond (Personnel)',
    'game.research.header_title': 'Laboratoire & Recherche SGC (Niveau 19)',
    'game.save.title': 'Sauvegardes & Import/Export',
    'game.gfx.title': 'Changer le mode graphique : Pixel-Voxel / ASCII-3D / 3D-WebGL / 2D (Touche V)',
    'game.strudel.title': 'Moteur Sonore Strudel & Live-Coding',
    'game.help.title': 'Manuel',
    'game.sound.title': 'Son activé/désactivé',
    'game.go': '▶ Finir le Jour',
    'game.lang.btn': 'FR',
    'game.lang.title': 'Changer de langue (Français)',
    'game.nav.base': '🏗 Base',
    'game.nav.map': '🗺 Carte Stellaire',
    'game.nav.colonies': '🪐 Colonies',
    'game.nav.medbay': '🏥 Infirmerie',
    'game.nav.roster': '👥 Équipe & Arsenal',
    'game.nav.log': '📜 Journal',
    'game.gate.skip': 'Passer <span>ESC / Clic</span>',
    'game.boot.sublevel': 'COMPLEXE DE CHEYENNE MOUNTAIN · SOUS-NIVEAU 28',
    'game.boot.status': 'STATUT SALLE DE LA PORTE : ÉNERGIE PRÊTE<br>SOUS-SYSTÈME AUDIO & SYNTHÉTISEUR WEBAUDIO INITIALISÉS',
    'game.boot.btn': '▶ CLIQUER / APPUYER SUR UNE TOUCHE POUR COMPOSER',
    'game.intro.audio': '🔊 Activer le Son',
    'game.intro.skip': 'Passer <span>ESC</span>',
    'game.combat.aria.map': 'Carte tactique de mission',
    'game.combat.aria.minimap': 'Minicarte : cliquer pour déplacer la vue',
    'game.combat.continue': 'Continuer',
    'game.menu.sub': 'PAUSE & CONFIGURATION DU SYSTÈME',
    'game.menu.resume': '▶ Reprendre',
    'game.menu.gfx': '🖥 Moteur Graphique',
    'game.menu.advanced': '⚙ Avancé · Moteur Graphique (Défaut : 3D-Voxel WebGL)',
    'game.menu.gfx.webgl3d': '3D-Voxel WebGL (Défaut)',
    'game.menu.tutorial': '🎓 Lancer le Tutoriel Interactif SGC',
    'game.menu.gfx.pixel': 'Voxel Isométrique (Pixel-Art)',
    'game.menu.gfx.topdown': 'Classique 2D Vue de Dessus',
    'game.menu.diff': '⚔ Difficulté',
    'game.menu.diff.easy': 'Facile',
    'game.menu.diff.normal': 'Normal',
    'game.menu.diff.hard': 'Difficile',
    'game.menu.strudel': '🎵 Moteur Sonore Strudel & Live-Code',
    'game.menu.midi': '🎛 Contrôleur MIDI (Configuration Akai)',
    'game.menu.keybinds': '⌨ Clavier & Raccourcis',
    'game.menu.clipboard': '📋 Presse-papiers de Hammond (Personnel)',
    'game.menu.saves': '💾 Sauvegardes & Import/Export',
    'game.menu.help': '📖 Manuel',
    'game.menu.replay': '🎬 Revoir l’Intro',
    'game.menu.sound': '🔊 Son oui/non',
    'game.menu.newgame': '⟲ Nouvelle Partie',
    'game.menu.reset': '⏏ Réinitialiser (immédiat)',
    'game.menu.foot': 'ESC = Menu · V = Mode 3D/ASCII/Pixel · Q/E = Caméra · TAB = Membre suivant',
    'game.dyn.combat.res_victory': '✔ VICTOIRE',
    'game.dyn.combat.res_defeat': '✘ DÉFAITE',
    'game.dyn.combat.res_extract': '🌀 EXTRAIT'
  });

  // 3. 中文 (zh)
  I18N.add('zh', {
    'portal.title': 'SGC Command – 星际之门指挥部 0.67 ("第16箭：换岗与战争行军")',
    'portal.brand.sub': '星际之门指挥部 · 0.67 · "第16箭：换岗与战争行军"',
    'portal.nav.game': '游戏',
    'portal.nav.wiki': '数据库与设定',
    'portal.nav.about': '关于与实验室',
    'portal.lang.btn': 'ZH',
    'portal.lang.title': '切换语言 (中文)',
    'portal.game.title': '🎮 SGC Command 0.67 实时终端',
    'portal.game.sub': '四重引擎：等距体素 ⇄ ASCII-3D ⇄ 3D-WebGL ⇄ 2D (按键 [V]) · SGC-AMP v2.80',
    'portal.game.openTab': '↗ 在新标签页打开',
    'portal.game.fullscreen': '⛶ 全屏模式',
    'portal.wiki.h2': '📚 SGC 数据库与战术手册',
    'portal.wiki.planets.h3': '🪐 行星系统',
    'portal.wiki.gear.h3': '🛡 战术装备',
    'portal.wiki.gear.1': '<b>FN P90 冲锋枪：</b> 高射速，射程 5。',
    'portal.wiki.colony.h3': '🏗 殖民地管理',
    'portal.footer.1': '◎ STARGATE COMMAND · SGC COMMAND 0.67 · "第16箭：换岗与战争行军"',
    'game.go': '▶ 结束当天',
    'game.lang.btn': 'ZH',
    'game.lang.title': '切换语言 (中文)',
    'game.nav.base': '🏗 基地',
    'game.nav.map': '🗺 星图',
    'game.nav.colonies': '🪐 殖民地',
    'game.nav.medbay': '🏥 医疗室',
    'game.nav.roster': '👥 队员与军械库',
    'game.nav.log': '📜 行动日志',
    'game.gate.skip': '跳过 <span>ESC / 点击</span>',
    'game.boot.sublevel': '夏延山综合体 · 地下第 28 层',
    'game.boot.status': '星门室状态：能量就绪<br>音频子系统与 WEBAUDIO 合成器已初始化',
    'game.boot.btn': '▶ 点击 / 按任意键拨号启动星门',
    'game.intro.audio': '🔊 启用音频',
    'game.intro.skip': '跳过 <span>ESC</span>',
    'game.combat.continue': '继续',
    'game.menu.sub': '暂停与系统配置',
    'game.menu.resume': '▶ 继续游戏',
    'game.menu.gfx': '🖥 图形引擎',
    'game.menu.advanced': '⚙ 高级 · 图形引擎 (默认: 3D体素 WebGL)',
    'game.menu.gfx.webgl3d': '3D体素 WebGL (默认)',
    'game.menu.tutorial': '🎓 启动 SGC 交互式教程',
    'game.menu.diff': '⚔ 难度',
    'game.menu.diff.easy': '简单',
    'game.menu.diff.normal': '普通',
    'game.menu.diff.hard': '困难',
    'game.menu.saves': '💾 存档与导入/导出',
    'game.menu.help': '📖 游戏指南',
    'game.menu.newgame': '⟲ 新游戏',
    'game.dyn.combat.res_victory': '✔ 胜利',
    'game.dyn.combat.res_defeat': '✘ 失败',
    'game.dyn.combat.res_extract': '🌀 已撤离'
  });

  // 4. 日本語 (ja)
  I18N.add('ja', {
    'portal.title': 'SGC Command – スターゲイト・コマンド 0.67 ("シェブロン16：交替と戦いの行進")',
    'portal.brand.sub': 'スターゲイト・コマンド · 0.67 · "シェブロン16：交替と戦いの行進"',
    'portal.nav.game': 'ゲーム',
    'portal.nav.wiki': 'データベース＆ロア',
    'portal.nav.about': '概要＆ラボ',
    'portal.lang.btn': 'JA',
    'portal.lang.title': '言語を切り替え (日本語)',
    'portal.game.title': '🎮 SGC Command 0.67 ライブインスタンス',
    'portal.game.sub': '4重エンジン：ボクセル ⇄ ASCII-3D ⇄ 3D-WebGL ⇄ 2D ([V]キー) · SGC-AMP v2.80',
    'portal.game.openTab': '↗ 新しいタブで開く',
    'portal.game.fullscreen': '⛶ フルスクリーン',
    'portal.wiki.h2': '📚 SGC データベース＆マニュアル',
    'portal.wiki.planets.h3': '🪐 惑星システム',
    'portal.wiki.gear.h3': '🛡 戦術装備',
    'portal.wiki.gear.1': '<b>FN P90 アサルトライフル：</b> 高連射速度、射程 5。',
    'portal.wiki.colony.h3': '🏗 コロニー管理',
    'portal.footer.1': '◎ STARGATE COMMAND · SGC COMMAND 0.67 · "シェブロン16：交替と戦いの行進"',
    'game.go': '▶ 1日を終える',
    'game.lang.btn': 'JA',
    'game.lang.title': '言語を切り替え (日本語)',
    'game.nav.base': '🏗 基地',
    'game.nav.map': '🗺 星図',
    'game.nav.colonies': '🪐 コロニー',
    'game.nav.medbay': '🏥 医療室',
    'game.nav.roster': '👥 部隊＆武器庫',
    'game.nav.log': '📜 ログ',
    'game.gate.skip': 'スキップ <span>ESC / クリック</span>',
    'game.boot.sublevel': 'シャイアン・マウンテン複合施設 · 地下28階',
    'game.boot.status': 'ゲートルーム状態：エネルギー準備完了<br>オーディオ＆WEBAUDIOシンセサイザー初期化完了',
    'game.boot.btn': '▶ クリック／キーを押してダイヤル開始',
    'game.intro.audio': '🔊 音声を有効化',
    'game.intro.skip': 'スキップ <span>ESC</span>',
    'game.combat.continue': '次へ',
    'game.menu.sub': '一時停止＆システム設定',
    'game.menu.resume': '▶ ゲーム再開',
    'game.menu.gfx': '🖥 グラフィックエンジン',
    'game.menu.advanced': '⚙ 詳細 · グラフィック (既定: 3Dボクセル WebGL)',
    'game.menu.gfx.webgl3d': '3Dボクセル WebGL (既定)',
    'game.menu.tutorial': '🎓 SGC インタラクティブ・チュートリアル',
    'game.menu.diff': '⚔ 難易度',
    'game.menu.diff.easy': 'イージー',
    'game.menu.diff.normal': 'ノーマル',
    'game.menu.diff.hard': 'ハード',
    'game.menu.saves': '💾 セーブデータ＆インポート/エクスポート',
    'game.menu.help': '📖 マニュアル',
    'game.menu.newgame': '⟲ ニューゲーム',
    'game.dyn.combat.res_victory': '✔ 勝利',
    'game.dyn.combat.res_defeat': '✘ 敗北',
    'game.dyn.combat.res_extract': '🌀 帰還完了'
  });

  // 5. РУССКИЙ (ru)
  I18N.add('ru', {
    'portal.title': 'SGC Command – Командование Звёздных Врат 0.67 ("Chevron 16: смена караула и марши войны")',
    'portal.brand.sub': 'Stargate Command · 0.67 · "Chevron 16: смена караула и марши войны"',
    'portal.nav.game': 'Игра',
    'portal.nav.wiki': 'База данных и Лор',
    'portal.nav.about': 'О проекте и Лаборатория',
    'portal.lang.btn': 'RU',
    'portal.lang.title': 'Сменить язык (Русский)',
    'portal.game.title': '🎮 SGC Command 0.67 Игровой Терминал',
    'portal.game.openTab': '↗ Открыть в новой вкладке',
    'portal.game.fullscreen': '⛶ Полный экран',
    'portal.wiki.h2': '📚 База данных и руководство SGC',
    'portal.wiki.planets.h3': '🪐 Планетарные системы',
    'portal.wiki.gear.h3': '🛡 Тактическое снаряжение',
    'portal.wiki.gear.1': '<b>Штурмовая винтовка FN P90:</b> Высокая скорострельность, дальность 5.',
    'portal.wiki.colony.h3': '🏗 Управление колониями',
    'portal.footer.1': '◎ STARGATE COMMAND · SGC COMMAND 0.67 · "Chevron 16: смена караула и марши войны"',
    'game.go': '▶ Завершить день',
    'game.lang.btn': 'RU',
    'game.lang.title': 'Сменить язык (Русский)',
    'game.nav.base': '🏗 База',
    'game.nav.map': '🗺 Звёздная карта',
    'game.nav.colonies': '🪐 Колонии',
    'game.nav.medbay': '🏥 Лазарет',
    'game.nav.roster': '👥 Отряды и Арсенал',
    'game.nav.log': '📜 Журнал',
    'game.gate.skip': 'Пропустить <span>ESC / Клик</span>',
    'game.boot.sublevel': 'КОМПЛЕКС ШАЙЕНН · ПОДУРОВЕНЬ 28',
    'game.boot.status': 'СТАТУС ВРАТ: ЭНЕРГИЯ В НОРМЕ<br>АУДИОСИСТЕМА И СИНТЕЗАТОР WEBAUDIO ГОТОВЫ',
    'game.boot.btn': '▶ НАЖМИТЕ ДЛЯ АКТИВАЦИИ ЗВЁЗДНЫХ ВРАТ',
    'game.intro.audio': '🔊 Включить звук',
    'game.intro.skip': 'Пропустить <span>ESC</span>',
    'game.combat.continue': 'Далее',
    'game.menu.sub': 'ПАУЗА И НАСТРОЙКИ СИСТЕМЫ',
    'game.menu.resume': '▶ Продолжить',
    'game.menu.gfx': '🖥 Графический движок',
    'game.menu.advanced': '⚙ Расширенные · Графика (по умолч.: 3D-Voxel WebGL)',
    'game.menu.gfx.webgl3d': '3D-Voxel WebGL (по умолч.)',
    'game.menu.tutorial': '🎓 Интерактивное обучение SGC',
    'game.menu.diff': '⚔ Сложность',
    'game.menu.diff.easy': 'Легко',
    'game.menu.diff.normal': 'Нормально',
    'game.menu.diff.hard': 'Сложно',
    'game.menu.saves': '💾 Сохранения и Импорт/Экспорт',
    'game.menu.help': '📖 Инструкция',
    'game.menu.newgame': '⟲ Новая игра',
    'game.dyn.combat.res_victory': '✔ ПОБЕДА',
    'game.dyn.combat.res_defeat': '✘ ПОРАЖЕНИЕ',
    'game.dyn.combat.res_extract': '🌀 ЭВАКУАЦИЯ'
  });

  // 6. PORTUGUÊS (pt)
  I18N.add('pt', {
    'portal.title': 'SGC Command – Comando Stargate 0.67 ("Chevron 16: troca de guarda e marchas de guerra")',
    'portal.brand.sub': 'Comando Stargate · 0.67 · "Chevron 16: troca de guarda e marchas de guerra"',
    'portal.nav.game': 'Jogo',
    'portal.nav.wiki': 'Banco de Dados & Lore',
    'portal.nav.about': 'Sobre & Laboratório',
    'portal.lang.btn': 'PT',
    'portal.lang.title': 'Mudar idioma (Português)',
    'portal.game.title': '🎮 SGC Command 0.67 Instância ao Vivo',
    'portal.game.openTab': '↗ Abrir em nova aba',
    'portal.game.fullscreen': '⛶ Tela cheia',
    'portal.wiki.h2': '📚 Banco de Dados & Manual do SGC',
    'portal.wiki.planets.h3': '🪐 Sistemas Planetários',
    'portal.wiki.gear.h3': '🛡 Equipamento Tático',
    'portal.wiki.gear.1': '<b>Rifle de Assalto FN P90:</b> Alta cadência de tiro, alcance 5.',
    'portal.wiki.colony.h3': '🏗 Gestão de Colônias',
    'portal.footer.1': '◎ COMANDO STARGATE · SGC COMMAND 0.67 · "Chevron 16: troca de guarda e marchas de guerra"',
    'game.go': '▶ Encerrar Dia',
    'game.lang.btn': 'PT',
    'game.lang.title': 'Mudar idioma (Português)',
    'game.nav.base': '🏗 Base',
    'game.nav.map': '🗺 Mapa Estelar',
    'game.nav.colonies': '🪐 Colônias',
    'game.nav.medbay': '🏥 Enfermaria',
    'game.nav.roster': '👥 Equipe & Arsenal',
    'game.nav.log': '📜 Registro',
    'game.gate.skip': 'Pular <span>ESC / Clique</span>',
    'game.boot.sublevel': 'COMPLEXO CHEYENNE MOUNTAIN · SUBNÍVEL 28',
    'game.boot.btn': '▶ CLIQUE / PRESSIONE TECLA PARA DISCAR O PORTAL',
    'game.combat.continue': 'Continuar',
    'game.menu.sub': 'PAUSA & CONFIGURAÇÃO DO SISTEMA',
    'game.menu.resume': '▶ Continuar Jogo',
    'game.menu.gfx': '🖥 Motor Gráfico',
    'game.menu.advanced': '⚙ Avançado · Motor Gráfico (Padrão: 3D-Voxel WebGL)',
    'game.menu.gfx.webgl3d': '3D-Voxel WebGL (Padrão)',
    'game.menu.tutorial': '🎓 Iniciar Tutorial Interativo SGC',
    'game.menu.diff': '⚔ Dificuldade',
    'game.menu.diff.easy': 'Fácil',
    'game.menu.diff.normal': 'Normal',
    'game.menu.diff.hard': 'Difícil',
    'game.dyn.combat.res_victory': '✔ VITÓRIA',
    'game.dyn.combat.res_defeat': '✘ DERROTA',
    'game.dyn.combat.res_extract': '🌀 EXTRAÍDO'
  });

  // 7. العربية (ar)
  I18N.add('ar', {
    'portal.title': 'SGC Command – قيادة ستارغيت 0.67 ("الشيفرون 16: تبديل الحراسة ومسارات الحرب")',
    'portal.brand.sub': 'قيادة ستارغيت · 0.67 · "الشيفرون 16: تبديل الحراسة ومسارات الحرب"',
    'portal.nav.game': 'اللعبة',
    'portal.nav.wiki': 'قاعدة البيانات والأرشيف',
    'portal.nav.about': 'حول والمختبر',
    'portal.lang.btn': 'AR',
    'portal.lang.title': 'تغيير اللغة (العربية)',
    'portal.game.title': '🎮 SGC Command 0.67 المحطة الحية',
    'portal.game.openTab': '↗ فتح في علامة تبويب جديدة',
    'portal.game.fullscreen': '⛶ ملء الشاشة',
    'portal.wiki.h2': '📚 قاعدة بيانات ودليل SGC',
    'portal.wiki.planets.h3': '🪐 الأنظمة الكوكبية',
    'portal.wiki.gear.h3': '🛡 المعدات التكتيكية',
    'portal.wiki.gear.1': '<b>بندقية الهجوم FN P90:</b> معدل إطلاق نار مرتفع، المدى 5.',
    'portal.wiki.colony.h3': '🏗 إدارة المستعمرات',
    'portal.footer.1': '◎ STARGATE COMMAND · SGC COMMAND 0.67 · "الشيفرون 16: تبديل الحراسة ومسارات الحرب"',
    'game.go': '▶ إنهاء اليوم',
    'game.lang.btn': 'AR',
    'game.lang.title': 'تغيير اللغة (العربية)',
    'game.nav.base': '🏗 القاعدة',
    'game.nav.map': '🗺 خريطة النجوم',
    'game.nav.colonies': '🪐 المستعمرات',
    'game.nav.medbay': '🏥 الجناح الطبي',
    'game.nav.roster': '👥 الفريق والترسانة',
    'game.nav.log': '📜 السجل',
    'game.gate.skip': 'تخطي <span>ESC</span>',
    'game.boot.sublevel': 'مجمع جبل شاين · المستوى الفرعي 28',
    'game.boot.btn': '▶ انقر / اضغط مفتاحاً للاتصال بالبوابة',
    'game.combat.continue': 'متابعة',
    'game.menu.sub': 'إيقاف مؤقت وإعدادات النظام',
    'game.menu.resume': '▶ استئناف اللعب',
    'game.menu.gfx': '🖥 محرك الرسوميات',
    'game.menu.advanced': '⚙ متقدم · محرك الرسوميات (الافتراضي: 3D-Voxel WebGL)',
    'game.menu.gfx.webgl3d': '3D-Voxel WebGL (افتراضي)',
    'game.menu.tutorial': '🎓 بدء الدليل التفاعلي لـ SGC',
    'game.menu.diff': '⚔ الصعوبة',
    'game.menu.diff.easy': 'سهل',
    'game.menu.diff.normal': 'عادي',
    'game.menu.diff.hard': 'صعب',
    'game.dyn.combat.res_victory': '✔ نصر',
    'game.dyn.combat.res_defeat': '✘ هزيمة',
    'game.dyn.combat.res_extract': '🌀 تم الإخلاء'
  });

  // v0.50 (Phase 6.5): Branching-Dialog-UI & Quest-Entscheidungen/Ketten-Hinweis
  I18N.add('es', { 'game.dyn.quest.chain_next': '→ Siguiente misión: {0}', 'game.dyn.quest.decision': 'Decisión', 'game.dyn.dialogue.title': 'Diálogo ramificado', 'game.dyn.dialogue.locked': 'Falta el requisito', 'game.dyn.dialogue.skip': '⏭ Saltar diálogo' });
  I18N.add('fr', { 'game.dyn.quest.chain_next': '→ Quête suivante : {0}', 'game.dyn.quest.decision': 'Décision', 'game.dyn.dialogue.title': 'Dialogue à embranchements', 'game.dyn.dialogue.locked': 'Prérequis manquant', 'game.dyn.dialogue.skip': '⏭ Passer le dialogue' });
  I18N.add('zh', { 'game.dyn.quest.chain_next': '→ 后续任务：{0}', 'game.dyn.quest.decision': '决策', 'game.dyn.dialogue.title': '分支对话', 'game.dyn.dialogue.locked': '条件未满足', 'game.dyn.dialogue.skip': '⏭ 跳过对话' });
  I18N.add('ja', { 'game.dyn.quest.chain_next': '→ 次のクエスト：{0}', 'game.dyn.quest.decision': '判断', 'game.dyn.dialogue.title': '分岐対話', 'game.dyn.dialogue.locked': '条件未達', 'game.dyn.dialogue.skip': '⏭ 対話をスキップ' });
  I18N.add('ru', { 'game.dyn.quest.chain_next': '→ Следующее задание: {0}', 'game.dyn.quest.decision': 'Решение', 'game.dyn.dialogue.title': 'Ветвящийся диалог', 'game.dyn.dialogue.locked': 'Условие не выполнено', 'game.dyn.dialogue.skip': '⏭ Пропустить диалог' });
  I18N.add('pt', { 'game.dyn.quest.chain_next': '→ Próxima missão: {0}', 'game.dyn.quest.decision': 'Decisão', 'game.dyn.dialogue.title': 'Diálogo ramificado', 'game.dyn.dialogue.locked': 'Requisito ausente', 'game.dyn.dialogue.skip': '⏭ Pular diálogo' });
  I18N.add('ar', { 'game.dyn.quest.chain_next': '→ المهمة التالية: {0}', 'game.dyn.quest.decision': 'قرار', 'game.dyn.dialogue.title': 'حوار متفرع', 'game.dyn.dialogue.locked': 'الشرط مفقود', 'game.dyn.dialogue.skip': '⏭ تخطي الحوار' });

  // v0.53 (UX-Pass): Missionsbericht-Aktionen & Kolonie-Besuchs-Hinweis
  I18N.add('es', { 'game.dyn.report.to_base': '📋 Volver a la base', 'game.dyn.report.end_day': '🌙 Terminar el día', 'game.dyn.colony.needs_visit': 'Planeta aún no visitado: vuela primero una misión allí.' });
  I18N.add('fr', { 'game.dyn.report.to_base': '📋 Retour à la base', 'game.dyn.report.end_day': '🌙 Terminer la journée', 'game.dyn.colony.needs_visit': 'Planète pas encore visitée — volez d\'abord une mission.' });
  I18N.add('zh', { 'game.dyn.report.to_base': '📋 返回基地', 'game.dyn.report.end_day': '🌙 结束今天', 'game.dyn.colony.needs_visit': '该行星尚未访问——先执行一次任务。' });
  I18N.add('ja', { 'game.dyn.report.to_base': '📋 基地に戻る', 'game.dyn.report.end_day': '🌙 日終わり', 'game.dyn.colony.needs_visit': '未訪問の惑星——まずミッションを遂行してください。' });
  I18N.add('ru', { 'game.dyn.report.to_base': '📋 Вернуться на базу', 'game.dyn.report.end_day': '🌙 Завершить день', 'game.dyn.colony.needs_visit': 'Планета ещё не посещена — сначала выполните миссию.' });
  I18N.add('pt', { 'game.dyn.report.to_base': '📋 Voltar à base', 'game.dyn.report.end_day': '🌙 Encerrar o dia', 'game.dyn.colony.needs_visit': 'Planeta ainda não visitado — voe uma missão primeiro.' });
  I18N.add('ar', { 'game.dyn.report.to_base': '📋 العودة إلى القاعدة', 'game.dyn.report.end_day': '🌙 إنهاء اليوم', 'game.dyn.colony.needs_visit': 'المخطط غير مُزار بعد — قم بمهمة إلى هناك أولاً.' });

  // v0.54 (Feedback-Pass): MOD-Sample-Mischer & Mashup
  I18N.add('es', { 'game.dyn.mix.title': '🎛 Mezclador de samples MOD', 'game.dyn.mix.hint': 'Hommages = composiciones propias con look Amiga; los samples clásicos comerciales tienen derechos. Carga tu propio .mod localmente.', 'game.dyn.mix.test': '▶ Prueba de grid', 'game.dyn.mix.user': '📂 Cargar .mod propia' });
  I18N.add('fr', { 'game.dyn.mix.title': '🎛 Mixeur de samples MOD', 'game.dyn.mix.hint': 'Hommages = compositions originales au look Amiga ; les samples classiques commerciaux sont sous droits. Chargez votre .mod en local.', 'game.dyn.mix.test': '▶ Test de grille', 'game.dyn.mix.user': '📂 Charger son .mod' });
  I18N.add('zh', { 'game.dyn.mix.title': '🎛 MOD 采样混音器', 'game.dyn.mix.hint': '致敬曲目 = 原创 Amiga 风格作曲；商业经典采样受版权保护。请本地加载你自己的 .mod。', 'game.dyn.mix.test': '▶ 网格测试', 'game.dyn.mix.user': '📂 载入自己的 .mod' });
  I18N.add('ja', { 'game.dyn.mix.title': '🎛 MOD サンプラーミキサー', 'game.dyn.mix.hint': 'オマージュ = 自作の Amiga ルック作曲；商業クラシックサンプルは権利で保護。自分の .mod をローカルで読み込み。', 'game.dyn.mix.test': '▶ グリッドテスト', 'game.dyn.mix.user': '📂 自作 .mod を読み込み' });
  I18N.add('ru', { 'game.dyn.mix.title': '🎛 Микшер MOD-семплов', 'game.dyn.mix.hint': 'Омонажи = собственные композиции в амага-стиле; коммерческие классические семплы защищены правами. Свой .mod загружайте локально.', 'game.dyn.mix.test': '▶ Тест грида', 'game.dyn.mix.user': '📂 Своя .mod как семплы' });
  I18N.add('pt', { 'game.dyn.mix.title': '🎛 Mixer de samples MOD', 'game.dyn.mix.hint': 'Homenagens = composições próprias com visual Amiga; samples clássicos comerciais têm direitos. Carregue seu .mod localmente.', 'game.dyn.mix.test': '▶ Teste de grid', 'game.dyn.mix.user': '📂 Carregar .mod própria' });
  I18N.add('ar', { 'game.dyn.mix.title': '🎛 مازج عينات MOD', 'game.dyn.mix.hint': 'التحايا = تأليفات أصلية بمظهر أميجا؛ العينات الكلاسيكية التجارية محمية بحقوق. حمّل ملف .mod الخاص بك محليًا.', 'game.dyn.mix.test': '▶ اختبار الشبكة', 'game.dyn.mix.user': '📂 تحميل .mod خاصة' });

  // v0.55 (Progressions-Pass): Bauplan-Freischaltung & MALP-Sondierung
  I18N.add('es', { 'game.dyn.craft.locked': '🔒 Plano bloqueado: investiga o completa su misión primero.', 'game.dyn.craft.mission_lock': 'Completa la misión {0}', 'game.dyn.map.probe_need': 'La sonda MALP necesita ⛏ {0} mineral y ⚙ {1} tech.', 'game.dyn.map.probe_ok': '📡 ¡Dirección descifrada: {0} en el mapa estelar!' });
  I18N.add('fr', { 'game.dyn.craft.locked': '🔒 Plan verrouillé : recherchez ou terminez sa mission d\'abord.', 'game.dyn.craft.mission_lock': 'Terminer la mission {0}', 'game.dyn.map.probe_need': 'La sonde MALP exige ⛏ {0} minerai et ⚙ {1} tech.', 'game.dyn.map.probe_ok': '📡 Adresse décryptée : {0} sur la carte stellaire !' });
  I18N.add('zh', { 'game.dyn.craft.locked': '🔒 蓝图已锁定——先研究或完成对应任务。', 'game.dyn.craft.mission_lock': '完成任务 {0}', 'game.dyn.map.probe_need': 'MALP 探针需要 ⛏ {0} 矿石与 ⚙ {1} 科技。', 'game.dyn.map.probe_ok': '📡 地址已解密：星图上的 {0}！' });
  I18N.add('ja', { 'game.dyn.craft.locked': '🔒 設計図ロック中——研究か該当ミッションの完了が必要。', 'game.dyn.craft.mission_lock': 'ミッション {0} を完了', 'game.dyn.map.probe_need': 'MALP プローブには ⛏ {0} 鉱石と ⚙ {1} テックが必要。', 'game.dyn.map.probe_ok': '📡 アドレス解読：星図上の {0}！' });
  I18N.add('ru', { 'game.dyn.craft.locked': '🔒 Чертёж заблокирован: исследуйте или выполните его миссию.', 'game.dyn.craft.mission_lock': 'Завершить миссию {0}', 'game.dyn.map.probe_need': 'Зонду MALP требуют ⛏ {0} руды и ⚙ {1} техно.', 'game.dyn.map.probe_ok': '📡 Адрес расшифрован: {0} на звёздной карте!' });
  I18N.add('pt', { 'game.dyn.craft.locked': '🔒 Planta bloqueada: pesquise ou conclua sua missão primeiro.', 'game.dyn.craft.mission_lock': 'Concluir a missão {0}', 'game.dyn.map.probe_need': 'A sonda MALP exige ⛏ {0} minério e ⚙ {1} tech.', 'game.dyn.map.probe_ok': '📡 Endereço decifrado: {0} no mapa estelar!' });
  I18N.add('ar', { 'game.dyn.craft.locked': '🔒 المخطط مقفل: ابحث أو أكمل مهمته أولاً.', 'game.dyn.craft.mission_lock': 'أكمل المهمة {0}', 'game.dyn.map.probe_need': 'تحتاج مجسّسة MALP إلى ⛏ {0} خام و ⚙ {1} تقني.', 'game.dyn.map.probe_ok': '📡 تم فك التشفير: {0} على خريطة النجوم!' });

  // v0.56 (Release): Download-Panel-Meta in allen Sprachen
  I18N.add('es', { 'portal.dl.meta': 'Paquete offline ligero · 9 idiomas · pipeline de assets Blender · docs' });
  I18N.add('fr', { 'portal.dl.meta': 'Paquet hors-ligne léger · 9 langues · pipeline d\'assets Blender · docs' });
  I18N.add('zh', { 'portal.dl.meta': '精简离线发布包 · 9 种语言 · Blender 资产管线 · 文档' });
  I18N.add('ja', { 'portal.dl.meta': '軽量オフライン配布 · 9言語 · Blenderアセットパイプライン · ドキュメント' });
  I18N.add('ru', { 'portal.dl.meta': 'Лёгкий офлайн-пакет · 9 языков · конвейер ассетов Blender · доки' });
  I18N.add('pt', { 'portal.dl.meta': 'Pacote offline leve · 9 idiomas · pipeline de assets Blender · docs' });
  I18N.add('ar', { 'portal.dl.meta': 'حزمة إطلاق خفيفة دون اتصال · 9 لغات · مسار أصول Blender · وثائق' });

  // v0.57 (Sprach-Pass): Kampf-HUD, Roster-Aktionen, Basis-Zuweisung, MedBay, Speicher-Modal
  I18N.add('es', { 'game.dyn.combat.phase_player': '▶ JUGADOR', 'game.dyn.combat.phase_enemy': '⚔ ENEMIGO', 'game.dyn.combat.hold_rounds': 'Mantén {0} rondas', 'game.dyn.combat.end_turn_btn': 'FIN DE TURNO', 'game.dyn.roster.to_bed': 'A la enfermería', 'game.dyn.roster.to_medbay': 'Enfermería', 'game.dyn.roster.ready': 'Listo', 'game.dyn.base.assign_bed_ph': 'Colocar paciente en la cama...', 'game.dyn.base.assign_staff_ph': 'Asignar personal...', 'game.dyn.medbay.blanket': 'MANTA', 'game.dyn.save.title': 'GESTIÓN DE GUARDADOS SGC (CARTUCHO)', 'game.dyn.save.save': 'Guardar', 'game.dyn.save.load': 'Cargar', 'game.dyn.save.del': 'Borrar', 'game.dyn.save.copy': 'Copiar al portapapeles', 'game.dyn.save.import': 'Importar desde el texto', 'game.dyn.save.json_dl': 'Descargar como .json', 'game.dyn.save.json_ul': 'Subir archivo .json' });
  I18N.add('fr', { 'game.dyn.combat.phase_player': '▶ JOUEUR', 'game.dyn.combat.phase_enemy': '⚔ ENNEMI', 'game.dyn.combat.hold_rounds': 'Tenez {0} rounds', 'game.dyn.combat.end_turn_btn': 'FIN DU TOUR', 'game.dyn.roster.to_bed': "À l'infirmerie", 'game.dyn.roster.to_medbay': 'Infirmerie', 'game.dyn.roster.ready': 'Prêt', 'game.dyn.base.assign_bed_ph': 'Placer le patient au lit...', 'game.dyn.base.assign_staff_ph': 'Assigner du personnel...', 'game.dyn.medbay.blanket': 'COUVERTURE', 'game.dyn.save.title': 'GESTION DES SAUVEGARDES SGC (CARTOUCHE)', 'game.dyn.save.save': 'Sauvegarder', 'game.dyn.save.load': 'Charger', 'game.dyn.save.del': 'Supprimer', 'game.dyn.save.copy': 'Copier dans le presse-papiers', 'game.dyn.save.import': 'Importer depuis le texte', 'game.dyn.save.json_dl': 'Télécharger en .json', 'game.dyn.save.json_ul': 'Téléverser un .json' });
  I18N.add('zh', { 'game.dyn.combat.phase_player': '▶ 玩家', 'game.dyn.combat.phase_enemy': '⚔ 敌人', 'game.dyn.combat.hold_rounds': '坚守 {0} 轮', 'game.dyn.combat.end_turn_btn': '结束回合', 'game.dyn.roster.to_bed': '去医疗床', 'game.dyn.roster.to_medbay': '医疗站', 'game.dyn.roster.ready': '就绪', 'game.dyn.base.assign_bed_ph': '将伤员安置到病床...', 'game.dyn.base.assign_staff_ph': '分配人员...', 'game.dyn.medbay.blanket': '毯子', 'game.dyn.save.title': 'SGC 存档管理（数据卡带）', 'game.dyn.save.save': '保存', 'game.dyn.save.load': '读取', 'game.dyn.save.del': '删除', 'game.dyn.save.copy': '复制到剪贴板', 'game.dyn.save.import': '从文本导入', 'game.dyn.save.json_dl': '下载为 .json', 'game.dyn.save.json_ul': '上传 .json 文件' });
  I18N.add('ja', { 'game.dyn.combat.phase_player': '▶ プレイヤー', 'game.dyn.combat.phase_enemy': '⚔ 敵', 'game.dyn.combat.hold_rounds': '{0} ラウンド耐え切る', 'game.dyn.combat.end_turn_btn': 'ターン終了', 'game.dyn.roster.to_bed': '病室へ', 'game.dyn.roster.to_medbay': '病室', 'game.dyn.roster.ready': '準備完了', 'game.dyn.base.assign_bed_ph': '患者を寝かせる...', 'game.dyn.base.assign_staff_ph': '人員を割り当てる...', 'game.dyn.medbay.blanket': '毛布', 'game.dyn.save.title': 'SGC セーブ管理（データカートリッジ）', 'game.dyn.save.save': '保存', 'game.dyn.save.load': '読込', 'game.dyn.save.del': '削除', 'game.dyn.save.copy': 'クリップボードへコピー', 'game.dyn.save.import': 'テキストから読み込み', 'game.dyn.save.json_dl': '.json として保存', 'game.dyn.save.json_ul': '.json をアップロード' });
  I18N.add('ru', { 'game.dyn.combat.phase_player': '▶ ИГРОК', 'game.dyn.combat.phase_enemy': '⚔ ПРОТИВНИК', 'game.dyn.combat.hold_rounds': 'Удержаться {0} раундов', 'game.dyn.combat.end_turn_btn': 'КОНЕЦ ХОДА', 'game.dyn.roster.to_bed': 'В медотсек', 'game.dyn.roster.to_medbay': 'Медотсек', 'game.dyn.roster.ready': 'Готов', 'game.dyn.base.assign_bed_ph': 'Положить пациента в койку...', 'game.dyn.base.assign_staff_ph': 'Назначить персонал...', 'game.dyn.medbay.blanket': 'ОДЕЯЛО', 'game.dyn.save.title': 'УПРАВЛЕНИЕ СОХРАНЕНИЯМИ SGC (КАРТРИДЖ)', 'game.dyn.save.save': 'Сохранить', 'game.dyn.save.load': 'Загрузить', 'game.dyn.save.del': 'Удалить', 'game.dyn.save.copy': 'Копировать в буфер', 'game.dyn.save.import': 'Импорт из текста', 'game.dyn.save.json_dl': 'Скачать как .json', 'game.dyn.save.json_ul': 'Загрузить .json' });
  I18N.add('pt', { 'game.dyn.combat.phase_player': '▶ JOGADOR', 'game.dyn.combat.phase_enemy': '⚔ INIMIGO', 'game.dyn.combat.hold_rounds': 'Segure {0} rodadas', 'game.dyn.combat.end_turn_btn': 'FIM DO TURNO', 'game.dyn.roster.to_bed': 'Para o leito', 'game.dyn.roster.to_medbay': 'Enfermaria', 'game.dyn.roster.ready': 'Pronto', 'game.dyn.base.assign_bed_ph': 'Colocar paciente na cama...', 'game.dyn.base.assign_staff_ph': 'Atribuir pessoal...', 'game.dyn.medbay.blanket': 'COBERTA', 'game.dyn.save.title': 'GESTÃO DE SAVES SGC (CARTUCHO)', 'game.dyn.save.save': 'Salvar', 'game.dyn.save.load': 'Carregar', 'game.dyn.save.del': 'Excluir', 'game.dyn.save.copy': 'Copiar para a área de transferência', 'game.dyn.save.import': 'Importar do texto', 'game.dyn.save.json_dl': 'Baixar como .json', 'game.dyn.save.json_ul': 'Enviar .json' });
  I18N.add('ar', { 'game.dyn.combat.phase_player': '▶ اللاعب', 'game.dyn.combat.phase_enemy': '⚔ الخصم', 'game.dyn.combat.hold_rounds': 'اصمد {0} جولات', 'game.dyn.combat.end_turn_btn': 'انتهاء الدور', 'game.dyn.roster.to_bed': 'إلى السرير الطبي', 'game.dyn.roster.to_medbay': 'المرفق الطبية', 'game.dyn.roster.ready': 'جاهز', 'game.dyn.base.assign_bed_ph': 'ضع المريض في السرير...', 'game.dyn.base.assign_staff_ph': 'تعيين الأفراد...', 'game.dyn.medbay.blanket': 'غطاء', 'game.dyn.save.title': 'إدارة حفظات SGC (قرص بيانات)', 'game.dyn.save.save': 'حفظ', 'game.dyn.save.load': 'تحميل', 'game.dyn.save.del': 'حذف', 'game.dyn.save.copy': 'نسخ إلى الحافظة', 'game.dyn.save.import': 'استيراد من النص', 'game.dyn.save.json_dl': 'تنزيل كـ .json', 'game.dyn.save.json_ul': 'رفع ملف .json' });

  // Synchronisiere alle übrigen Schlüssel aus EN/DE, damit jede der 9 Sprachen 100% Key-Abdeckung besitzt
  I18N.syncLanguageFallbacks = function () {
    const baseEn = I18N.tables.en || {};
    const baseDe = I18N.tables.de || {};
    const extraLangs = ['es', 'zh', 'ja', 'ru', 'fr', 'pt', 'ar'];
    for (const lg of extraLangs) {
      if (!I18N.tables[lg]) I18N.tables[lg] = {};
      const tbl = I18N.tables[lg];
      for (const k in baseEn) {
        if (Object.prototype.hasOwnProperty.call(baseEn, k) && !Object.prototype.hasOwnProperty.call(tbl, k)) {
          tbl[k] = baseEn[k];
        }
      }
      for (const k in baseDe) {
        if (Object.prototype.hasOwnProperty.call(baseDe, k) && !Object.prototype.hasOwnProperty.call(tbl, k)) {
          tbl[k] = baseDe[k];
        }
      }
    }
  };
  I18N.syncLanguageFallbacks();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { I18N_LANGUAGES, I18N_95_COVERAGE, getImplementedLanguages, getPlannedLanguages, getLanguagesByPriority };
}
if (typeof globalThis !== 'undefined') {
  globalThis.I18N_LANGUAGES = I18N_LANGUAGES;
  globalThis.I18N_95_COVERAGE = I18N_95_COVERAGE;
  globalThis.getImplementedLanguages = getImplementedLanguages;
  globalThis.getPlannedLanguages = getPlannedLanguages;
  globalThis.getLanguagesByPriority = getLanguagesByPriority;
}

// v0.58 (Onboarding-Tour): Spotlight-Tour in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'onb.s1.t': 'Base y recursos', 'onb.s1.b': 'Créditos, comida, suministros y tecnología en la cabecera. Haz clic en las salas para entrar.', 'onb.s2.t': 'Salas y personal', 'onb.s2.b': 'Asigna personal: clic en una sala y elige tripulación. Las salas trabajan con personal asignado.', 'onb.s3.t': 'Investigación', 'onb.s3.b': 'Gasta PA para desbloquear planos: primero investigación, luego fabricar y equipar.', 'onb.s4.t': 'Mapa estelar y misiones', 'onb.s4.b': 'Lanza misiones a planetas descubiertos. Las victorias revelan sistemas; las sondas MALP cuestan recursos.', 'onb.s5.t': 'Misiones y escuadra', 'onb.s5.b': 'Misiones, escuadra y enfermería viven aquí. Las decisiones moldean la historia.', 'onb.s6.t': 'Fin del día', 'onb.s6.b': 'Tras la misión: lee el informe y termina el día para recuperar y avanzar.', 'onb.next': 'Siguiente →', 'onb.back': '← Atrás', 'onb.skip': 'Saltar tour', 'onb.done': '✓ Finalizar', 'onb.step': 'Paso {0}/{1}', 'onb.btn': '🎓 Tour' });
  I18N.add('fr', { 'onb.s1.t': 'Base et ressources', 'onb.s1.b': 'Crédits, nourriture, fournitures, tech — en en-tête. Clique sur une salle pour y entrer.', 'onb.s2.t': 'Salles et personnel', 'onb.s2.b': 'Assigne du personnel : clique une salle, choisis l\'équipage. Sans staff, rien ne travaille.', 'onb.s3.t': 'Recherche', 'onb.s3.b': 'Dépense des PA pour débloquer les plans : d\'abord la recherche, puis fabrication et équipement.', 'onb.s4.t': 'Carte stellaires et missions', 'onb.s4.b': 'Lance des missions vers les planètes découvertes. Les victoires révèlent des systèmes ; les sondes MALP coûtent des ressources.', 'onb.s5.t': 'Quêtes et escouade', 'onb.s5.b': 'Quêtes, escouade et infirmerie sont ici. Les décisions façonnent l\'histoire.', 'onb.s6.t': 'Fin de journée', 'onb.s6.b': 'Après la mission : lis le rapport, puis termine la journée pour récupérer et avancer.', 'onb.next': 'Suivant →', 'onb.back': '← Retour', 'onb.skip': 'Passer la visite', 'onb.done': '✓ Terminer', 'onb.step': 'Étape {0}/{1}', 'onb.btn': '🎓 Visite' });
  I18N.add('zh', { 'onb.s1.t': '基地与资源', 'onb.s1.b': '信用点、食物、补给、科技在顶部栏。点击基地网格中的房间进入。', 'onb.s2.t': '房间与人员', 'onb.s2.b': '分配人员：点击房间，选择队员。房间只有分配人员才会工作。', 'onb.s3.t': '研究', 'onb.s3.b': '投入研究点解锁蓝图：先研究，再制造与装备。', 'onb.s4.t': '星图与任务', 'onb.s4.b': '向已发现的行星出发。胜利揭示新星系；MALP 探针消耗原料。', 'onb.s5.t': '任务与小队', 'onb.s5.b': '任务、小队与医疗站在这一页。任务抉择塑造剧情。', 'onb.s6.t': '结束今天', 'onb.s6.b': '任务后：阅读报告，然后结束今天以恢复、研究并触发新事件。', 'onb.next': '下一步 →', 'onb.back': '← 返回', 'onb.skip': '跳过导览', 'onb.done': '✓ 完成导览', 'onb.step': '第 {0}/{1} 步', 'onb.btn': '🎓 导览' });
  I18N.add('ja', { 'onb.s1.t': '基地と資源', 'onb.s1.b': 'クレジット、食料、補給、技術は上部。基地グリッドの部屋をクリックして入る。', 'onb.s2.t': '部屋と人員', 'onb.s2.b': '人員を割当：部屋をクリックし隊員を選ぶ。人員なしの部屋は動かない。', 'onb.s3.t': '研究', 'onb.s3.b': 'RP を投じて設計図を解放：先に研究、次に製造と装備。', 'onb.s4.t': '星図とミッション', 'onb.s4.b': '発見済みの惑星へ出撃。勝利で新星系が判明；MALP 探査機は原料を消費。', 'onb.s5.t': 'クエストと小隊', 'onb.s5.b': 'クエスト、小隊、病室はここ。クエストの判断が物語を形づくる。', 'onb.s6.t': '日終了', 'onb.s6.b': 'ミッション後：報告を読み、日終了で回復・研究・新イベントへ。', 'onb.next': '次へ →', 'onb.back': '← 戻る', 'onb.skip': 'ツアーをスキップ', 'onb.done': '✓ ツアー完了', 'onb.step': 'ステップ {0}/{1}', 'onb.btn': '🎓 ツアー' });
  I18N.add('ru', { 'onb.s1.t': 'База и ресурсы', 'onb.s1.b': 'Кредиты, еда, припасы, технологии — в шапке. Кликай по комнатам базы, чтобы войти.', 'onb.s2.t': 'Комнаты и персонал', 'onb.s2.b': 'Назначай персонал: клик по комнате, выбор члена команды. Без персонала комната не работает.', 'onb.s3.t': 'Исследования', 'onb.s3.b': 'Трать ОИ на открытие чертежей: сначала исследования, потом производство и снаряжение.', 'onb.s4.t': 'Звёздная карта и миссии', 'onb.s4.b': 'Запускай миссии к открытым планетам. Победы открывают системы; зонды MALP стоят ресурсов.', 'onb.s5.t': 'Квесты и отряд', 'onb.s5.b': 'Квесты, отряд и медотсек здесь. Решения квестов формируют сюжет.', 'onb.s6.t': 'Конец дня', 'onb.s6.b': 'После миссии: прочитай отчёт, затем заверши день ради восстановления и событий.', 'onb.next': 'Далее →', 'onb.back': '← Назад', 'onb.skip': 'Пропустить тур', 'onb.done': '✓ Завершить тур', 'onb.step': 'Шаг {0}/{1}', 'onb.btn': '🎓 Тур' });
  I18N.add('pt', { 'onb.s1.t': 'Base e recursos', 'onb.s1.b': 'Créditos, comida, suprimentos e tech no topo. Clique nas salas da base para entrar.', 'onb.s2.t': 'Salas e pessoal', 'onb.s2.b': 'Atribui pessoal: clica numa sala, escolhe a tripulação. Sem staff a sala não trabalha.', 'onb.s3.t': 'Pesquisa', 'onb.s3.b': 'Gasta PA para desbloquear plantas: primeiro pesquisa, depois construir e equipar.', 'onb.s4.t': 'Mapa estelar e missões', 'onb.s4.b': 'Inicia missões a planetas descobertos. Vitórias revelam sistemas; sondas MALP custam recursos.', 'onb.s5.t': 'Missões e esquadra', 'onb.s5.b': 'Missões, esquadra e enfermaria vivem aqui. Decisões moldam a história.', 'onb.s6.t': 'Fim do dia', 'onb.s6.b': 'Após a missão: lê o relatório e termina o dia para recuperar e avançar.', 'onb.next': 'Seguinte →', 'onb.back': '← Voltar', 'onb.skip': 'Saltar tour', 'onb.done': '✓ Concluir', 'onb.step': 'Passo {0}/{1}', 'onb.btn': '🎓 Tour' });
  I18N.add('ar', { 'onb.s1.t': 'القاعدة والموارد', 'onb.s1.b': 'الأرصدة والطعام والتموين والتقنية في الأعلى. انقر الغرف في شبكة القاعدة للدخول.', 'onb.s2.t': 'الغرف والأفراد', 'onb.s2.b': 'عيّن الأفراد: انقر غرفة واختر الطاقم. الغرفة بلا أفراد لا تعمل.', 'onb.s3.t': 'البحوث', 'onb.s3.b': 'أنفق نقاط البحث لفتح المخططات: البحث أولًا ثم التصنيع والتجهيز.', 'onb.s4.t': 'خريطة النجوم والمهام', 'onb.s4.b': 'أطلق مهام إلى الكواكب المكتشفة. الانتصارات تكشف أنظمة جديدة؛ مجسات MALP تكلف موارد.', 'onb.s5.t': 'المهام والفرقة', 'onb.s5.b': 'المهام والفرقة والمرفق الطبية هنا. قرارات المهام تصنع القصة.', 'onb.s6.t': 'نهاية اليوم', 'onb.s6.b': 'بعد المهمة: اقرأ التقرير ثم أنهِ اليوم للتعافي والبحوث والأحداث.', 'onb.next': 'التالي →', 'onb.back': '← رجوع', 'onb.skip': 'تخطي الجولة', 'onb.done': '✓ إنهاء الجولة', 'onb.step': 'الخطوة {0}/{1}', 'onb.btn': '🎓 جولة' });
})();

// v0.59: map.signals in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'game.dyn.map.signals': 'Señales (sin descubrir)' });
  I18N.add('fr', { 'game.dyn.map.signals': 'Signaux (non découverts)' });
  I18N.add('zh', { 'game.dyn.map.signals': '信号（未发现）' });
  I18N.add('ja', { 'game.dyn.map.signals': 'シグナル（未発見）' });
  I18N.add('ru', { 'game.dyn.map.signals': 'Сигналы (не открыты)' });
  I18N.add('pt', { 'game.dyn.map.signals': 'Sinais (não descobertos)' });
  I18N.add('ar', { 'game.dyn.map.signals': 'إشارات (غير مكتشفة)' });
})();

// v0.60: report.header_hint in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'game.dyn.report.header_hint': '▶ «Terminar día» está arriba a la derecha: un clic, siempre.' });
  I18N.add('fr', { 'game.dyn.report.header_hint': '▶ «Fin de journée» est en haut à droite : un clic, toujours.' });
  I18N.add('zh', { 'game.dyn.report.header_hint': '▶ “结束今天”在右上角头部——一次点击，始终有效。' });
  I18N.add('ja', { 'game.dyn.report.header_hint': '▶「日終了」はヘッダー右上。クリック一発、常に。' });
  I18N.add('ru', { 'game.dyn.report.header_hint': '▶ «Завершить день» — в шапке справа: один клик, всегда.' });
  I18N.add('pt', { 'game.dyn.report.header_hint': '▶ «Fim do dia» fica no topo à direita: um clique, sempre.' });
  I18N.add('ar', { 'game.dyn.report.header_hint': '▶ «إنهاء اليوم» أعلى اليمين: نقرة واحدة، دائمًا.' });
})();

// v0.60 (N3): Rekrutierungs-Modal in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'game.dyn.recruit.title': 'Reclutamiento', 'game.dyn.recruit.cost': 'Coste: ⛏30 / comida 10', 'game.dyn.recruit.active': '{0}/14 activos', 'game.dyn.recruit.team': '{0} en el equipo', 'game.dyn.recruit.locked': 'desde el capítulo {0}', 'game.dyn.recruit.btn': 'Reclutar', 'game.dyn.recruit.close': 'Cerrar' });
  I18N.add('fr', { 'game.dyn.recruit.title': 'Recrutement', 'game.dyn.recruit.cost': 'Coût : ⛏30 / nourriture 10', 'game.dyn.recruit.active': '{0}/14 actifs', 'game.dyn.recruit.team': "{0} dans l'équipe", 'game.dyn.recruit.locked': 'dès le chapitre {0}', 'game.dyn.recruit.btn': 'Recruter', 'game.dyn.recruit.close': 'Fermer' });
  I18N.add('zh', { 'game.dyn.recruit.title': '招募', 'game.dyn.recruit.cost': '费用：⛏30 / 食物10', 'game.dyn.recruit.active': '{0}/14 在役', 'game.dyn.recruit.team': '{0} 人在队', 'game.dyn.recruit.locked': '第 {0} 章起', 'game.dyn.recruit.btn': '招募', 'game.dyn.recruit.close': '关闭' });
  I18N.add('ja', { 'game.dyn.recruit.title': '採用', 'game.dyn.recruit.cost': '費用：⛏30 / 食料10', 'game.dyn.recruit.active': '{0}/14 在籍', 'game.dyn.recruit.team': '{0} 人在 team', 'game.dyn.recruit.locked': '章節 {0} から', 'game.dyn.recruit.btn': '採用', 'game.dyn.recruit.close': '閉じる' });
  I18N.add('ru', { 'game.dyn.recruit.title': 'Набор', 'game.dyn.recruit.cost': 'Цена: ⛏30 / еда 10', 'game.dyn.recruit.active': '{0}/14 в строю', 'game.dyn.recruit.team': '{0} в отряде', 'game.dyn.recruit.locked': 'с главы {0}', 'game.dyn.recruit.btn': 'Нанять', 'game.dyn.recruit.close': 'Закрыть' });
  I18N.add('pt', { 'game.dyn.recruit.title': 'Recrutamento', 'game.dyn.recruit.cost': 'Custo: ⛏30 / comida 10', 'game.dyn.recruit.active': '{0}/14 ativos', 'game.dyn.recruit.team': '{0} na equipe', 'game.dyn.recruit.locked': 'a partir do capítulo {0}', 'game.dyn.recruit.btn': 'Recrutar', 'game.dyn.recruit.close': 'Fechar' });
  I18N.add('ar', { 'game.dyn.recruit.title': 'التجنيد', 'game.dyn.recruit.cost': 'التكلفة: ⛏30 / طعام 10', 'game.dyn.recruit.active': '{0}/14 نشطون', 'game.dyn.recruit.team': '{0} في الفريق', 'game.dyn.recruit.locked': 'من الفصل {0}', 'game.dyn.recruit.btn': 'جنّد', 'game.dyn.recruit.close': 'إغلاق' });
})();

// v0.60 (N4): Raum-Upgrades in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'game.dyn.room.upgrade': 'Mejorar al nivel {0}', 'game.dyn.room.max': '★ Nivel máximo' });
  I18N.add('fr', { 'game.dyn.room.upgrade': 'Améliorer au niveau {0}', 'game.dyn.room.max': '★ Niveau maximal' });
  I18N.add('zh', { 'game.dyn.room.upgrade': '升级至等级 {0}', 'game.dyn.room.max': '★ 最高等级' });
  I18N.add('ja', { 'game.dyn.room.upgrade': 'レベル {0} に拡張', 'game.dyn.room.max': '★ 最大レベル' });
  I18N.add('ru', { 'game.dyn.room.upgrade': 'Улучшить до уровня {0}', 'game.dyn.room.max': '★ Максимальный уровень' });
  I18N.add('pt', { 'game.dyn.room.upgrade': 'Melhorar para o nível {0}', 'game.dyn.room.max': '★ Nível máximo' });
  I18N.add('ar', { 'game.dyn.room.upgrade': 'ترقية إلى المستوى {0}', 'game.dyn.room.max': '★ المستوى الأقصى' });
})();

// v0.60 (N5): Engine-Meldungen + Sprach-Panel in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'game.dyn.recruit.msg_noid': 'ID de equipo desconocida.', 'game.dyn.recruit.msg_chap': '{0} disponible desde el capítulo {1}.', 'game.dyn.recruit.msg_full': 'Cuartel lleno (máx. 14 activos).', 'game.dyn.recruit.msg_cost': 'Recursos insuficientes para reclutar (⛏30 / comida 10).', 'game.dyn.recruit.msg_nomod': 'Falta el módulo de recluta.', 'game.dyn.recruit.msg_ok': '{0} ({1}) se une a {2}.', 'game.dyn.upgrade.msg_noroom': 'Sala no encontrada.', 'game.dyn.upgrade.msg_max3': '{0} ya está en nivel 3.', 'game.dyn.upgrade.msg_cost3': 'La mejora necesita ⛏{0} / ⚙{1}.', 'game.dyn.upgrade.msg_ok3': '{0} mejorada a nivel {1} (producción +35%).', 'game.dyn.log.msg_prod': '🏗 Producción: 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_prod_rat': '🏗 Producción (racionamiento ×0.5): 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_supply': '📦 Suministro pasivo: ⛏+{0} · ⚙+15 · ✚+10 · 🍞+10', 'game.dyn.log.msg_consume': '🍞 Consumo: −{0} raciones ({0} personas, {1} colonias)', 'game.dyn.lang.pick': 'Elegir idioma', 'game.dyn.lang.coverage': 'Cobertura {0} %' });
  I18N.add('fr', { 'game.dyn.recruit.msg_noid': "ID d'équipe inconnue.", 'game.dyn.recruit.msg_chap': '{0} disponible dès le chapitre {1}.', 'game.dyn.recruit.msg_full': 'Caserne pleine (max 14 actifs).', 'game.dyn.recruit.msg_cost': 'Ressources insuffisantes pour recruter (⛏30 / nourriture 10).', 'game.dyn.recruit.msg_nomod': 'Module de recrutement manquant.', 'game.dyn.recruit.msg_ok': '{0} ({1}) rejoint {2}.', 'game.dyn.upgrade.msg_noroom': 'Salle introuvable.', 'game.dyn.upgrade.msg_max3': '{0} est déjà au niveau 3.', 'game.dyn.upgrade.msg_cost3': "L'amélioration nécessite ⛏{0} / ⚙{1}.", 'game.dyn.upgrade.msg_ok3': '{0} améliorée au niveau {1} (production +35 %).', 'game.dyn.log.msg_prod': '🏗 Production : 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_prod_rat': '🏗 Production (rationnement ×0,5) : 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_supply': '📦 Approvisionnement passif : ⛏+{0} · ⚙+15 · ✚+10 · 🍞+10', 'game.dyn.log.msg_consume': '🍞 Consommation : −{0} rations ({0} personnes, {1} colonies)', 'game.dyn.lang.pick': 'Choisir la langue', 'game.dyn.lang.coverage': 'Couverture {0} %' });
  I18N.add('zh', { 'game.dyn.recruit.msg_noid': '未知队伍 ID。', 'game.dyn.recruit.msg_chap': '{0} 自第 {1} 章起可用。', 'game.dyn.recruit.msg_full': '营房已满（最多 14 名现役）。', 'game.dyn.recruit.msg_cost': '资源不足，无法招募（⛏30 / 食物10）。', 'game.dyn.recruit.msg_nomod': '缺少招募模块。', 'game.dyn.recruit.msg_ok': '{0}（{1}）加入 {2}。', 'game.dyn.upgrade.msg_noroom': '未找到房间。', 'game.dyn.upgrade.msg_max3': '{0} 已达 3 级。', 'game.dyn.upgrade.msg_cost3': '升级需要 ⛏{0} / ⚙{1}。', 'game.dyn.upgrade.msg_ok3': '{0} 已升至 {1} 级（产出 +35%）。', 'game.dyn.log.msg_prod': '🏗 生产：🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_prod_rat': '🏗 生产（配给 ×0.5）：🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_supply': '📦 被动补给：⛏+{0} · ⚙+15 · ✚+10 · 🍞+10', 'game.dyn.log.msg_consume': '🍞 消耗：−{0} 份口粮（{0} 人，{1} 殖民地）', 'game.dyn.lang.pick': '选择语言', 'game.dyn.lang.coverage': '覆盖率 {0} %' });
  I18N.add('ja', { 'game.dyn.recruit.msg_noid': '不明なチーム ID。', 'game.dyn.recruit.msg_chap': '{0} は章節 {1} から利用可能。', 'game.dyn.recruit.msg_full': '兵舎満杯（最大 14 名）。', 'game.dyn.recruit.msg_cost': '招募リソース不足（⛏30 / 食料10）。', 'game.dyn.recruit.msg_nomod': 'リクルートモジュール欠落。', 'game.dyn.recruit.msg_ok': '{0}（{1}）が {2} に加入。', 'game.dyn.upgrade.msg_noroom': '部屋が見つかりません。', 'game.dyn.upgrade.msg_max3': '{0} はすでにレベル 3。', 'game.dyn.upgrade.msg_cost3': 'アップグレードには ⛏{0} / ⚙{1} が必要。', 'game.dyn.upgrade.msg_ok3': '{0} をレベル {1} に拡張（産出 +35%）。', 'game.dyn.log.msg_prod': '🏗 生産：🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_prod_rat': '🏗 生産（配給 ×0.5）：🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_supply': '📦 受動補給：⛏+{0} · ⚙+15 · ✚+10 · 🍞+10', 'game.dyn.log.msg_consume': '🍞 消費：−{0} 分支（{0} 人、{1} 植民地）', 'game.dyn.lang.pick': '言語を選択', 'game.dyn.lang.coverage': 'カバー率 {0} %' });
  I18N.add('ru', { 'game.dyn.recruit.msg_noid': 'Неизвестный ID команды.', 'game.dyn.recruit.msg_chap': '{0} доступен с главы {1}.', 'game.dyn.recruit.msg_full': 'Казарма заполнена (макс. 14).', 'game.dyn.recruit.msg_cost': 'Недостаточно ресурсов для найма (⛏30 / еда 10).', 'game.dyn.recruit.msg_nomod': 'Модуль найма отсутствует.', 'game.dyn.recruit.msg_ok': '{0} ({1}) присоединяется к {2}.', 'game.dyn.upgrade.msg_noroom': 'Комната не найдена.', 'game.dyn.upgrade.msg_max3': '{0} уже на уровне 3.', 'game.dyn.upgrade.msg_cost3': 'Улучшение требует ⛏{0} / ⚙{1}.', 'game.dyn.upgrade.msg_ok3': '{0} улучшено до уровня {1} (выработка +35%).', 'game.dyn.log.msg_prod': '🏗 Производство: 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_prod_rat': '🏗 Производство (нормирование ×0,5): 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_supply': '📦 Пассивное снабжение: ⛏+{0} · ⚙+15 · ✚+10 · 🍞+10', 'game.dyn.log.msg_consume': '🍞 Потребление: −{0} порций ({0} голов, {1} колоний)', 'game.dyn.lang.pick': 'Выбрать язык', 'game.dyn.lang.coverage': 'Покрытие {0} %' });
  I18N.add('pt', { 'game.dyn.recruit.msg_noid': 'ID de equipe desconhecida.', 'game.dyn.recruit.msg_chap': '{0} disponível a partir do capítulo {1}.', 'game.dyn.recruit.msg_full': 'Quartel cheio (máx. 14 ativos).', 'game.dyn.recruit.msg_cost': 'Recursos insuficientes para recrutar (⛏30 / comida 10).', 'game.dyn.recruit.msg_nomod': 'Módulo de recrutamento ausente.', 'game.dyn.recruit.msg_ok': '{0} ({1}) junta-se a {2}.', 'game.dyn.upgrade.msg_noroom': 'Sala não encontrada.', 'game.dyn.upgrade.msg_max3': '{0} já está no nível 3.', 'game.dyn.upgrade.msg_cost3': 'A melhoria precisa ⛏{0} / ⚙{1}.', 'game.dyn.upgrade.msg_ok3': '{0} melhorada para o nível {1} (saída +35%).', 'game.dyn.log.msg_prod': '🏗 Produção: 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_prod_rat': '🏗 Produção (racionamento ×0,5): 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_supply': '📦 Suprimento passivo: ⛏+{0} · ⚙+15 · ✚+10 · 🍞+10', 'game.dyn.log.msg_consume': '🍞 Consumo: −{0} rações ({0} pessoas, {1} colônias)', 'game.dyn.lang.pick': 'Escolher idioma', 'game.dyn.lang.coverage': 'Cobertura {0} %' });
  I18N.add('ar', { 'game.dyn.recruit.msg_noid': 'معرف فريق غير معروف.', 'game.dyn.recruit.msg_chap': '{0} متاح من الفصل {1}.', 'game.dyn.recruit.msg_full': 'الثكنة ممتلئة (١٤ كحد أقصى).', 'game.dyn.recruit.msg_cost': 'موارد غير كافية للتجنيد (⛏30 / طعام 10).', 'game.dyn.recruit.msg_nomod': 'وحدة التجنيد مفقودة.', 'game.dyn.recruit.msg_ok': '{0} ({1}) ينضم إلى {2}.', 'game.dyn.upgrade.msg_noroom': 'لم يتم العثور على الغرفة.', 'game.dyn.upgrade.msg_max3': '{0} بالفعل في المستوى 3.', 'game.dyn.upgrade.msg_cost3': 'تحتاج الترقية إلى ⛏{0} / ⚙{1}.', 'game.dyn.upgrade.msg_ok3': 'تمت ترقية {0} إلى المستوى {1} (إنتاج +35%).', 'game.dyn.log.msg_prod': '🏗 الإنتاج: 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_prod_rat': '🏗 الإنتاج (تخفيض ×0.5): 🔬+{0} · ⛏+{1} · ✚+{2} · 🎓+{3}', 'game.dyn.log.msg_supply': '📦 إمداد سلبي: ⛏+{0} · ⚙+15 · ✚+10 · 🍞+10', 'game.dyn.log.msg_consume': '🍞 استهلاك: −{0} حصص ({0} رؤوس، {1} مستعمرات)', 'game.dyn.lang.pick': 'اختر اللغة', 'game.dyn.lang.coverage': 'التغطية {0} %' });
})();

// v0.60 (N6): Raumszenen & Events UI-Strings in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'game.dyn.room.talk': 'Escena', 'game.dyn.room.next': 'Siguiente →', 'game.dyn.event.title': 'Suceso aleatorio', 'game.dyn.event.close': 'Cerrar', 'game.dyn.event.scene': 'Interacción' });
  I18N.add('fr', { 'game.dyn.room.talk': 'Scène', 'game.dyn.room.next': 'Suivant →', 'game.dyn.event.title': 'Événement aléatoire', 'game.dyn.event.close': 'Fermer', 'game.dyn.event.scene': 'Interaction' });
  I18N.add('zh', { 'game.dyn.room.talk': '场景', 'game.dyn.room.next': '下一步 →', 'game.dyn.event.title': '随机事件', 'game.dyn.event.close': '关闭', 'game.dyn.event.scene': '互动' });
  I18N.add('ja', { 'game.dyn.room.talk': 'シーン', 'game.dyn.room.next': '次へ →', 'game.dyn.event.title': 'ランダムイベント', 'game.dyn.event.close': '閉じる', 'game.dyn.event.scene': 'やりとり' });
  I18N.add('ru', { 'game.dyn.room.talk': 'Сцена', 'game.dyn.room.next': 'Далее →', 'game.dyn.event.title': 'Случайное событие', 'game.dyn.event.close': 'Закрыть', 'game.dyn.event.scene': 'Взаимодействие' });
  I18N.add('pt', { 'game.dyn.room.talk': 'Cena', 'game.dyn.room.next': 'Seguinte →', 'game.dyn.event.title': 'Evento aleatório', 'game.dyn.event.close': 'Fechar', 'game.dyn.event.scene': 'Interação' });
  I18N.add('ar', { 'game.dyn.room.talk': 'مشهد', 'game.dyn.room.next': 'التالي →', 'game.dyn.event.title': 'حدث عشوائي', 'game.dyn.event.close': 'إغلاق', 'game.dyn.event.scene': 'تفاعل' });
})();

// v0.60 (N7a): room.residents in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'game.dyn.room.residents': 'Reside aquí' });
  I18N.add('fr', { 'game.dyn.room.residents': 'Résident ici' });
  I18N.add('zh', { 'game.dyn.room.residents': '驻于此' });
  I18N.add('ja', { 'game.dyn.room.residents': 'ここに在籍' });
  I18N.add('ru', { 'game.dyn.room.residents': 'Здесь состоит' });
  I18N.add('pt', { 'game.dyn.room.residents': 'Reside aqui' });
  I18N.add('ar', { 'game.dyn.room.residents': 'مقيم هنا' });
})();

// v0.60 (N8-P1): Outpost-Modus in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'game.dyn.op.day': 'Día {0}', 'game.dyn.op.tick': '▶ Construir día', 'game.dyn.op.title': 'Outpost (demo)' });
  I18N.add('fr', { 'game.dyn.op.day': 'Jour {0}', 'game.dyn.op.tick': '▶ Journée de chantier', 'game.dyn.op.title': 'Outpost (démo)' });
  I18N.add('zh', { 'game.dyn.op.day': '第 {0} 天', 'game.dyn.op.tick': '▶ 建造一天', 'game.dyn.op.title': '前哨站（演示）' });
  I18N.add('ja', { 'game.dyn.op.day': '{0} 日め', 'game.dyn.op.tick': '▶ 建設デュー', 'game.dyn.op.title': ' outpost（デモ）' });
  I18N.add('ru', { 'game.dyn.op.day': 'День {0}', 'game.dyn.op.tick': '▶ Построить день', 'game.dyn.op.title': 'Аутпост (демо)' });
  I18N.add('pt', { 'game.dyn.op.day': 'Dia {0}', 'game.dyn.op.tick': '▶ Construir dia', 'game.dyn.op.title': 'Outpost (demo)' });
  I18N.add('ar', { 'game.dyn.op.day': 'اليوم {0}', 'game.dyn.op.tick': '▶ بناء اليوم', 'game.dyn.op.title': 'مركز متقدم (تجريبي)' });
})();

// v0.60 (N9): VN-Viewer in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'game.dyn.vn.done': '✓ Terminar historia' });
  I18N.add('fr', { 'game.dyn.vn.done': '✓ Terminer l\'histoire' });
  I18N.add('zh', { 'game.dyn.vn.done': '✓ 完成故事' });
  I18N.add('ja', { 'game.dyn.vn.done': '✓ ストーリー終了' });
  I18N.add('ru', { 'game.dyn.vn.done': '✓ Завершить историю' });
  I18N.add('pt', { 'game.dyn.vn.done': '✓ Concluir história' });
  I18N.add('ar', { 'game.dyn.vn.done': '✓ إنهاء القصة' });
})();

// v0.60 (N10): NPC-Strings in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'game.dyn.npc.title': 'Personal de la base', 'game.dyn.npc.chat': '💬 Charlar' });
  I18N.add('fr', { 'game.dyn.npc.title': 'Personnel de la base', 'game.dyn.npc.chat': '💬 Bavarder' });
  I18N.add('zh', { 'game.dyn.npc.title': '基地人员', 'game.dyn.npc.chat': '💬 闲聊' });
  I18N.add('ja', { 'game.dyn.npc.title': '基地人員', 'game.dyn.npc.chat': '💬 おしゃべり' });
  I18N.add('ru', { 'game.dyn.npc.title': 'Персонал базы', 'game.dyn.npc.chat': '💬 Поболтать' });
  I18N.add('pt', { 'game.dyn.npc.title': 'Pessoal da base', 'game.dyn.npc.chat': '💬 Conversar' });
  I18N.add('ar', { 'game.dyn.npc.title': 'أفراد القاعدة', 'game.dyn.npc.chat': '💬 دردشة' });
})();

// v0.62 (S1): Dienstbericht-Strings in 7 weiteren Sprachen
(function(){
  if (typeof I18N === 'undefined' || typeof I18N.add !== 'function') return;
  I18N.add('es', { 'game.dyn.report.stats_btn': '📊 Informe de servicio', 'game.dyn.stats.title': '📊 Informe de servicio · Legajos del SGC', 'game.dyn.stats.level': 'Nivel', 'game.dyn.stats.xp': 'XP', 'game.dyn.stats.kills': 'Bajas', 'game.dyn.stats.missions': 'Misiones', 'game.dyn.stats.medals': 'Condecoraciones', 'game.dyn.stats.recent': 'Eventos de XP recientes', 'game.dyn.stats.empty': 'Aún sin estadísticas — ¡juega una misión!', 'game.dyn.stats.skill.cmd': 'Mando', 'game.dyn.stats.skill.def': 'Defensa', 'game.dyn.stats.skill.sci': 'Ciencia', 'game.dyn.stats.skill.med': 'Medicina' });
  I18N.add('fr', { 'game.dyn.report.stats_btn': '📊 Rapport de service', 'game.dyn.stats.title': '📊 Rapport de service · Dossiers du SGC', 'game.dyn.stats.level': 'Niveau', 'game.dyn.stats.xp': 'XP', 'game.dyn.stats.kills': 'Éliminations', 'game.dyn.stats.missions': 'Missions', 'game.dyn.stats.medals': 'Décorations', 'game.dyn.stats.recent': 'Événements XP récents', 'game.dyn.stats.empty': 'Pas encore de stats — lancez une mission !', 'game.dyn.stats.skill.cmd': 'Commandement', 'game.dyn.stats.skill.def': 'Défense', 'game.dyn.stats.skill.sci': 'Science', 'game.dyn.stats.skill.med': 'Médecine' });
  I18N.add('zh', { 'game.dyn.report.stats_btn': '📊 服役报告', 'game.dyn.stats.title': '📊 服役报告 · SGC 人事档案', 'game.dyn.stats.level': '等级', 'game.dyn.stats.xp': 'XP', 'game.dyn.stats.kills': '击杀', 'game.dyn.stats.missions': '任务', 'game.dyn.stats.medals': '勋章', 'game.dyn.stats.recent': '最近的XP事件', 'game.dyn.stats.empty': '暂无统计 — 玩一局任务吧！', 'game.dyn.stats.skill.cmd': '指挥', 'game.dyn.stats.skill.def': '防御', 'game.dyn.stats.skill.sci': '科学', 'game.dyn.stats.skill.med': '医疗' });
  I18N.add('ja', { 'game.dyn.report.stats_btn': '📊 服務報告', 'game.dyn.stats.title': '📊 服務報告 · SGC 人員档案', 'game.dyn.stats.level': 'レベル', 'game.dyn.stats.xp': 'XP', 'game.dyn.stats.kills': '撃破', 'game.dyn.stats.missions': '任務', 'game.dyn.stats.medals': '勲章', 'game.dyn.stats.recent': '最近のXPイベント', 'game.dyn.stats.empty': '統計はまだありません — ミッションに出よう！', 'game.dyn.stats.skill.cmd': '指揮', 'game.dyn.stats.skill.def': '防御', 'game.dyn.stats.skill.sci': '科学', 'game.dyn.stats.skill.med': '医療' });
  I18N.add('ru', { 'game.dyn.report.stats_btn': '📊 Донесение о службе', 'game.dyn.stats.title': '📊 Донесение о службе · Личные дела СGC', 'game.dyn.stats.level': 'Уровень', 'game.dyn.stats.xp': 'XP', 'game.dyn.stats.kills': 'Убийства', 'game.dyn.stats.missions': 'Миссии', 'game.dyn.stats.medals': 'Награды', 'game.dyn.stats.recent': 'Последние события опыта', 'game.dyn.stats.empty': 'Пока нет статистики — сыграйте миссию!', 'game.dyn.stats.skill.cmd': 'Командование', 'game.dyn.stats.skill.def': 'Оборона', 'game.dyn.stats.skill.sci': 'Наука', 'game.dyn.stats.skill.med': 'Медицина' });
  I18N.add('pt', { 'game.dyn.report.stats_btn': '📊 Relatório de serviço', 'game.dyn.stats.title': '📊 Relatório de serviço · Registros do SGC', 'game.dyn.stats.level': 'Nível', 'game.dyn.stats.xp': 'XP', 'game.dyn.stats.kills': 'Abates', 'game.dyn.stats.missions': 'Missões', 'game.dyn.stats.medals': 'Medalhas', 'game.dyn.stats.recent': 'Eventos de XP recentes', 'game.dyn.stats.empty': 'Ainda sem estatísticas — jogue uma missão!', 'game.dyn.stats.skill.cmd': 'Comando', 'game.dyn.stats.skill.def': 'Defesa', 'game.dyn.stats.skill.sci': 'Ciência', 'game.dyn.stats.skill.med': 'Medicina' });
  I18N.add('ar', { 'game.dyn.report.stats_btn': '📊 تقرير الخدمة', 'game.dyn.stats.title': '📊 تقرير الخدمة · ملفات موظفي SGC', 'game.dyn.stats.level': 'المستوى', 'game.dyn.stats.xp': 'XP', 'game.dyn.stats.kills': 'الإسقاطات', 'game.dyn.stats.missions': 'المهام', 'game.dyn.stats.medals': 'الأوسمة', 'game.dyn.stats.recent': 'أحداث XP الأخيرة', 'game.dyn.stats.empty': 'لا إحصاءات بعد — العب مهمة!', 'game.dyn.stats.skill.cmd': 'القيادة', 'game.dyn.stats.skill.def': 'الدفاع', 'game.dyn.stats.skill.sci': 'العلوم', 'game.dyn.stats.skill.med': 'الطب' });
})();
