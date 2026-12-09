// Wider-coverage text rules: device compromise, remote access, account takeover, money already lost,
// fake customer care, loan-app harassment, sextortion, investment doubling, lottery, delivery fee,
// Aadhaar/PAN update. Each rule is a plain keyword list (Latin entries cover English + Hinglish;
// "re:" prefix = raw regex) with en/hi/mr text. Rule-based only: no AI, no network.
//
// `type` = engine scam type (underscored) that the rule is evidence for (null = situation only).

export const EXTRA_RULES = [
  {
    id: 'device_compromise',
    weight: 35,
    type: 'device_security',
    keywords: [
      'trojan', 're:trojan\\s+horse', 'virus', 'malware', 'ransomware', 'spyware', 'keylogger', 'stalkerware', 'rootkit',
      're:(?:i\\s+(?:was|got|have\\s+been|am|think\\s+i\\s+(?:was|am|got)))\\s+hacked', 're:(?:phone|mobile|laptop|computer|pc|account|whatsapp|instagram|facebook|gmail|email)\\s+(?:is\\s+|was\\s+|got\\s+|has\\s+been\\s+)?hack(?:ed)?',
      're:hacked\\s+(?:my|our)', 'hack ho gaya', 'hack ho gya', 'hack hua', 'hack kar liya', 'phone hack', 'mobile hack', 're:hack\\s+ho\\s+gay[ai]',
      'files encrypted', 're:pay\\s+(?:the\\s+)?ransom',
      // hi
      'हैक हो गया', 'हैक हो गई', 'हैक', 'वायरस', 'मैलवेयर', 'ट्रोजन', 'रैनसमवेयर', 'स्पाइवेयर',
      // mr
      'हॅक झाला', 'हॅक झाले', 'हॅक', 'व्हायरस', 'मालवेअर',
    ],
    text: {
      en: { label: 'Device or account may be compromised', explanation: 'Mentions of hacking, viruses, trojans or ransomware mean someone may already control your device or account. Act on the device first, then on your money.' },
      hi: { label: 'डिवाइस या खाता हैक हो सकता है', explanation: 'हैकिंग, वायरस, ट्रोजन या रैनसमवेयर का ज़िक्र बताता है कि आपका डिवाइस या खाता किसी और के नियंत्रण में हो सकता है। पहले डिवाइस सुरक्षित करें, फिर पैसे।' },
      mr: { label: 'डिव्हाइस किंवा खाते हॅक झाले असू शकते', explanation: 'हॅकिंग, व्हायरस, ट्रोजन किंवा रॅन्समवेअरचा उल्लेख म्हणजे तुमचे डिव्हाइस किंवा खाते दुसऱ्याच्या ताब्यात असू शकते. आधी डिव्हाइस सुरक्षित करा, मग पैसे.' },
    },
  },
  {
    id: 'remote_access',
    weight: 35,
    type: 'device_security',
    keywords: [
      'anydesk', 'any desk', 'teamviewer', 'team viewer', 'quicksupport', 'quick support', 'rustdesk', 'airdroid', 'alpemix', 'ultraviewer',
      'remote access', 'remote control', 're:screen\\s*-?shar(?:e|ing)', 'share your screen', 'screen mirroring',
      're:install\\s+(?:this|the|an?|our)?\\s*(?:app|apk|application)\\b[^.!?\\n]{0,30}(?:support|help|fix|refund|kyc)', 're:\\.apk\\b',
      'app download karo', 'screen share karo',
      // hi
      'स्क्रीन शेयर', 'रिमोट एक्सेस', 'एनीडेस्क', 'ऐप इंस्टॉल करें',
      // mr
      'स्क्रीन शेअर', 'रिमोट ॲक्सेस', 'ॲप इन्स्टॉल करा',
    ],
    text: {
      en: { label: 'Remote-access or screen-sharing app', explanation: 'Apps like AnyDesk, TeamViewer or QuickSupport let a stranger see and control your phone, including OTPs and banking apps. Real banks and support teams never ask for this.' },
      hi: { label: 'रिमोट एक्सेस / स्क्रीन शेयर ऐप', explanation: 'AnyDesk, TeamViewer या QuickSupport जैसे ऐप से कोई अजनबी आपका फ़ोन देख और चला सकता है, OTP और बैंकिंग ऐप भी। असली बैंक या सपोर्ट टीम ऐसा कभी नहीं कहती।' },
      mr: { label: 'रिमोट ॲक्सेस / स्क्रीन शेअर ॲप', explanation: 'AnyDesk, TeamViewer किंवा QuickSupport सारख्या ॲपमुळे अनोळखी व्यक्ती तुमचा फोन पाहू आणि चालवू शकते, OTP आणि बँकिंग ॲपसुद्धा. खरी बँक किंवा सपोर्ट टीम असे कधीही सांगत नाही.' },
    },
  },
  {
    id: 'account_takeover',
    weight: 30,
    type: 'device_security',
    keywords: [
      'unknown login', 'unrecognised login', 'unrecognized login', 'new login', 'new device login', 'suspicious login', 'login alert',
      're:password\\s+(?:was\\s+|has\\s+been\\s+|got\\s+)?changed', 'password reset', 'sim swap', 'sim swapped', 're:sim\\s+(?:card\\s+)?(?:blocked|deactivated|stopped\\s+working|band)',
      're:otp\\s+(?:aaya|aa\\s+raha|aa\\s+rahe)\\s+bina\\s+maange', 'otp aaya bina maange', 'bina maange otp',
      're:otp\\s+(?:i|we)\\s+(?:did\\s+not|didn.t|never)\\s+request', 're:(?:did\\s+not|didn.t|never)\\s+request(?:ed)?\\s+(?:an?\\s+|the\\s+)?otp', 're:otps?\\s+(?:coming|arriving)\\s+without',
      // hi
      'अनजान लॉगिन', 'पासवर्ड बदल गया', 'पासवर्ड बदल दिया', 'सिम स्वैप', 'सिम बंद', 'बिना माँगे ओटीपी', 'बिना मांगे OTP',
      // mr
      'अनोळखी लॉगिन', 'पासवर्ड बदलला', 'सिम बंद झाले', 'न मागता OTP', 'न मागता ओटीपी',
    ],
    text: {
      en: { label: 'Signs of an account takeover', explanation: 'Logins you don’t recognise, a password you didn’t change, OTPs you didn’t ask for or a SIM that suddenly stops working mean someone is trying to get into your accounts.' },
      hi: { label: 'खाते पर कब्ज़े के संकेत', explanation: 'अनजान लॉगिन, आपके बिना बदला पासवर्ड, बिना माँगे OTP या अचानक बंद हुई SIM का मतलब है कि कोई आपके खातों में घुसने की कोशिश कर रहा है।' },
      mr: { label: 'खाते ताब्यात घेण्याची चिन्हे', explanation: 'अनोळखी लॉगिन, तुम्ही न बदललेला पासवर्ड, न मागता आलेले OTP किंवा अचानक बंद झालेले SIM म्हणजे कोणीतरी तुमच्या खात्यांमध्ये शिरण्याचा प्रयत्न करत आहे.' },
    },
  },
  {
    id: 'money_lost',
    weight: 35,
    type: null,
    keywords: [
      'money deducted', 're:(?:my\\s+)?money\\s+(?:got|was|has\\s+been)\\s+(?:deducted|debited|withdrawn|stolen|taken)', 're:\\bi\\s+(?:have\\s+|just\\s+|already\\s+)?(?:shared|gave|told|sent)\\s+(?:my\\s+|the\\s+)?(?:otp|upi\\s+pin|pin|cvv|password)', 'maine otp de diya', 'maine otp bata diya', 'मैंने ओटीपी दे दिया', 'मैंने ओटीपी बता दिया', 'मी OTP सांगितला', 're:(?:money|amount|rs\\.?|₹)\\s*[\\d,]*\\s*(?:was\\s+|got\\s+|has\\s+been\\s+)?(?:deducted|debited|withdrawn)\\s+(?:from\\s+my|without)',
      're:(?:i|we)\\s+(?:lost|have\\s+lost)\\s+(?:my\\s+)?(?:money|savings|rs|₹)', 'lost money', 're:(?:i|we)\\s+(?:got|have\\s+been|was|were)\\s+(?:scammed|cheated|defrauded)',
      "i've been scammed", 'i have been scammed', 're:account\\s+(?:is\\s+)?(?:empty|emptied|drained)', 'money gone', 'unauthorised transaction', 'unauthorized transaction',
      'paise kat gaye', 'paise kat gye', 'paise kaat liye', 'account se paise gaye', 'account se paise nikal gaye', 'account khali', 'fraud ho gaya', 'dhokha ho gaya', 'thagi ho gayi',
      // hi
      'पैसे कट गए', 'पैसे कट गये', 'खाते से पैसे गए', 'खाता खाली', 'धोखा हुआ', 'ठगी हुई', 'ठगी हो गई', 'फ्रॉड हो गया',
      // mr
      'पैसे कापले गेले', 'पैसे गेले', 'खात्यातून पैसे गेले', 'फसवणूक झाली', 'खाते रिकामे',
    ],
    text: {
      en: { label: 'Money may already be lost', explanation: 'This describes money already taken or a scam that already happened. Speed matters: call 1930 and your bank now, the first hour gives the best chance of freezing the money.' },
      hi: { label: 'पैसे जा चुके हो सकते हैं', explanation: 'यह बताता है कि पैसे जा चुके हैं या धोखा हो चुका है। जल्दी करें: अभी 1930 और अपने बैंक को कॉल करें, पहले घंटे में पैसे रुकवाने की सबसे ज़्यादा संभावना होती है।' },
      mr: { label: 'पैसे आधीच गेले असू शकतात', explanation: 'यात पैसे आधीच गेले किंवा फसवणूक झाली असे दिसते. लवकर करा: आत्ताच 1930 आणि तुमच्या बँकेला कॉल करा, पहिल्या तासात पैसे थांबवण्याची सर्वात जास्त शक्यता असते.' },
    },
  },
  {
    id: 'fake_customer_care',
    weight: 20,
    type: 'customer_care',
    keywords: [
      're:customer\\s*(?:care|support|service)\\s*(?:number|no\\.?|helpline)', 're:(?:call|contact|whatsapp)\\s+(?:our\\s+)?(?:customer\\s+care|helpline|support\\s+(?:team|desk))\\s+(?:at|on)',
      'toll free number', 're:helpline\\s+(?:number|no\\.?)\\s*[:\\-]?\\s*\\+?\\d', 'refund desk', 'complaint cell number',
      'customer care se baat', 'customer care ko call',
      // hi
      'कस्टमर केयर नंबर', 'ग्राहक सेवा नंबर', 'हेल्पलाइन नंबर',
      // mr
      'कस्टमर केअर नंबर', 'ग्राहक सेवा क्रमांक',
    ],
    text: {
      en: { label: 'Customer-care number from a message or search', explanation: 'Fake “customer care” numbers are posted in messages and search ads. Use only the number inside the official app, website or on your card.' },
      hi: { label: 'मैसेज या सर्च से मिला कस्टमर केयर नंबर', explanation: 'नकली “कस्टमर केयर” नंबर मैसेज और सर्च विज्ञापनों में डाले जाते हैं। केवल आधिकारिक ऐप, वेबसाइट या कार्ड पर लिखा नंबर ही इस्तेमाल करें।' },
      mr: { label: 'मेसेज किंवा सर्चमधील कस्टमर केअर नंबर', explanation: 'बनावट “कस्टमर केअर” नंबर मेसेज आणि सर्च जाहिरातींमध्ये टाकले जातात. फक्त अधिकृत ॲप, वेबसाइट किंवा कार्डवरील नंबर वापरा.' },
    },
  },
  {
    id: 'loan_harassment',
    weight: 30,
    type: 'loan_app',
    keywords: [
      'loan app', 'instant loan', 're:loan\\s+(?:approved|sanctioned)\\s+without', 're:(?:pay|repay)\\s+(?:the\\s+)?loan\\b[^.!?\\n]{0,40}(?:or|else|otherwise)',
      're:(?:send|share|forward)\\s+(?:your\\s+)?(?:photos?|pictures?)\\s+to\\s+(?:all\\s+)?(?:your\\s+)?contacts', 're:(?:all\\s+)?your\\s+contacts\\s+will\\s+(?:be\\s+informed|know|receive)',
      'morphed photo', 'morphed photos', 'recovery agent', 'loan recovery',
      'contacts ko bhej denge', 'loan nahi bhara', 'loan wapas karo',
      // hi
      'लोन ऐप', 'तुरंत लोन', 'कॉन्टैक्ट्स को भेज देंगे', 'रिकवरी एजेंट',
      // mr
      'लोन ॲप', 'कर्ज ॲप', 'संपर्कांना पाठवू',
    ],
    text: {
      en: { label: 'Loan-app harassment', explanation: 'Illegal loan apps copy your contacts and photos, then threaten to shame you to them. Do not pay more; save the messages and report to 1930 and cybercrime.gov.in.' },
      hi: { label: 'लोन ऐप से उत्पीड़न', explanation: 'अवैध लोन ऐप आपके कॉन्टैक्ट और फ़ोटो ले लेते हैं, फिर बदनाम करने की धमकी देते हैं। और पैसे न दें; मैसेज सेव करें और 1930 व cybercrime.gov.in पर रिपोर्ट करें।' },
      mr: { label: 'लोन ॲपकडून छळ', explanation: 'बेकायदेशीर लोन ॲप तुमचे संपर्क आणि फोटो घेतात, मग बदनामी करण्याची धमकी देतात. आणखी पैसे देऊ नका; मेसेज जतन करा आणि 1930 व cybercrime.gov.in वर तक्रार करा.' },
    },
  },
  {
    id: 'sextortion',
    weight: 40,
    type: 'sextortion',
    keywords: [
      'sextortion', 'blackmail', 're:(?:nude|naked|intimate|private|obscene)\\s+(?:video|photo|pic|picture|call)s?', 're:(?:leak|viral|upload|send|share)\\s+(?:your\\s+)?(?:video|photos?)\\s+(?:to|with|on)',
      're:(?:video|photos?)\\s+(?:will\\s+be\\s+)?(?:leaked|made\\s+viral|sent\\s+to\\s+your)', 'recorded your video call',
      're:(?:make|made)\\s+(?:your\\s+)?(?:video|photos?)\\s+viral', 're:send\\s+(?:it\\s+|them\\s+)?to\\s+your\\s+(?:family|contacts|friends|wife|husband|parents)\\b[^.!?\\n]{0,40}(?:pay|money|unless|or\\s+else)', 're:(?:pay|send)\\b[^.!?\\n]{0,30}(?:or|else|otherwise)\\s+(?:i|we)\\s+(?:will\\s+)?(?:send|share|leak|post)',
      'video viral kar denge', 'viral kar dunga', 'video leak', 'ghar walon ko bhej',
      // hi
      'अश्लील वीडियो', 'वीडियो वायरल', 'वायरल कर देंगे', 'ब्लैकमेल',
      // mr
      'अश्लील व्हिडिओ', 'व्हिडिओ व्हायरल', 'ब्लॅकमेल',
    ],
    text: {
      en: { label: 'Sextortion or blackmail', explanation: 'Threats to leak private videos or photos are extortion. Paying never stops it. Stop replying, do not pay, keep the evidence and report to 1930.' },
      hi: { label: 'सेक्सटॉर्शन या ब्लैकमेल', explanation: 'निजी वीडियो या फ़ोटो लीक करने की धमकी जबरन वसूली है। पैसे देने से यह रुकता नहीं। जवाब देना बंद करें, पैसे न दें, सबूत रखें और 1930 पर रिपोर्ट करें।' },
      mr: { label: 'सेक्सटॉर्शन किंवा ब्लॅकमेल', explanation: 'खाजगी व्हिडिओ किंवा फोटो लीक करण्याची धमकी म्हणजे खंडणी. पैसे दिल्याने ती थांबत नाही. उत्तर देणे थांबवा, पैसे देऊ नका, पुरावा ठेवा आणि 1930 वर तक्रार करा.' },
    },
  },
  {
    id: 'investment_doubling',
    weight: 30,
    type: 'investment',
    keywords: [
      'double your money', 're:money\\s+(?:will\\s+)?double', 'guaranteed returns', 'guaranteed return', 'guaranteed profit', 'risk free returns', 'risk-free returns',
      're:\\d+\\s*%\\s*(?:returns?|profit)\\s*(?:per|a|every)\\s*(?:day|week|month)', 're:(?:crypto|bitcoin|usdt|forex|trading)\\s+(?:investment|scheme|group|tips|signals)',
      'stock tips group', 'ipo allotment guaranteed',
      'paise double', 'paisa double', 'double karo', 'pakka profit',
      // hi
      'पैसा डबल', 'पैसे डबल', 'गारंटीड रिटर्न', 'निश्चित मुनाफा', 'क्रिप्टो निवेश',
      // mr
      'पैसे दुप्पट', 'हमखास परतावा', 'खात्रीशीर नफा',
    ],
    text: {
      en: { label: 'Guaranteed returns or money doubling', explanation: 'No honest investment guarantees returns or doubles money. Fake trading and crypto groups show fake profits, then block withdrawals. Check SEBI registration first.' },
      hi: { label: 'गारंटीड रिटर्न या पैसा डबल', explanation: 'कोई भी ईमानदार निवेश रिटर्न की गारंटी या पैसा डबल नहीं करता। नकली ट्रेडिंग और क्रिप्टो ग्रुप झूठा मुनाफ़ा दिखाकर निकासी रोक देते हैं। पहले SEBI पंजीकरण जाँचें।' },
      mr: { label: 'हमखास परतावा किंवा पैसे दुप्पट', explanation: 'कोणतीही प्रामाणिक गुंतवणूक परताव्याची हमी देत नाही किंवा पैसे दुप्पट करत नाही. बनावट ट्रेडिंग आणि क्रिप्टो ग्रुप खोटा नफा दाखवून पैसे काढणे थांबवतात. आधी SEBI नोंदणी तपासा.' },
    },
  },
  {
    id: 'lottery_prize',
    weight: 20,
    type: 'lottery',
    keywords: [
      'lottery', 'lucky draw', 'lucky winner', 'kbc', 'jackpot', 're:(?:you\\s+have|you\\s+ve|you.ve)\\s+won', 're:won\\s+(?:a|an|the)\\s+(?:prize|car|bike|iphone|lottery|lucky\\s+draw)',
      're:(?:processing|claim|tax|clearance)\\s+(?:fee|charges?)\\s+to\\s+(?:claim|receive|release)',
      'lottery lagi', 'inaam jeeta', 'aapne jeeta',
      // hi
      'लॉटरी', 'लकी ड्रॉ', 'इनाम जीता', 'आपने जीता', 'केबीसी',
      // mr
      'लॉटरी लागली', 'बक्षीस लागले', 'तुम्ही जिंकलात',
    ],
    text: {
      en: { label: 'Lottery or prize you never entered', explanation: 'If you didn’t enter a contest, you didn’t win. Prize scams always end with a “processing fee” or tax to release the prize.' },
      hi: { label: 'बिना भाग लिए लॉटरी या इनाम', explanation: 'अगर आपने किसी प्रतियोगिता में भाग नहीं लिया, तो आप जीते नहीं। इनाम स्कैम हमेशा इनाम छुड़ाने के लिए “प्रोसेसिंग फ़ीस” या टैक्स माँगते हैं।' },
      mr: { label: 'भाग न घेता लॉटरी किंवा बक्षीस', explanation: 'तुम्ही स्पर्धेत भाग घेतला नसेल तर तुम्ही जिंकलेले नाही. बक्षीस फसवणूक नेहमी बक्षीस सोडवण्यासाठी “प्रोसेसिंग फी” किंवा कर मागते.' },
    },
  },
  {
    id: 'delivery_fee',
    weight: 25,
    type: 'delivery',
    keywords: [
      'delivery failed', 'delivery attempt failed', 'parcel on hold', 'package on hold', 'shipment on hold', 're:(?:re-?delivery|redelivery|reschedul\\w+)\\s+(?:fee|charges?)',
      're:(?:incomplete|wrong|invalid)\\s+address\\b[^.!?\\n]{0,40}(?:pay|update|click|link)', 're:(?:pay|paying)\\s+(?:rs\\.?|₹|inr)?\\s*\\d+\\s*(?:to\\s+)?(?:release|reschedule|redeliver|deliver)',
      'customs fee', 're:customs\\s+duty\\b[^.!?\\n]{0,30}(?:pay|link|parcel)',
      'parcel ruka', 'delivery charge bharo',
      // hi
      'पार्सल रुका', 'डिलीवरी फेल', 'डिलीवरी शुल्क', 'कस्टम शुल्क',
      // mr
      'पार्सल अडकले', 'डिलिव्हरी अयशस्वी', 'डिलिव्हरी शुल्क',
    ],
    text: {
      en: { label: 'Fake delivery or customs fee', explanation: 'Fake courier messages ask for a small fee or address update through a link. The page steals card or UPI details. Check in the courier’s own app instead.' },
      hi: { label: 'नकली डिलीवरी या कस्टम शुल्क', explanation: 'नकली कूरियर मैसेज लिंक से छोटी फ़ीस या पता अपडेट माँगते हैं। वह पेज कार्ड या UPI जानकारी चुराता है। इसके बजाय कूरियर के अपने ऐप में देखें।' },
      mr: { label: 'बनावट डिलिव्हरी किंवा कस्टम शुल्क', explanation: 'बनावट कुरिअर मेसेज लिंकद्वारे लहान फी किंवा पत्ता अपडेट मागतात. ते पेज कार्ड किंवा UPI माहिती चोरते. त्याऐवजी कुरिअरच्या स्वतःच्या ॲपमध्ये पहा.' },
    },
  },
  {
    id: 'id_update',
    weight: 25,
    type: 'kyc',
    keywords: [
      're:(?:aadhaa?r|pan)(?:\\s+card)?\\s+(?:update|link(?:ing)?|verification|verify|expired?|suspended|blocked|deactivated|inactive)',
      're:(?:update|link|verify)\\s+(?:your\\s+)?(?:aadhaa?r|pan)', 're:pan\\s+(?:not\\s+)?linked', 'aadhaar suspended', 'pan blocked',
      'aadhaar update karo', 'pan link karo',
      // hi
      'आधार अपडेट', 'पैन अपडेट', 'पैन लिंक', 'आधार लिंक', 'पैन कार्ड बंद',
      // mr
      'आधार अपडेट करा', 'पॅन अपडेट', 'पॅन लिंक', 'पॅन कार्ड बंद',
    ],
    text: {
      en: { label: 'Aadhaar / PAN update request', explanation: 'Aadhaar and PAN are updated only on uidai.gov.in, incometax.gov.in or at official centres. Messages with links to “update” them are phishing.' },
      hi: { label: 'आधार / पैन अपडेट की माँग', explanation: 'आधार और पैन केवल uidai.gov.in, incometax.gov.in या आधिकारिक केंद्रों पर अपडेट होते हैं। “अपडेट” के लिंक वाले मैसेज फ़िशिंग हैं।' },
      mr: { label: 'आधार / पॅन अपडेटची मागणी', explanation: 'आधार आणि पॅन फक्त uidai.gov.in, incometax.gov.in किंवा अधिकृत केंद्रांवर अपडेट होतात. “अपडेट” लिंक असलेले मेसेज फिशिंग आहेत.' },
    },
  },
]

