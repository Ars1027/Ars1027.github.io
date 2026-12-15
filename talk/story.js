// Each pair is [English, 中文]. The keys double as the reading history IDs.
const topics = {
  who: {
    title: ['Who are you?', '你是谁？'],
    line: ["Depends on where we met. In a paper, on GitHub, or at a Poppin’Party show?", '你是在哪儿认识我的？论文署名里，GitHub 上，还是在聊 Poppin’Party 的时候？'],
    items: {
      intro: {
        title: ['Introduce yourself.', '先自我介绍一下吧。'],
        line: ["I'm Ars1027, or Chen Zixing (陈子星). I'm a graduate student at the University of Chinese Academy of Sciences.", '我是 Ars1027，陈子星。现在是中国科学院大学的一名研究生，平时我们都叫它国科大。']
      },
      research: {
        title: ['What do you study?', '你的研究方向是什么？'],
        line: ["Embodied AI and computer vision. Say there's a cup on the desk. How does a robot see it, then reach out and pick it up?", '具身智能和机器视觉。比如桌上有个杯子，机器人怎么看见它，又怎么伸手把它拿起来？我对这中间的过程很感兴趣。']
      },
      dev: {
        title: ['What have you built?', '你做过哪些项目？'],
        line: ["I'm one of the AstrBot developers. I've also made a Twitter plugin and a little lyrics display for NetEase Cloud Music. More on GitHub!", '我是 AstrBot 的开发者之一。还做过 Twitter 插件、网易云桌面歌词之类的小东西。想翻翻我的其他项目，可以去 GitHub 看看。'],
        link: 'GitHub'
      },
      handle: {
        title: ['Why Ars1027?', '为什么叫 Ars1027？'],
        line: ["I'm a BanG Dream! fan. My favorite is Arisa Ichigaya from Poppin’Party. The Ars in my name is a little nod to her.", '因为我是 BanG Dream! 粉丝，推的是 Poppin’Party 的市谷有咲。名字里的 Ars，就是悄悄藏进去的 Arisa。']
      }
    }
  },
  likes: {
    title: ['What are you into?', '平时喜欢做什么？'],
    line: ["How much time do you have? If we start talking about visual novels, we might be here a while.", '你有多少时间？要是从 Galgame 开始聊，可能一时半会儿聊不完哦。'],
    items: {
      gal: {
        title: ['Your top three visual novels?', '最喜欢的三部 Galgame？'],
        line: ['WHITE ALBUM2, Full Metal Daemon Muramasa, and Wonderful Everyday (SubaHibi). You’ve already met someone from that last one.', '我心中的前三是《白色相簿2》《装甲恶鬼村正》和《素晴日》。最后一部里有个人，你已经见过了。']
      },
      music: {
        title: ['What do you listen to?', '平时听什么歌？'],
        line: ["Japanese music, Cantopop, and R&B. Oh, and I'm an EF. That's short for Eason Fan. Want to see how much Eason Chan is in my playlists?", '我喜欢日音、粤语歌和 R&B。还有，我是个 EF，也就是陈奕迅的粉丝。要不要去我的网易云里找找看，歌单里藏了多少首陈奕迅？'],
        link: 'Music'
      },
      art: {
        title: ['How do you make your art?', '聊聊 AI 绘画吧。'],
        line: ['I like tinkering with open models like Anima, Krea2 and MOSS-IMAGE. Half the fun is changing one little thing to see what happens.', '喜欢鼓捣 Anima、Krea2、MOSS-IMAGE 这样的开源绘图模型，可玩性很强。每次只改一点点，看看画面会变成什么样。成图都放在 Gallery 里。'],
        link: 'gallery'
      },
      gym: {
        title: ['Do you work out?', '你也健身吗？'],
        line: ["I do! Still a beginner, though. I train with people who know what they're doing. For now I'm just trying to get the form right.", '练的！不过目前还是新手，跟着大佬练。先把动作做标准再说。']
      }
    }
  },
  why: {
    title: ['Why make this site?', '为什么做这个网站？'],
    line: ['Did the dots catch your eye first, or was it the girl looking back at you?', '你第一眼注意到的是这些网点，还是那个也在看着你的女孩子？'],
    items: {
      design: {
        title: ['Where did the idea come from?', '设计灵感从哪儿来？'],
        line: ['I pictured my desk from above. A paper under a drawing, a song playing, something half finished. I wanted you to be able to move things around.', '我想把自己的桌面摊开给你看。论文上压着一张画，耳机里放着歌，旁边还有没写完的代码。你坐下来，想先翻哪样都行。']
      },
      yuki: {
        title: ['Why Yuki Minakami?', '为什么选择水上由岐？'],
        line: ['Yuki Minakami is from Wonderful Everyday. She’s one of my all-time favorite characters. With her here, opening this page feels a bit like coming home.', '水上由岐出自《素晴日》，是我最喜欢的二次元角色之一。把她放在这里，每次打开首页，就有点回家的感觉。']
      }
    }
  },
  how: {
    title: ['How do I explore?', '这个网站怎么玩？'],
    line: ['You can leave the cards scattered across the page. They’ll still be where you left them when we finish talking.', '卡片摊在桌上就好。等我们聊完回去，它们还在呢。'],
    items: {
      drag: {
        title: ['How do I move around?', '如何拖动画布？'],
        line: ['Drag any empty stretch of dots with your mouse or finger. Lost your way? Double-click the background or press Esc on the homepage to re-center.', '用鼠标按住网点空白处拖动，手机上用手指拖就行。找不到中心了？在首页双击背景，或按 Esc，就能回到原位。']
      },
      essay: {
        title: ['Where are the papers?', '如何查看论文？'],
        line: ['Click Essay, then a card. View paper or View patent opens the reader. Paper homepage takes you to the publisher.', '点 Essay 抽出一张卡，再点卡片看简介。View paper 和 View patent 可以在线阅读，论文还可以从 Paper homepage 去出版方页面。'],
        link: 'essay'
      },
      gallery: {
        title: ['How do I browse Gallery?', '如何浏览画廊？'],
        line: ['Click Gallery to draw a picture card. Open it, use the arrows to browse, and click the image to zoom in. Click again to zoom out.', '点 Gallery 抽出一张画，再点它打开大图。用左右箭头或方向键翻页，点图片可以放大，再点一次就能缩回。'],
        link: 'gallery'
      },
      icons: {
        title: ['What are the four icons?', '四个图标分别是什么？'],
        line: ['The little TV is Bilibili, the cat is GitHub, and the swirl opens my NetEase Cloud Music page. The speech bubble? You found it.', '小电视是 B 站，猫是 GitHub，旋涡是我的网易云音乐页。剩下那个像素气泡？你已经点进来了。']
      }
    }
  }
}

