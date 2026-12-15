const topics = {
  who: {
    title: 'Who are you?',
    line: "Depends on where we met. In a paper, on GitHub, or at a Poppin’Party show?",
    items: {
      intro: {
        title: 'Introduce yourself.',
        line: "I'm Ars1027, or Chen Zixing. I'm a graduate student at the University of Chinese Academy of Sciences."
      },
      research: {
        title: 'What do you study?',
        line: "Embodied AI and computer vision. Say there's a cup on the desk. How does a robot see it, then reach out and pick it up?"
      },
      dev: {
        title: 'What have you built?',
        line: "I'm one of the AstrBot developers. I've also made a Twitter plugin and a little lyrics display for NetEase Cloud Music. More on GitHub!",
        link: 'GitHub'
      },
      handle: {
        title: 'Why Ars1027?',
        line: "I'm a BanG Dream! fan. My favorite is Arisa Ichigaya from Poppin’Party. The Ars in my name is a little nod to her."
      }
    }
  },
  likes: {
    title: 'What are you into?',
    line: "How much time do you have? If we start talking about visual novels, we might be here a while.",
    items: {
      gal: {
        title: 'Your top three visual novels?',
        line: 'WHITE ALBUM2, Full Metal Daemon Muramasa, and Wonderful Everyday (SubaHibi). You’ve already met someone from that last one.'
      },
      music: {
        title: 'What do you listen to?',
        line: "Japanese music, Cantopop, and R&B. Oh, and I'm an EF. That's short for Eason Fan. Want to see how much Eason Chan is in my playlists?",
        link: 'Music'
      },
      art: {
        title: 'How do you make your art?',
        line: 'I like tinkering with open models like Anima, Krea2 and MOSS-IMAGE. Half the fun is changing one little thing to see what happens.',
        link: 'gallery'
      },
      gym: {
        title: 'Do you work out?',
        line: "I do! Still a beginner, though. I train with people who know what they're doing. For now I'm just trying to get the form right."
      }
    }
  },
  why: {
    title: 'Why make this site?',
    line: 'Did the dots catch your eye first, or was it the girl looking back at you?',
    items: {
      design: {
        title: 'Where did the idea come from?',
        line: 'I pictured my desk from above. A paper under a drawing, a song playing, something half finished. I wanted you to be able to move things around.'
      },
      yuki: {
        title: 'Why Yuki Minakami?',
        line: 'Yuki Minakami is from Wonderful Everyday. She’s one of my all-time favorite characters. With her here, opening this page feels a bit like coming home.'
      }
    }
  },
  how: {
    title: 'How do I explore?',
    line: 'You can leave the cards scattered across the page. They’ll still be where you left them when we finish talking.',
    items: {
      drag: {
        title: 'How do I move around?',
        line: 'Drag any empty stretch of dots with your mouse or finger. Lost your way? Double-click the background or press Esc on the homepage to re-center.'
      },
      essay: {
        title: 'Where are the papers?',
        line: 'Click Essay, then a card. View paper or View patent opens the reader. Paper homepage takes you to the publisher.',
        link: 'essay'
      },
      gallery: {
        title: 'How do I browse Gallery?',
        line: 'Click Gallery to draw a picture card. Open it, use the arrows to browse, and click the image to zoom in. Click again to zoom out.',
        link: 'gallery'
      },
      icons: {
        title: 'What are the four icons?',
        line: 'The little TV is Bilibili, the cat is GitHub, and the swirl opens my NetEase Cloud Music page. The speech bubble? You found it.'
      }
    }
  }
}

// A visitor and the person on the other side of the screen, looking up.
const skyQuestions = [
  {
    line: 'If we both look up right now, will we see the same sky?',
    answers: ['Yes. One sky.', 'No. Different horizons.']
  },
  {
    line: 'You call it blue. How could I tell if your blue looks anything like mine?',
    answers: ['Let me paint it for you.', 'You might never know.']
  },
  {
    line: 'I close my eyes. For a moment, the whole sky fits behind my eyelids. Where is it now?',
    alternate: 'Then let me try it blind. When I close my eyes and still see blue, where is the sky?',
    answers: ['Still above your head.', 'In the light you remember.']
  },
  {
    line: 'Suppose I forget this afternoon. If you tell me about it tomorrow, whose memory will I have?',
    alternate: 'If that light fades and you describe its color to me tomorrow, whose memory will I have?',
    answers: ['Yours. You were here.', 'Ours, from then on.']
  },
  {
    line: 'I wrote these words before you came here. Who is speaking to you now?',
    alternate: 'Ours. I like that. I wrote this long before you arrived, though. Who is speaking to you now?',
    answers: ['You, a little while ago.', 'The voice in my head.']
  },
  {
    line: 'I left a little space at the end of the page. What would you put there?',
    alternate: 'Then let that voice finish this page. What would you write in the space I left at the end?',
    answers: ['My name.', 'An open window.']
  },
  {
    line: 'One last question. When you close this page, will you look up for a second?',
    answers: ['Yes. Let’s look up together.', 'Stay with me a little longer.']
  }
]
