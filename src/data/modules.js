/* Six awareness lessons with quiz content. All sample messages are fictional. */
export const modules = [
  {
    "id": "kyc",
    "title": "KYC Update Scams",
    "titleHi": "KYC अपडेट धोखाधड़ी",
    "howItWorks": "A scammer impersonates a bank, wallet, or payment service and claims that KYC is incomplete. The message creates urgency and sends a link or asks for an OTP, password, card details, or remote access. The aim is to take over an account or collect sensitive information.",
    "exampleMessage": "DEMO: Your KYC will be suspended today. Verify immediately at https://bank-kyc.example.invalid. Share the OTP with our agent to avoid account closure.",
    "redFlags": [
      "A sudden deadline or threat that your account will be blocked.",
      "A link sent in an unexpected SMS, chat, or email.",
      "A request for an OTP, password, card PIN, or screen-sharing access.",
      "A domain that imitates a bank or wallet but is not its official domain."
    ],
    "whatToDo": [
      "Do not click the message link or share any OTP, PIN, or password.",
      "Open the bank's official app or type its known website address yourself.",
      "Contact the bank using the number printed on your card or official website.",
      "If you shared credentials, contact the bank immediately and secure the account."
    ],
    "questions": [
      {
        "question": "You receive a message saying your KYC expires in 20 minutes. What is the safest first step?",
        "options": [
          "Click the link in the message",
          "Open the official bank app independently",
          "Reply with your account number",
          "Call the number in the message"
        ],
        "answerIndex": 1,
        "explanation": "Use the official app or website that you open yourself. Do not rely on links or phone numbers in an unexpected message."
      },
      {
        "question": "A caller asks you to read out an OTP to complete KYC. What should you do?",
        "options": [
          "Share it if they know your name",
          "Share only the first half",
          "Do not share it; end the call and verify independently",
          "Send it by text instead"
        ],
        "answerIndex": 2,
        "explanation": "An OTP is meant for you. A genuine support agent should not ask you to disclose it."
      },
      {
        "question": "Which URL is the strongest warning sign?",
        "options": [
          "The domain listed in the bank's official app",
          "A misspelled brand-like domain",
          "A bookmarked official bank page",
          "A link you typed from a trusted source"
        ],
        "answerIndex": 1,
        "explanation": "Lookalike spellings are commonly used to imitate trusted brands. Check the exact registered domain."
      },
      {
        "question": "You already entered your password on a suspicious page. What should you do?",
        "options": [
          "Ignore it",
          "Change the password through the official site and contact the bank",
          "Forward the link to friends",
          "Wait for another message"
        ],
        "answerIndex": 1,
        "explanation": "Act quickly using a trusted device and official channels. Change reused passwords and ask the bank to secure the account."
      }
    ]
  },
  {
    "id": "electricity",
    "title": "Electricity Disconnection Scams",
    "titleHi": "बिजली कनेक्शन काटने की धोखाधड़ी",
    "howItWorks": "A message or caller pretends to be from an electricity provider and claims that a bill is overdue. It threatens disconnection at a specific time and may direct the customer to a fake payment page, QR code, or phone number.",
    "exampleMessage": "DEMO: Your electricity will be disconnected at 9 PM due to an unpaid bill. Call 00000-10001 or pay at https://maha-bill.example.invalid immediately.",
    "redFlags": [
      "A sudden disconnection deadline or threatening language.",
      "A payment link or QR code sent by an unknown number.",
      "A request to install an app or share an OTP to stop disconnection.",
      "A payee name or website that does not match the official electricity provider."
    ],
    "whatToDo": [
      "Check the bill status in the provider's official app or website.",
      "Use the customer-care contact printed on a previous genuine bill.",
      "Do not install remote-access apps or share OTPs or UPI PINs.",
      "If money was transferred, contact your bank/payment provider promptly."
    ],
    "questions": [
      {
        "question": "A text says your power will be cut off in 30 minutes and includes a payment link. What should you do?",
        "options": [
          "Pay through the link immediately",
          "Check the bill in the official provider app",
          "Call the sender back",
          "Share an OTP to pause disconnection"
        ],
        "answerIndex": 1,
        "explanation": "Verify the bill through the official provider channel you open independently."
      },
      {
        "question": "A caller says they need your UPI PIN to stop disconnection. Is this normal?",
        "options": [
          "Yes, for verification",
          "Only for large bills",
          "No; never share your UPI PIN",
          "Yes, if they know your meter number"
        ],
        "answerIndex": 2,
        "explanation": "A UPI PIN authorises a payment from your account. It is not needed to receive a bill credit or verify a meter."
      },
      {
        "question": "Which detail should you verify before paying a QR code?",
        "options": [
          "Only the QR design",
          "The payee name and amount shown in your payment app",
          "The sender's profile photo",
          "How quickly the message arrived"
        ],
        "answerIndex": 1,
        "explanation": "Always verify the payee and amount in your payment app before authorising anything."
      },
      {
        "question": "Where is the safest place to find the electricity provider's support number?",
        "options": [
          "The suspicious SMS",
          "A random search advertisement",
          "An old genuine bill or official provider website",
          "A caller's WhatsApp status"
        ],
        "answerIndex": 2,
        "explanation": "Use a contact source you already trust, such as a genuine bill or official provider website."
      }
    ]
  },
  {
    "id": "digital-arrest",
    "title": "Digital Arrest & Impersonation Scams",
    "titleHi": "डिजिटल अरेस्ट और पहचान की धोखाधड़ी",
    "howItWorks": "A fraudster impersonates police, a court, customs, or another authority. They may claim that a parcel, identity document, or bank account is linked to a case. They use fear and secrecy to keep the target on a call or video call and demand money or personal information.",
    "exampleMessage": "DEMO: This is an urgent verification call. A case is linked to your identity. Stay on video call, do not tell anyone, and transfer a refundable verification amount.",
    "redFlags": [
      "A caller claims you are under investigation and must act immediately.",
      "They demand secrecy or tell you not to contact family, a lawyer, or local authorities.",
      "They ask for money, gift cards, UPI transfers, or sensitive banking information.",
      "They use video calls, fake documents, or intimidating language to appear official."
    ],
    "whatToDo": [
      "Stay calm and end the call; do not transfer money or share credentials.",
      "Contact the relevant agency using a publicly listed official contact, not the caller's number.",
      "Tell a trusted person what happened and preserve messages and call details.",
      "If money was transferred in India, contact your bank immediately and report financial cyber fraud at 1930 or cybercrime.gov.in."
    ],
    "questions": [
      {
        "question": "A caller says you are digitally under arrest and must stay on video call. What is the safest response?",
        "options": [
          "Stay on the call and follow instructions",
          "Transfer a refundable deposit",
          "End the call and verify through official channels",
          "Keep the matter secret"
        ],
        "answerIndex": 2,
        "explanation": "There is no legitimate process of being placed under 'digital arrest' over a video call. Verify claims independently and seek trusted help."
      },
      {
        "question": "The caller tells you not to inform your family. What does this suggest?",
        "options": [
          "Normal legal procedure",
          "A pressure and isolation tactic",
          "Proof that the caller is genuine",
          "A required privacy rule"
        ],
        "answerIndex": 1,
        "explanation": "Scammers isolate people to prevent them from checking the story with someone they trust."
      },
      {
        "question": "Which information should you never provide to an unverified caller?",
        "options": [
          "A public agency website address",
          "Your OTP, banking PIN, or password",
          "A general question about the claim",
          "The agency's publicly listed phone number"
        ],
        "answerIndex": 1,
        "explanation": "Never disclose OTPs, PINs, passwords, or remote access to an unverified caller."
      },
      {
        "question": "You transferred money after an impersonation call. What should you do first?",
        "options": [
          "Delete the chat",
          "Wait a week",
          "Contact your bank/payment provider immediately and report it",
          "Send more money to reverse it"
        ],
        "answerIndex": 2,
        "explanation": "Contact your bank or payment provider immediately. In India, call 1930 promptly and file a report at the official cybercrime portal."
      }
    ]
  },
  {
    "id": "job-task",
    "title": "Fake Job & Task Scams",
    "titleHi": "नौकरी और टास्क के नाम पर धोखाधड़ी",
    "howItWorks": "A scammer offers easy work and unusually high earnings for liking posts, rating products, or completing simple online tasks. Early small rewards may build trust. Later, the person is asked to deposit money, pay an activation fee, or add funds to unlock earnings.",
    "exampleMessage": "DEMO: Earn ₹4,000 every day by liking products. Complete three free tasks, then deposit ₹299 to unlock premium tasks and withdraw your guaranteed income.",
    "redFlags": [
      "Guaranteed high income for very little work.",
      "A requirement to pay a registration, activation, or withdrawal fee.",
      "Pressure to move the conversation to an unofficial messaging group.",
      "A request for OTPs, banking credentials, or deposits to release earnings."
    ],
    "whatToDo": [
      "Do not pay to unlock a job or withdraw supposed earnings.",
      "Research the company independently and check its official careers page.",
      "Do not share identity or banking documents until the employer is verified and the purpose is clear.",
      "Save chats and payment details; contact your bank if you sent money."
    ],
    "questions": [
      {
        "question": "A recruiter promises high daily income but asks for an activation deposit. What is the safest choice?",
        "options": [
          "Pay a small amount first",
          "Refuse to pay and verify the employer independently",
          "Borrow money to unlock the job",
          "Share an OTP instead"
        ],
        "answerIndex": 1,
        "explanation": "Legitimate employment should not require you to pay a stranger to unlock wages or tasks."
      },
      {
        "question": "Why might scammers pay a small amount for the first task?",
        "options": [
          "To build trust before asking for larger deposits",
          "To prove every later task is safe",
          "Because all online jobs work this way",
          "To verify your bank password"
        ],
        "answerIndex": 0,
        "explanation": "A small early payout can be used to build confidence before the scammer requests a larger payment."
      },
      {
        "question": "Where should you verify a job opening?",
        "options": [
          "Only in a forwarded messaging group",
          "On the company's independently located official careers page",
          "Through a payment QR code",
          "By sharing your OTP with the recruiter"
        ],
        "answerIndex": 1,
        "explanation": "Find the employer's official website independently and check whether the role is listed there."
      },
      {
        "question": "The recruiter says you must pay a fee to withdraw your earned balance. What should you do?",
        "options": [
          "Pay immediately",
          "Ask a friend to pay",
          "Stop, preserve evidence, and do not send more money",
          "Share your UPI PIN"
        ],
        "answerIndex": 2,
        "explanation": "A fee demanded to release supposed earnings is a major warning sign. Do not send more money."
      }
    ]
  },
  {
    "id": "upi-refund",
    "title": "UPI Refund & QR Code Scams",
    "titleHi": "UPI रिफंड और QR कोड धोखाधड़ी",
    "howItWorks": "A scammer pretends to issue a refund, cashback, or prize. They may send a collect request, a QR code, or instructions to enter a UPI PIN. They may also display a misleading payee name or pre-filled amount. Approving a collect request or entering a PIN can send money out of your account.",
    "exampleMessage": "DEMO: Your ₹499 refund is ready. Scan this QR code, approve the request, and enter your UPI PIN to receive the money.",
    "redFlags": [
      "Someone says you must enter a UPI PIN to receive money.",
      "The payment app shows an unfamiliar payee or unexpected amount.",
      "A QR code arrives unexpectedly with a refund or prize claim.",
      "The sender asks you to approve a collect request or share an OTP."
    ],
    "whatToDo": [
      "Remember: a UPI PIN authorises money to be sent; it is not needed to receive money.",
      "Check the payee name, amount, and transaction type before approving anything.",
      "Decline unexpected collect requests and verify refunds in the official app or merchant account.",
      "If you authorised an unintended payment, contact your bank/payment app immediately and report it at 1930 in India."
    ],
    "questions": [
      {
        "question": "A person says you must enter your UPI PIN to receive a refund. What is correct?",
        "options": [
          "Enter it to receive the refund",
          "Share it with the caller",
          "Do not enter it; a PIN authorises a payment from your account",
          "Send the PIN by message"
        ],
        "answerIndex": 2,
        "explanation": "A UPI PIN authorises a debit/payment. You do not need it to receive money."
      },
      {
        "question": "You scan a QR code and your app shows an unfamiliar payee and ₹999. What should you do?",
        "options": [
          "Approve quickly",
          "Check the payee and amount; cancel if unexpected",
          "Assume the QR code is official",
          "Ask the sender for an OTP"
        ],
        "answerIndex": 1,
        "explanation": "A QR code can encode a payment request. Verify the payee and amount in your own app before approving."
      },
      {
        "question": "What does approving a UPI collect request do?",
        "options": [
          "Always credits money to you",
          "May authorise a payment from you to the requester",
          "Verifies your phone number only",
          "Cancels a previous payment"
        ],
        "answerIndex": 1,
        "explanation": "A collect request asks you to pay the requester if you approve it and authenticate as required."
      },
      {
        "question": "You accidentally approved a suspicious payment. What should you do?",
        "options": [
          "Wait for an automatic refund",
          "Contact your bank/payment provider immediately and report the incident",
          "Share another OTP to reverse it",
          "Delete the payment notification"
        ],
        "answerIndex": 1,
        "explanation": "Report the transaction immediately to your bank/payment provider. In India, call 1930 promptly and use cybercrime.gov.in."
      }
    ]
  },
  {
    "id": "device-security",
    "title": "Hacked Phones & Remote-Access Scams",
    "titleHi": "हैक हुआ फ़ोन और रिमोट एक्सेस धोखाधड़ी",
    "titleMr": "हॅक झालेला फोन आणि रिमोट ॲक्सेस फसवणूक",
    "howItWorks": "A caller posing as bank, telecom or tech support asks you to install a screen-sharing app such as AnyDesk, TeamViewer or QuickSupport, or a malicious APK. Once installed, they can see your OTPs and control banking apps. Other signs of compromise are logins you don't recognise, passwords changing on their own, OTPs you never asked for, or a SIM that suddenly stops working.",
    "exampleMessage": "DEMO: Sir, your account shows a suspicious transaction. Please install AnyDesk from the Play Store and tell me the 9-digit code so our technician can secure your phone.",
    "redFlags": [
      "Anyone asking you to install AnyDesk, TeamViewer, QuickSupport or an APK file.",
      "OTPs arriving that you did not request.",
      "Unknown logins, or passwords changed without you.",
      "Money deducted without you making a payment, or your SIM suddenly losing network."
    ],
    "whatToDo": [
      "Disconnect from the internet (Wi-Fi and mobile data off).",
      "Uninstall any remote-access app and run a trusted antivirus.",
      "Change passwords and your UPI PIN from a different, safe device.",
      "Call your bank to block cards / UPI, and call 1930 if money was lost."
    ],
    "questions": [
      {
        "question": "A \"bank technician\" asks you to install AnyDesk to fix your account. What should you do?",
        "options": [
          "Install it and share the code",
          "Install it but don't open banking apps",
          "Refuse and hang up; call the bank on the number on your card",
          "Ask them to email the steps"
        ],
        "answerIndex": 2,
        "explanation": "Remote-access apps let a stranger see and control your phone, including OTPs. Banks never ask you to install them."
      },
      {
        "question": "You get several OTPs you never asked for. What does it most likely mean?",
        "options": [
          "The bank is testing your phone",
          "Someone is trying to log in or pay using your details",
          "Nothing, OTPs expire anyway",
          "You won a reward"
        ],
        "answerIndex": 1,
        "explanation": "Unrequested OTPs mean someone is attempting a login or payment. Don't share them, and change your passwords."
      },
      {
        "question": "You think your phone is hacked and money was deducted. What is the right first step?",
        "options": [
          "Wait a day to see if it is refunded",
          "Reply to the scammer",
          "Disconnect the phone, call your bank and call 1930",
          "Post about it on social media"
        ],
        "answerIndex": 2,
        "explanation": "Speed matters. Cut the attacker off, freeze cards / UPI through the bank, and report to 1930 within the first hour if possible."
      },
      {
        "question": "Where should you change your passwords and UPI PIN after a suspected hack?",
        "options": [
          "On the same hacked phone, right away",
          "From a different, safe device",
          "Through a link the caller sends",
          "There's no need to change them"
        ],
        "answerIndex": 1,
        "explanation": "A compromised device may still be watched. Use a clean device, then clean or reset the affected one."
      }
    ]
  }
];

export default modules;