// A visitor and the person on the other side of the screen, looking up.
const skyQuestions = [
  {
    line: ['If we both look up right now, will we see the same sky?', '如果我们现在一起抬头，看到的会是同一片天空吗？'],
    answers: [['Yes. One sky.', '会。天空只有一片。'], ['No. Different horizons.', '不会。各有各的地平线。']]
  },
  {
    line: ['You call it blue. How could I tell if your blue looks anything like mine?', '你说它是蓝色的。可我怎么知道，你看到的蓝，和我看到的蓝是一样的？'],
    answers: [['Let me paint it for you.', '我可以画给你看。'], ['You might never know.', '也许你永远都不会知道。']]
  },
  {
    line: ['I close my eyes. For a moment, the whole sky fits behind my eyelids. Where is it now?', '闭上眼睛，一整片天空就藏进了薄薄的眼睑后面。现在，天空在哪里？'],
    alternate: ['Then let me try it blind. When I close my eyes and still see blue, where is the sky?', '那就让我闭上眼睛试试吧。眼前还留着一抹蓝。这时候，天空在哪里？'],
    answers: [['Still above your head.', '还在你头顶。'], ['In the light you remember.', '在你记住的光里。']]
  },
  {
    line: ['Suppose I forget this afternoon. If you tell me about it tomorrow, whose memory will I have?', '假如我忘了这个下午，明天你再把它讲给我听。到那时，我拥有的是谁的记忆？'],
    alternate: ['If that light fades and you describe its color to me tomorrow, whose memory will I have?', '如果那束光淡了，明天由你来告诉我它是什么颜色。到那时，我拥有的是谁的记忆？'],
    answers: [['Yours. You were here.', '你的。你曾经在这里。'], ['Ours, from then on.', '从那一刻起，是我们的。']]
  },
  {
    line: ['I wrote these words before you came here. Who is speaking to you now?', '在你来到这里以前，我就写好了这些话。现在，和你说话的是谁？'],
    alternate: ['Ours. I like that. I wrote this long before you arrived, though. Who is speaking to you now?', '「我们的」。我喜欢这个说法。可是我早在你来之前就写下了这行字。现在，和你说话的是谁？'],
    answers: [['You, a little while ago.', '稍早一些时候的你。'], ['The voice in my head.', '我心里读出这行字的声音。']]
  },
  {
    line: ['I left a little space at the end of the page. What would you put there?', '我在这一页的末尾留了一小块空白。你会往那里写什么？'],
    alternate: ['Then let that voice finish this page. What would you write in the space I left at the end?', '那就让这个声音替我写完这一页吧。最后那块空白，你想写些什么？'],
    answers: [['My name.', '我的名字。'], ['An open window.', '什么都不写。让它像一扇窗。']]
  },
  {
    line: ['One last question. When you close this page, will you look up for a second?', '最后一个问题。等你关掉这一页，愿意抬头看一眼吗？'],
    answers: [['Yes. Let’s look up together.', '好啊。一起抬头吧。'], ['Stay with me a little longer.', '再陪我坐一会儿吧。']]
  }
]
