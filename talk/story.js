const topics = {
  who: {
    title: 'Who are you?',
    line: "Depends on how you found this page—through a paper, GitHub, or some galgame or BanG Dream QQ group.",
    items: {
      intro: {
        title: 'Introduce yourself.',
        line: "I'm Ars1027, or Chen Zixing. I'm a graduate student at the University of Chinese Academy of Sciences."
      },
      research: {
        title: 'What do you study?',
        line: "I focus on embodied AI and computer vision."
      },
      dev: {
        title: 'What have you built?',
        line: "I'm one of the AstrBot developers. I've also made a Twitter plugin and a little lyrics display for NetEase Cloud Music. More on GitHub!",
        link: 'GitHub'
      },
      handle: {
        title: 'Why Ars1027?',
        line: "I'm a BanG Dream! fan, and my favorite is Arisa Ichigaya from Poppin’Party. Ars is from her name, and 1027 is her birthday."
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
        line: 'Mostly messing around with open models like Anima, Krea2, and MOSS-IMAGE. I like tweaking one small parameter just to see where it breaks or surprises me.',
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
    line: "Mostly wanted a place of my own that didn't look like a standard resume template.",
    items: {
      design: {
        title: 'Where did the idea come from?',
        line: "I wanted it to feel like a messy desk you can actually drag things around on—papers, drawings, music, whatever I'm working on."
      },
      yuki: {
        title: 'Why Yuki Minakami?',
        line: "Yuki Minakami from Wonderful Everyday. She's been one of my favorite characters for a long time, so I wanted her to be the first thing you see here."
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
        line: 'The TV is Bilibili, the cat is GitHub, the swirl is my NetEase Cloud Music page, and the speech bubble is right here.'
      }
    }
  }
}

// A visitor and the person on the other side of the screen, looking up.
const skyQuestions = [
  {
    line: 'If we both look up right now, are we looking at the same sky?',
    answers: ['Yes. Same sky.', 'No. Two different ones.']
  },
  {
    line: 'You call it blue. How do I know your blue looks anything like mine?',
    answers: ["You don't.", 'We just agree to call it blue.']
  },
  {
    line: 'Then close your eyes for a second. When the blue is gone, is the sky still there?',
    alternate: 'Just a word we share, then. If you close your eyes and let go of the word, is the sky still there?',
    answers: ['Of course it is.', "Only as long as I'm looking."]
  },
  {
    line: "You sound sure. Yet everything you can tell me about it has to pass through words. What about the part that won't fit?",
    alternate: "If the world stops where your eyes stop, what about the part that won't fit into words at all?",
    answers: ['You leave it unsaid.', 'You still try to point at it.']
  },
  {
    line: 'I typed these lines long before you opened this page. So who is talking to you right now?',
    alternate: 'Pointing at it through a screen, then. I typed these lines long before you opened this page—who is talking to you right now?',
    answers: ['You, from earlier.', 'Just my own head reading it.']
  },
  {
    line: 'And this page only exists while the tab is open. Once you close it, does any of this stay?',
    alternate: 'Your own head, inside a browser tab. Once you close it, does any of this stay?',
    answers: ['Maybe a line or two.', 'No. It goes back to nothing.']
  },
  {
    line: 'One last thing. Even if we can never prove we share the same world—can today still be a good day?',
    alternate: 'Back to nothing, then. Even so—even if none of this can be proved—can today still be a good day?',
    answers: ['Yeah. It can.', 'I hope so.']
  }
]
