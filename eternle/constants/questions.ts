export type Question = {
  question: string;
  options: string[];
  correctIndex: number;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  bible?: {
    reference: string;
    text: string;
    verseText?: string;
  };
};

export const questions: Question[] = [
  {
    question: 'Who built the ark?',
    options: ['Moses', 'Noah', 'Abraham', 'David'],
    correctIndex: 1,
    category: 'Old Testament',
    difficulty: 'easy',
    bible: {
      reference: 'Genesis 6:14-22',
      text: 'God instructs Noah to build the ark.',
      verseText: '“…Make thee an ark of gopher wood…”',
    },
  },
  {
    question: 'In how many days did God create the heavens and the earth?',
    options: ['3 days', '5 days', '6 days', '7 days'],
    correctIndex: 2, // 6 days of creation; 7th is rest
    category: 'Creation',
    difficulty: 'easy',
    bible: {
      reference: 'Genesis 1:31',
      text: 'Creation is completed on the sixth day; God rests on the seventh.',
      verseText:
        '“And God saw every thing that he had made, and, behold, it was very good. And the evening and the morning were the sixth day.”',
    },
  },
  {
    question: 'Where was Jesus born?',
    options: ['Nazareth', 'Jerusalem', 'Bethlehem', 'Capernaum'],
    correctIndex: 2,
    category: 'Gospels',
    difficulty: 'easy',
    bible: {
      reference: 'Luke 2:4-7',
      text: 'Jesus is born in Bethlehem.',
      verseText:
        '“…And she brought forth her firstborn son… and laid him in a manger…”',
    },
  },
  {
    question: 'Which disciple denied Jesus three times?',
    options: ['Peter', 'John', 'James', 'Thomas'],
    correctIndex: 0,
    category: 'Gospels',
    difficulty: 'medium',
    bible: {
      reference: 'Luke 22:54-62',
      text: 'Peter denies Jesus three times.',
      verseText:
        '“…Peter remembered the word of the Lord… And Peter went out, and wept bitterly.”',
    },
  },
  {
    question: 'What is the first book of the Bible?',
    options: ['Exodus', 'Genesis', 'Leviticus', 'Numbers'],
    correctIndex: 1,
    category: 'Old Testament',
    difficulty: 'easy',
    bible: {
      reference: 'Genesis 1:1',
      text: 'Genesis is the first book of the Bible.',
      verseText: '“In the beginning God created the heaven and the earth.”',
    },
  },
  {
    question: 'What did God use as a sign of His covenant with Noah?',
    options: ['A dove', 'A burning bush', 'A rainbow', 'A star'],
    correctIndex: 2,
    category: 'Old Testament',
    difficulty: 'medium',
    bible: {
      reference: 'Genesis 9:13',
      text: 'God sets the rainbow as a sign of His covenant.',
      verseText:
        '“I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.”',
    },
  },
  {
    question: 'How many days and nights did it rain during the flood?',
    options: ['7', '20', '40', '70'],
    correctIndex: 2,
    category: 'Old Testament',
    difficulty: 'medium',
    bible: {
      reference: 'Genesis 7:12',
      text: 'Rain fell forty days and forty nights.',
      verseText: '“And the rain was upon the earth forty days and forty nights.”',
    },
  },
  {
    question: 'Who was thrown into the lions den?',
    options: ['Daniel', 'David', 'Joseph', 'Elijah'],
    correctIndex: 0,
    category: 'Old Testament',
    difficulty: 'hard',
    bible: {
      reference: 'Daniel 6:16-23',
      text: 'Daniel is thrown into the lions’ den and God delivers him.',
      verseText:
        '“My God hath sent his angel, and hath shut the lions’ mouths…”',
    },
  },
  {
    question: 'Who led the Israelites out of Egypt?',
    options: ['Moses', 'Aaron', 'Joshua', 'David'],
    correctIndex: 0,
    category: 'Old Testament',
    difficulty: 'easy',
    bible: {
      reference: 'Exodus 13:14',
      text: 'The LORD brought Israel out of Egypt by a strong hand (Moses led the people).',
      verseText:
        '“…By strength of hand the LORD brought us out from Egypt…”',
    },
  },
  {
    question: 'How many commandments did God give Moses?',
    options: ['Five', 'Ten', 'Twelve', 'Twenty'],
    correctIndex: 1,
    category: 'Torah',
    difficulty: 'easy',
    bible: {
      reference: 'Exodus 20:1-17',
      text: 'The Ten Commandments are given to Moses.',
    },
  },
  {
    question: 'Who refused to bow to Nebuchadnezzar\'s statue?',
    options: ['Shadrach', 'Daniel', 'Meshach', 'Abednego'],
    correctIndex: 0,
    category: 'Prophets',
    difficulty: 'easy',
    bible: {
      reference: 'Daniel 3:16-18',
      text: 'Shadrach, Meshach, and Abednego refuse to bow.',
      verseText:
        '“…be it known unto thee, O king, that we will not serve thy gods…”',
    },
  },
  {
    question: 'What is the name of Jesus\'s mother?',
    options: ['Mary', 'Martha', 'Ruth', 'Esther'],
    correctIndex: 0,
    category: 'Gospels',
    difficulty: 'easy',
    bible: {
      reference: 'Luke 1:26-38',
      text: 'Mary is told she will give birth to Jesus.',
      verseText:
        '“…thou shalt conceive in thy womb, and bring forth a son, and shalt call his name JESUS.”',
    },
  },
  {
    question: 'Which Gospel includes many of Jesus\'s parables?',
    options: ['Matthew', 'Mark', 'Luke', 'John'],
    correctIndex: 2,
    category: 'Gospels',
    difficulty: 'easy',
    bible: {
      reference: 'Luke 8:4-15',
      text: 'Luke records many parables, including the Parable of the Sower.',
      verseText:
        '“A sower went out to sow his seed…”',
    },
  },
  {
    question: 'In David and Goliath, what did David use to defeat Goliath?',
    options: ['Sword', 'Spear', 'Sling', 'Bow'],
    correctIndex: 2,
    category: 'Old Testament',
    difficulty: 'medium',
    bible: {
      reference: '1 Samuel 17:49-50',
      text: 'David strikes Goliath with a stone from his sling.',
      verseText:
        '“…David… slung it, and smote the Philistine in his forehead…”',
    },
  },
  {
    question: 'Before becoming a disciple, Peter was a what?',
    options: ['Carpenter', 'Fisherman', 'Tax collector', 'Shepherd'],
    correctIndex: 1,
    category: 'New Testament',
    difficulty: 'medium',
    bible: {
      reference: 'Matthew 4:18-20',
      text: 'Peter (Simon) was a fisherman when Jesus called him to follow.',
      verseText:
        '“…they were casting a net into the sea: for they were fishers.”',
    },
  },
  {
    question: 'Which disciple doubted Jesus\'s resurrection?',
    options: ['Peter', 'James', 'Thomas', 'Philip'],
    correctIndex: 2,
    category: 'Gospels',
    difficulty: 'medium',
    bible: {
      reference: 'John 20:24-29',
      text: 'Thomas doubts and later believes when he sees Jesus.',
      verseText:
        '“…be not faithless, but believing.”',
    },
  },
  {
    question: 'Which sea did the Israelites cross during the Exodus?',
    options: ['Red Sea', 'Dead Sea', 'Sea of Galilee', 'Red Ocean'],
    correctIndex: 0,
    category: 'Old Testament',
    difficulty: 'medium',
    bible: {
      reference: 'Exodus 14:21-31',
      text: 'Israel crosses the Red Sea on dry ground.',
      verseText:
        '“…the children of Israel went into the midst of the sea upon the dry ground…”',
    },
  },
  {
    question: 'In the book of Jonah, who was swallowed by a big fish?',
    options: ['Jonah', 'Moses', 'Amos', 'Elijah'],
    correctIndex: 0,
    category: 'Prophets',
    difficulty: 'medium',
    bible: {
      reference: 'Jonah 1:17',
      text: 'Jonah is swallowed by a great fish.',
      verseText:
        '“Now the LORD had prepared a great fish to swallow up Jonah. And Jonah was in the belly of the fish three days and three nights.”',
    },
  },
  {
    question: 'How many tribes of Israel are there?',
    options: ['10', '11', '12', '13'],
    correctIndex: 2,
    category: 'Old Testament',
    difficulty: 'hard',
    bible: {
      reference: 'Genesis 49:28',
      text: 'Israel’s sons are the twelve tribes of Israel.',
      verseText:
        '“All these are the twelve tribes of Israel: and this is it that their father spake unto them, and blessed them…”',
    },
  },
  {
    question: 'What mountain is often associated with Abraham offering Isaac?',
    options: ['Sinai', 'Moriah', 'Carmel', 'Zion'],
    correctIndex: 1,
    category: 'Old Testament',
    difficulty: 'hard',
    bible: {
      reference: 'Genesis 22:2',
      text: 'Abraham is told to offer Isaac in the land of Moriah.',
      verseText:
        '“…take now thy son, thine only son Isaac… and offer him there…”',
    },
  },
  {
    question: 'In Revelation, how many churches are addressed in the letters?',
    options: ['Four cities', 'Seven churches', 'Three kingdoms', 'Twelve tribes'],
    correctIndex: 1,
    category: 'Revelation',
    difficulty: 'hard',
    bible: {
      reference: 'Revelation 1:11',
      text: 'John is told to write to seven churches.',
      verseText:
        '“Saying, I am Alpha and Omega, the first and the last… What thou seest, write in a book, and send it unto the seven churches…”',
    },
  },
  {
    question: 'How many days did Jesus fast in the wilderness?',
    options: ['20', '30', '40', '50'],
    correctIndex: 2,
    category: 'Gospels',
    difficulty: 'hard',
    bible: {
      reference: 'Matthew 4:2',
      text: 'Jesus fasts forty days and forty nights.',
      verseText:
        '“And when he had fasted forty days and forty nights, he was afterward an hungred.”',
    },
  },
  {
    question: 'Who baptized Jesus?',
    options: ['John the Baptist', 'Peter', 'Paul', 'Silas'],
    correctIndex: 0,
    category: 'Gospels',
    difficulty: 'medium',
    bible: {
      reference: 'Matthew 3:13-17',
      text: 'John the Baptist baptizes Jesus.',
      verseText:
        '“…and was baptized of John in Jordan.”',
    },
  },
  {
    question: 'Who did Jacob wrestle with in Genesis?',
    options: ['An angel', 'Esau', 'Pharaoh', 'A lion'],
    correctIndex: 0,
    category: 'Old Testament',
    difficulty: 'medium',
    bible: {
      reference: 'Genesis 32:24-30',
      text: 'Jacob wrestles through the night and is blessed.',
      verseText:
        '“And Jacob was left alone; and there wrestled a man with him until the breaking of the day.”',
    },
  },
  {
    question: 'Which apostle wrote many of the New Testament letters?',
    options: ['Peter', 'Paul', 'James', 'Jude'],
    correctIndex: 1,
    category: 'Acts',
    difficulty: 'medium',
    bible: {
      reference: '2 Peter 3:15-16',
      text: 'Peter refers to Paul’s letters as part of the Scriptures.',
      verseText:
        '“…as also our beloved brother Paul… hath written unto you…”',
    },
  },
  {
    question: 'What did the high priest wear on his forehead?',
    options: ['A crown of gold', 'A holy plate', 'An iron helmet', 'A silver badge'],
    correctIndex: 1,
    category: 'Law',
    difficulty: 'hard',
    bible: {
      reference: 'Exodus 28:36-38',
      text: 'A holy plate is worn on the high priest’s forehead.',
      verseText:
        '“…and it shall be upon Aaron’s forehead…”',
    },
  },
  {
    question: 'Which book contains the vision of the valley of dry bones?',
    options: ['Isaiah', 'Jeremiah', 'Ezekiel', 'Daniel'],
    correctIndex: 2,
    category: 'Prophets',
    difficulty: 'hard',
    bible: {
      reference: 'Ezekiel 37:1-14',
      text: 'Ezekiel’s vision of the valley of dry bones.',
      verseText:
        '“…and, lo, they were very dry.”',
    },
  },
  {
    question: 'What miracle did Jesus perform for the man born blind?',
    options: ['Walk on water', 'Healed him and he could see', 'Fed the 5,000', 'Raised Lazarus'],
    correctIndex: 1,
    category: 'Gospels',
    difficulty: 'medium',
    bible: {
      reference: 'John 9:1-7',
      text: 'Jesus heals the man who was blind from birth.',
      verseText:
        '“…he went his way therefore, and washed, and came seeing.”',
    },
  },
  {
    question: 'How many plagues did God send on Egypt?',
    options: ['7', '8', '10', '12'],
    correctIndex: 2,
    category: 'Old Testament',
    difficulty: 'easy',
    bible: {
      reference: 'Exodus 7-12',
      text: 'The ten plagues on Egypt are recorded across these chapters.',
    },
  },
  {
    question: 'Who was the first king of Israel?',
    options: ['David', 'Saul', 'Solomon', 'Rehoboam'],
    correctIndex: 1,
    category: 'Old Testament',
    difficulty: 'easy',
    bible: {
      reference: '1 Samuel 10:1',
      text: 'Saul is anointed as leader/king over Israel.',
      verseText:
        '“…hath not the LORD anointed thee to be captain over his inheritance?”',
    },
  },
  {
    question: 'Who led Israel after Moses?',
    options: ['Joshua', 'Aaron', 'Caleb', 'Samuel'],
    correctIndex: 0,
    category: 'Torah',
    difficulty: 'easy',
    bible: {
      reference: 'Joshua 1:1-2',
      text: 'After Moses’ death, the LORD appoints Joshua to lead.',
      verseText:
        '“…Moses my servant is dead; now therefore arise, go over this Jordan…”',
    },
  },
  {
    question: 'Which apostle wrote most of the New Testament letters?',
    options: ['Peter', 'Paul', 'John', 'James'],
    correctIndex: 1,
    category: 'New Testament',
    difficulty: 'medium',
    bible: {
      reference: '2 Peter 3:15-16',
      text: 'Peter refers to Paul’s letters, which are many and widely read.',
    },
  },
  {
    question: 'What did Jesus offer the Samaritan woman?',
    options: ['Living water', 'Manna', 'Quail', 'Fire'],
    correctIndex: 0,
    category: 'Gospels',
    difficulty: 'easy',
    bible: {
      reference: 'John 4:10-14',
      text: 'Jesus speaks of “living water” to the Samaritan woman.',
      verseText:
        '“…he would have given thee living water.”',
    },
  },
  {
    question: 'Who was David\'s father?',
    options: ['Jesse', 'Joseph', 'Eli', 'Boaz'],
    correctIndex: 0,
    category: 'Old Testament',
    difficulty: 'easy',
    bible: {
      reference: '1 Samuel 16:1',
      text: 'The LORD sends Samuel to Jesse of Bethlehem.',
      verseText:
        '“…I have provided me a king among his sons.”',
    },
  },
  {
    question: 'Which disciple was a fisherman by trade?',
    options: ['Peter', 'Matthew', 'Thomas', 'Jude'],
    correctIndex: 0,
    category: 'New Testament',
    difficulty: 'medium',
    bible: {
      reference: 'Luke 5:1-11',
      text: 'Peter is a fisherman and leaves everything to follow Jesus.',
      verseText:
        '“…from henceforth thou shalt catch men.”',
    },
  },
  {
    question: 'How many disciples did Jesus choose?',
    options: ['7', '10', '12', '14'],
    correctIndex: 2,
    category: 'Gospels',
    difficulty: 'easy',
    bible: {
      reference: 'Luke 6:13',
      text: 'Jesus chooses twelve apostles.',
      verseText:
        '“And when it was day, he called unto him his disciples: and of them he chose twelve…”',
    },
  },
  {
    question: 'Who betrayed Jesus with a kiss?',
    options: ['Judas Iscariot', 'Peter', 'John', 'James'],
    correctIndex: 0,
    category: 'Gospels',
    difficulty: 'easy',
    bible: {
      reference: 'Mark 14:44-45',
      text: 'Judas identifies Jesus with a kiss.',
      verseText:
        '“…and kissed him.”',
    },
  },
  {
    question: 'What was Jesus\'s adoptive father\'s name?',
    options: ['Joseph', 'Zacharias', 'Nicodemus', 'Simon'],
    correctIndex: 0,
    category: 'Gospels',
    difficulty: 'medium',
    bible: {
      reference: 'Matthew 1:18-25',
      text: 'Joseph takes Mary as his wife and names the child Jesus.',
      verseText:
        '“…and thou shalt call his name JESUS…”',
    },
  },
  {
    question: 'In which city did Jesus often teach and do many miracles?',
    options: ['Jerusalem', 'Bethlehem', 'Nazareth', 'Capernaum'],
    correctIndex: 3,
    category: 'Gospels',
    difficulty: 'medium',
    bible: {
      reference: 'Mark 1:21-34',
      text: 'Jesus teaches and heals many in Capernaum.',
      verseText:
        '“…and he taught them.”',
    },
  },
  {
    question: 'Which prophet challenged King Ahab?',
    options: ['Elijah', 'Elisha', 'Isaiah', 'Jeremiah'],
    correctIndex: 0,
    category: 'Prophets',
    difficulty: 'hard',
    bible: {
      reference: '1 Kings 17:1',
      text: 'Elijah confronts Ahab and prophesies drought.',
      verseText:
        '“…there shall not be dew nor rain these years, but according to my word.”',
    },
  },
  {
    question: 'Who wrote the book of Revelation?',
    options: ['Peter', 'John', 'Paul', 'James'],
    correctIndex: 1,
    category: 'Revelation',
    difficulty: 'medium',
    bible: {
      reference: 'Revelation 1:1',
      text: 'Revelation is given to John to show what must soon take place.',
      verseText:
        '“The Revelation of Jesus Christ, which God gave unto him…”',
    },
  },
  {
    question: 'Where was Paul shipwrecked?',
    options: ['Crete', 'Malta', 'Sicily', 'Cyprus'],
    correctIndex: 1,
    category: 'Acts',
    difficulty: 'medium',
    bible: {
      reference: 'Acts 28:1',
      text: 'After the shipwreck, they learn the island is called Malta.',
      verseText:
        '“And when they were escaped, then they knew that the island was called Melita.”',
    },
  },
  {
    question: 'Which miracle involved feeding 5,000 people with loaves and fish?',
    options: ['Feeding 5,000', 'Walking on water', 'Calming the storm', 'Raising Lazarus'],
    correctIndex: 0,
    category: 'Gospels',
    difficulty: 'easy',
    bible: {
      reference: 'Matthew 14:13-21',
      text: 'Jesus feeds the crowd with five loaves and two fish.',
      verseText:
        '“…they did all eat, and were filled…”',
    },
  },
  {
    question: 'What mountain did Moses go to receive the Ten Commandments?',
    options: ['Horeb', 'Sinai', 'Carmel', 'Zion'],
    correctIndex: 1,
    category: 'Torah',
    difficulty: 'easy',
    bible: {
      reference: 'Exodus 19:20',
      text: 'The LORD descends on Mount Sinai; Moses goes up to meet Him.',
      verseText:
        '“And the LORD came down upon mount Sinai… and the LORD called Moses up…”',
    },
  },
  {
    question: 'After the flood, what bird did Noah send out to check the land?',
    options: ['Raven', 'Dove', 'Owl', 'Eagle'],
    correctIndex: 1,
    category: 'Old Testament',
    difficulty: 'medium',
    bible: {
      reference: 'Genesis 8:8-12',
      text: 'Noah sends out a dove to see if the waters have subsided.',
      verseText:
        '“…the dove came in to him in the evening; and, lo, in her mouth was an olive leaf…”',
    },
  },
  {
    question: 'Which angel appeared to Mary?',
    options: ['Gabriel', 'Michael', 'Raphael', 'Uriel'],
    correctIndex: 0,
    category: 'Gospels',
    difficulty: 'easy',
    bible: {
      reference: 'Luke 1:26-38',
      text: 'The angel Gabriel appears to Mary.',
    },
  },
  {
    question: 'Who was the first martyr of the church?',
    options: ['Stephen', 'James', 'Philip', 'Barnabas'],
    correctIndex: 0,
    category: 'Acts',
    difficulty: 'hard',
    bible: {
      reference: 'Acts 7:54-60',
      text: 'Stephen is stoned and becomes the first Christian martyr.',
      verseText:
        '“…Lord Jesus, receive my spirit.”',
    },
  },
];