/** Extra type-scoring keywords for the new scam types (weak hints, used alongside the rules above). */
export const EXTRA_TYPE_KEYWORDS = {
  device_security: ['money deducted', 'paise kat gaye', 'account se paise gaye', 'otp aaya bina maange', 'hacker', 'antivirus', 'हैकर', 'पैसे कट गए'],
  customer_care: ['customer care', 'helpline', 'toll free', 'कस्टमर केयर'],
  loan_app: ['loan', 'emi', 'recovery', 'लोन', 'कर्ज'],
  sextortion: ['video call', 'leak', 'viral', 'वायरल', 'व्हायरल'],
  investment: ['invest', 'investment', 'returns', 'crypto', 'bitcoin', 'trading', 'profit', 'निवेश', 'गुंतवणूक'],
  lottery: ['prize', 'winner', 'won', 'इनाम', 'बक्षीस'],
  delivery: ['parcel', 'courier', 'delivery', 'shipment', 'पार्सल', 'कुरिअर'],
}

/** Text lookup for flags.js. */
export const EXTRA_RULE_TEXT = Object.fromEntries(EXTRA_RULES.map((r) => [r.id, r.text]))
export const EXTRA_RULE_WEIGHTS = Object.fromEntries(EXTRA_RULES.map((r) => [r.id, r.weight]))
