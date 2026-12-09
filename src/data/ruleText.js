/* Localised rule explanations. These are clues, not definitive fraud verdicts. */
export const ruleText = {
  "urgency": {
    "en": {
      "label": "Urgent deadline",
      "explanation": "The message pressures you to act immediately or claims a deadline is about to expire."
    },
    "hi": {
      "label": "तत्काल कार्रवाई का दबाव",
      "explanation": "संदेश तुरंत कार्रवाई करने का दबाव डालता है या समय सीमा समाप्त होने का दावा करता है।"
    },
    "mr": {
      "label": "तातडीने कृती करण्याचा दबाव",
      "explanation": "हा संदेश लगेच कृती करण्यासाठी दबाव टाकतो किंवा मुदत संपत असल्याचे सांगतो."
    }
  },
  "threat": {
    "en": {
      "label": "Threat or consequence",
      "explanation": "The message threatens account closure, legal action, disconnection, or another serious consequence."
    },
    "hi": {
      "label": "धमकी या परिणाम",
      "explanation": "संदेश खाता बंद करने, कानूनी कार्रवाई या सेवा काटने जैसी धमकी देता है।"
    },
    "mr": {
      "label": "धमकी किंवा परिणाम",
      "explanation": "हा संदेश खाते बंद करणे, कायदेशीर कारवाई किंवा सेवा खंडित करण्याची धमकी देतो."
    }
  },
  "otp_request": {
    "en": {
      "label": "OTP request",
      "explanation": "A request to share an OTP is a major warning sign; never tell a caller or message sender your OTP."
    },
    "hi": {
      "label": "OTP माँगना",
      "explanation": "OTP साझा करने की मांग बड़ा खतरे का संकेत है; OTP किसी को न बताएं।"
    },
    "mr": {
      "label": "OTP मागणी",
      "explanation": "OTP शेअर करण्याची मागणी हा मोठा धोक्याचा संकेत आहे; OTP कोणालाही सांगू नका."
    }
  },
  "reward": {
    "en": {
      "label": "Unexpected reward",
      "explanation": "Unexpected prizes, cashback, or rewards may be used to lure you into sharing information or paying money."
    },
    "hi": {
      "label": "अनपेक्षित इनाम",
      "explanation": "अचानक मिलने वाले इनाम या कैशबैक के बहाने जानकारी या पैसे मांगे जा सकते हैं।"
    },
    "mr": {
      "label": "अनपेक्षित बक्षीस",
      "explanation": "अनपेक्षित बक्षीस किंवा कॅशबॅकच्या आमिषाने माहिती किंवा पैसे मागितले जाऊ शकतात."
    }
  },
  "pin_to_receive": {
    "en": {
      "label": "PIN requested to receive money",
      "explanation": "You do not need to enter a UPI PIN to receive money; a PIN authorises a payment from your account."
    },
    "hi": {
      "label": "पैसे पाने के लिए PIN माँगा गया",
      "explanation": "पैसे प्राप्त करने के लिए UPI PIN डालने की जरूरत नहीं होती; PIN से आपके खाते से भुगतान अधिकृत होता है।"
    },
    "mr": {
      "label": "पैसे मिळवण्यासाठी PIN मागितला",
      "explanation": "पैसे मिळवण्यासाठी UPI PIN टाकण्याची गरज नसते; PIN तुमच्या खात्यातून पैसे पाठवण्यास मान्यता देतो."
    }
  },
  "link_in_message": {
    "en": {
      "label": "Link in message",
      "explanation": "Unexpected links in messages can lead to fake sign-in pages or unsafe downloads; verify through the official app or site."
    },
    "hi": {
      "label": "संदेश में लिंक",
      "explanation": "अनजान संदेशों के लिंक नकली लॉगिन पेज या असुरक्षित डाउनलोड तक ले जा सकते हैं।"
    },
    "mr": {
      "label": "संदेशातील लिंक",
      "explanation": "अनपेक्षित संदेशांमधील लिंक बनावट लॉगिन पेज किंवा असुरक्षित डाउनलोडकडे नेऊ शकतात."
    }
  },
  "http_link": {
    "en": {
      "label": "Unencrypted HTTP link",
      "explanation": "This link uses HTTP rather than HTTPS; that alone does not prove fraud, but you should avoid entering sensitive information."
    },
    "hi": {
      "label": "HTTP लिंक",
      "explanation": "यह लिंक HTTPS के बजाय HTTP का उपयोग करता है; इससे धोखाधड़ी साबित नहीं होती, लेकिन संवेदनशील जानकारी न भरें।"
    },
    "mr": {
      "label": "HTTP लिंक",
      "explanation": "ही लिंक HTTPS ऐवजी HTTP वापरते; यावरून फसवणूक सिद्ध होत नाही, पण संवेदनशील माहिती भरू नका."
    }
  },
  "ip_link": {
    "en": {
      "label": "IP-address link",
      "explanation": "The link uses a raw IP address instead of a recognisable domain, which deserves extra caution."
    },
    "hi": {
      "label": "IP पते वाला लिंक",
      "explanation": "लिंक पहचानने योग्य डोमेन के बजाय सीधे IP पते का उपयोग करता है, इसलिए सावधानी रखें।"
    },
    "mr": {
      "label": "IP पत्त्याची लिंक",
      "explanation": "लिंक ओळखीच्या डोमेनऐवजी थेट IP पत्ता वापरते, त्यामुळे अधिक काळजी घ्या."
    }
  },
  "lookalike_domain": {
    "en": {
      "label": "Lookalike domain",
      "explanation": "The domain appears designed to resemble a known brand; check the exact spelling and official domain."
    },
    "hi": {
      "label": "मिलते-जुलते नाम वाला डोमेन",
      "explanation": "डोमेन किसी प्रसिद्ध ब्रांड जैसा दिखता है; सही वर्तनी और आधिकारिक डोमेन जांचें।"
    },
    "mr": {
      "label": "सारखे दिसणारे डोमेन",
      "explanation": "डोमेन प्रसिद्ध ब्रँडसारखा दिसतो; अचूक स्पेलिंग आणि अधिकृत डोमेन तपासा."
    }
  },
  "suspicious_tld": {
    "en": {
      "label": "Unusual domain ending",
      "explanation": "The domain ending is uncommon for the claimed organisation; treat it as a clue, not proof of fraud."
    },
    "hi": {
      "label": "असामान्य डोमेन अंत",
      "explanation": "डोमेन का अंत बताई गई संस्था के लिए असामान्य है; इसे संकेत मानें, धोखाधड़ी का प्रमाण नहीं।"
    },
    "mr": {
      "label": "अनोळखी डोमेन शेवट",
      "explanation": "संस्थेच्या नावाशी डोमेनचा शेवट असामान्य वाटतो; हा संकेत आहे, फसवणुकीचा पुरावा नाही."
    }
  },
  "shortener": {
    "en": {
      "label": "Shortened link",
      "explanation": "A shortened URL hides the destination; verify it independently before opening."
    },
    "hi": {
      "label": "छोटा किया गया लिंक",
      "explanation": "शॉर्ट लिंक असली वेबसाइट का पता छिपाता है; खोलने से पहले अलग से जांचें।"
    },
    "mr": {
      "label": "लहान केलेली लिंक",
      "explanation": "शॉर्ट लिंक मूळ वेबसाइटचा पत्ता लपवते; उघडण्यापूर्वी स्वतंत्रपणे तपासा."
    }
  },
  "upi_name_mismatch": {
    "en": {
      "label": "UPI name mismatch",
      "explanation": "The displayed payee name does not match the organisation or person you expected; stop and verify."
    },
    "hi": {
      "label": "UPI नाम मेल नहीं खाता",
      "explanation": "दिखाया गया प्राप्तकर्ता नाम अपेक्षित संस्था या व्यक्ति से मेल नहीं खाता; भुगतान रोककर जांचें।"
    },
    "mr": {
      "label": "UPI नाव जुळत नाही",
      "explanation": "दिसणारे प्राप्तकर्त्याचे नाव अपेक्षित संस्था किंवा व्यक्तीशी जुळत नाही; पेमेंट थांबवून तपासा."
    }
  },
  "upi_reported": {
    "en": {
      "label": "UPI ID reported",
      "explanation": "This UPI ID appears in your local demo report dataset; treat the match as an unverified warning, not a confirmed accusation."
    },
    "hi": {
      "label": "रिपोर्ट में UPI ID",
      "explanation": "यह UPI ID डेमो रिपोर्ट डेटा में है; इसे अपुष्ट चेतावनी मानें, पक्के आरोप के रूप में नहीं।"
    },
    "mr": {
      "label": "अहवालात UPI ID",
      "explanation": "हा UPI ID डेमो अहवाल डेटामध्ये आहे; याला अपुष्ट सूचना माना, सिद्ध आरोप नाही."
    }
  },
  "upi_random_vpa": {
    "en": {
      "label": "Personal-looking UPI ID",
      "explanation": "The VPA looks personal rather than like an official merchant account; verify the payee independently."
    },
    "hi": {
      "label": "व्यक्तिगत जैसा UPI ID",
      "explanation": "UPI ID आधिकारिक व्यापारी खाते के बजाय व्यक्तिगत जैसा दिखता है; प्राप्तकर्ता की अलग से पुष्टि करें।"
    },
    "mr": {
      "label": "वैयक्तिक वाटणारा UPI ID",
      "explanation": "हा VPA अधिकृत व्यापारी खात्याऐवजी वैयक्तिक वाटतो; प्राप्तकर्त्याची स्वतंत्रपणे खात्री करा."
    }
  },
  "upi_prefilled_amount": {
    "en": {
      "label": "Pre-filled payment amount",
      "explanation": "A QR code or payment link has an amount already filled in; check the amount and payee before approving."
    },
    "hi": {
      "label": "पहले से भरी भुगतान राशि",
      "explanation": "QR कोड या भुगतान लिंक में राशि पहले से भरी है; मंजूरी से पहले राशि और प्राप्तकर्ता जांचें।"
    },
    "mr": {
      "label": "आधीच भरलेली पेमेंट रक्कम",
      "explanation": "QR कोड किंवा पेमेंट लिंकवर रक्कम आधीच भरलेली आहे; मंजुरीपूर्वी रक्कम आणि प्राप्तकर्ता तपासा."
    }
  },
  "phone_reported": {
    "en": {
      "label": "Phone number in demo reports",
      "explanation": "This number appears in the synthetic demo reports; this is not a real-world verification or accusation."
    },
    "hi": {
      "label": "डेमो रिपोर्ट में फोन नंबर",
      "explanation": "यह नंबर काल्पनिक डेमो रिपोर्ट में है; यह वास्तविक पुष्टि या आरोप नहीं है।"
    },
    "mr": {
      "label": "डेमो अहवालातील फोन नंबर",
      "explanation": "हा क्रमांक काल्पनिक डेमो अहवालात आहे; ही वास्तविक पुष्टी किंवा आरोप नाही."
    }
  },
  "phone_foreign_code": {
    "en": {
      "label": "International calling code",
      "explanation": "The caller uses an international code you may not expect; verify the caller through an official channel."
    },
    "hi": {
      "label": "अंतरराष्ट्रीय कॉलिंग कोड",
      "explanation": "कॉलर का देश कोड अपेक्षा से अलग हो सकता है; आधिकारिक माध्यम से पुष्टि करें।"
    },
    "mr": {
      "label": "आंतरराष्ट्रीय कॉलिंग कोड",
      "explanation": "कॉलरचा देश कोड अपेक्षेपेक्षा वेगळा असू शकतो; अधिकृत मार्गाने खात्री करा."
    }
  },
  "phone_telemarketing": {
    "en": {
      "label": "Possible telemarketing pattern",
      "explanation": "The number has been labelled as promotional in the sample data; labels can be incomplete or wrong."
    },
    "hi": {
      "label": "प्रचारात्मक कॉल का संकेत",
      "explanation": "नमूना डेटा में इस नंबर को प्रचारात्मक बताया गया है; यह लेबल अधूरा या गलत हो सकता है।"
    },
    "mr": {
      "label": "प्रचारात्मक कॉलचा संकेत",
      "explanation": "नमुना डेटामध्ये हा क्रमांक जाहिरात कॉल म्हणून दर्शवला आहे; हे लेबल अपूर्ण किंवा चुकीचे असू शकते."
    }
  },
  "phone_blocked": {
    "en": {
      "label": "Locally blocked number",
      "explanation": "This number is on your local block list; blocking is your choice and does not establish that the caller committed fraud."
    },
    "hi": {
      "label": "स्थानीय ब्लॉक सूची",
      "explanation": "यह नंबर आपकी स्थानीय ब्लॉक सूची में है; इससे धोखाधड़ी साबित नहीं होती।"
    },
    "mr": {
      "label": "स्थानिक ब्लॉक यादी",
      "explanation": "हा क्रमांक तुमच्या स्थानिक ब्लॉक यादीत आहे; यावरून फसवणूक सिद्ध होत नाही."
    }
  }
};

export default ruleText;
