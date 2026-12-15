// Content stays local. Image paths are relative to index.html.
const site = {
  links: [
    {title:'Bilibili', icon:'bilibili.svg', url:'https://space.bilibili.com/174516277'},
    {title:'GitHub', icon:'github.svg', url:'https://github.com/Ars1027'},
    {title:'Music', icon:'neteasecloudmusic.svg', url:'music/index.html'},
    {title:'Talk', icon:'talk/bubble.svg'}
  ],
  essay: [
    {
      kind: 'Paper', year: 2026, label: 'Thin-film reconstruction',
      title: 'Thin-film structure reconstruction and physical parameters retrieval from high-resolution glow discharge spectrometry depth profiles using starfish optimization algorithm',
      credit: 'Spectrochimica Acta Part B: Atomic Spectroscopy · 243 (2026), 107587',
      authors: 'Gong-Wen Liu¹, Zi-Xing Chen¹, Jing-Cheng Yang, Song-You Lian, Jiang-Yong Wang',
      contribution: '¹ Gong-Wen Liu and Zi-Xing Chen contributed equally.',
      summary: 'We combined the MRI-CRAS model with starfish optimization to recover layer thicknesses and distortion parameters from glow discharge spectra. For a Ni/Cr multilayer sample, the recovered thicknesses differed from electron microscopy measurements by 1.51 nm per layer on average.',
      image: 'previews/gds.jpg',
      slug: 'thin-film-reconstruction',
      url: 'https://doi.org/10.1016/j.sab.2026.107587'
    },
    {
      kind: 'Paper', year: 2026, label: 'Decision costs in recommendations',
      title: 'Intelligent recommendation model incorporating decision cost constraints and Lagrangian solution algorithm',
      original: '融入决策代价约束的智能推荐模型及拉格朗日求解算法',
      credit: 'Journal of Computer Applications · 46(6), 1904–1912 (2026)',
      authors: 'Jinpeng Ye, Jiubing Liu, Zixing Chen, Jiaxin Liu, Dun Liu, Biao Xu',
      summary: 'We modeled recommendation accuracy under decision cost and diversity constraints. On MovieLens, our Lagrangian solver cut computation time by at least 90.317% relative to Gurobi, with a decrease of at most 0.694% in the objective value.',
      image: 'previews/recommendation.jpg',
      slug: 'recommendation',
      url: 'https://www.joca.cn/EN/abstract/abstract27539.shtml'
    },
    {
      kind: 'Patent application', year: 2026, label: 'Thin-film depth resolution',
      title: 'An efficient method and system for improving the resolution of thin-film depth profiles',
      original: '一种高效的薄膜深度剖析数据分辨率提升方法及系统',
      credit: 'CN 123244322 A · Shantou University · Published 8 Dec 2026',
      authors: '刘恭文、陈子星、杨敬诚、王一鸣、连松友、王江涌',
      summary: 'The method uses a genetic particle swarm algorithm to tune regularization and smoothing together. It limits Newton iterations during the search, then runs a final deconvolution to recover the film layers.',
      image: 'previews/resolution.jpg',
      slug: 'depth-resolution'
    },
    {
      kind: 'Patent application', year: 2026, label: 'Starfish optimization for thin films',
      title: 'Extracting thin-film physical parameters from glow discharge data using starfish optimization and a quantitative depth-profiling model',
      original: '基于海星优化算法和深度剖析定量模型从辉光放电数据提取薄膜物理参数的方法',
      credit: 'CN 122451361 A · Shantou University · Published 24 Jul 2026',
      authors: '刘恭文、陈子星、杨敬诚、连松友、王江涌',
      summary: 'The method fits a quantitative model to normalized glow discharge data. Starfish optimization estimates the initial roughness, its rate of change, crater geometry and individual layer thicknesses together.',
      image: 'previews/starfish.jpg',
      slug: 'starfish-optimization'
    }
  ],
  projects: [
    {
      title: 'Twitter / X for AstrBot',
      image: 'previews/twitter.png',
      summary: 'Follow X accounts and send updates to QQ and Telegram chats.',
      url: 'https://github.com/Ars1027/astrbot_plugin_twitter'
    },
    {
      title: 'NetEase Island Lyrics',
      image: 'previews/island.png',
      summary: 'A floating lyrics widget for NetEase Cloud Music on Windows.',
      url: 'https://github.com/Ars1027/netease-island-lyrics'
    },
    {
      title: 'AstrBot',
      image: 'previews/astrbot.png',
      summary: 'An open-source platform for AI agents across messaging apps.',
      url: 'https://github.com/AstrBotDevs/AstrBot'
    }
  ],
  gallery: []
}
