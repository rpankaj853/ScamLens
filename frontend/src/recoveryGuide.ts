type Copy = [string, string, string];
export const topics = {
  money: ["I sent money", "मैंने पैसे भेजे", "Maine paise bheje"],
  bank: [
    "I shared bank or card details",
    "मैंने बैंक या कार्ड की जानकारी दी",
    "Maine bank ya card details di",
  ],
  code: [
    "I shared an OTP, PIN or password",
    "मैंने ओटीपी, पिन या पासवर्ड बताया",
    "Maine OTP, PIN ya password bataya",
  ],
  app: ["I installed an app", "मैंने ऐप इंस्टॉल किया", "Maine app install kiya"],
  link: ["I opened a link", "मैंने लिंक खोला", "Maine link khola"],
  identity: [
    "I shared personal information",
    "मैंने निजी जानकारी दी",
    "Maine personal details di",
  ],
} satisfies Record<string, Copy>;
export type Topic = keyof typeof topics;
export const sources = {
  bank: [
    "RBI",
    "https://rbi.org.in/commonman/images/FAME202426022024.pdf#page=34",
  ],
  report: [
    "Ministry of Home Affairs",
    "https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=1814120&lang=2&reg=3",
  ],
  device: [
    "CERT-In",
    "https://www.cert-in.org.in/s2cMainServlet?CACODE=CICA-2026-3492&pageid=PUBADV01",
  ],
  identity: ["UIDAI", "https://www.uidai.gov.in/en/aadhaar-online-services"],
  link: [
    "FTC",
    "https://consumer.ftc.gov/articles/malware-how-protect-against-detect-and-remove-it",
  ],
};
type Step = { when: Topic[]; source: keyof typeof sources; copy: Copy };
// Ordered by urgency. A shared step appears once, even for multiple exposures.
export const steps: Step[] = [
  {
    when: ["app"],
    source: "device",
    copy: [
      "Disconnect the affected device from Wi-Fi and mobile data. Use another trusted device for calls, banking and password changes.",
      "प्रभावित डिवाइस का वाई-फ़ाई और मोबाइल डेटा बंद करें। कॉल, बैंकिंग और पासवर्ड बदलने के लिए दूसरा भरोसेमंद डिवाइस लें।",
      "Wi-Fi aur mobile data band karein. Calls, banking aur password badalne ke liye doosra trusted device use karein.",
    ],
  },
  {
    when: ["money"],
    source: "report",
    copy: [
      "Call 1930 immediately to report financial fraud in India. Keep the transaction reference and time handy. Complete the complaint at cybercrime.gov.in.",
      "भारत में वित्तीय धोखाधड़ी की सूचना तुरंत 1930 पर दें। लेनदेन का नंबर और समय तैयार रखें। cybercrime.gov.in पर शिकायत पूरी करें।",
      "India mein financial fraud ke liye turant 1930 call karein. Transaction ID aur time ready rakhein. cybercrime.gov.in par complaint poori karein.",
    ],
  },
  {
    when: ["money", "bank"],
    source: "bank",
    copy: [
      "Contact your bank immediately using the number on your card or its official app. Report any unauthorized transactions and ask to secure affected payment methods.",
      "अपने कार्ड पर दिए नंबर या बैंक के आधिकारिक ऐप से तुरंत बैंक को सूचित करें। अनधिकृत लेनदेन बताएँ और प्रभावित भुगतान साधन सुरक्षित करवाएँ।",
      "Card ke number ya official app se bank ko turant contact karein. Unknown transactions report karein aur affected payment methods secure karayein.",
    ],
  },
  {
    when: ["code"],
    source: "device",
    copy: [
      "Secure the affected account through its official app or website. Change exposed passwords or PINs from a trusted device. If the code was for banking, alert the bank immediately.",
      "आधिकारिक ऐप या वेबसाइट से खाता सुरक्षित करें। भरोसेमंद डिवाइस पर पासवर्ड या पिन बदलें। बैंक का कोड था तो बैंक को तुरंत बताएँ।",
      "Official app ya website se account secure karein. Trusted device par password ya PIN badlein. Banking code tha toh bank ko turant batayein.",
    ],
  },
  {
    when: ["app"],
    source: "device",
    copy: [
      "Get help removing the suspicious app before using this device for banking again. Review account activity from a trusted device.",
      "इस डिवाइस से दोबारा बैंकिंग करने से पहले संदिग्ध ऐप हटाने में मदद लें। दूसरे भरोसेमंद डिवाइस से खाता जाँचें।",
      "Banking se pehle suspicious app hatane ke liye help lein. Doosre trusted device par account activity check karein.",
    ],
  },
  {
    when: ["link"],
    source: "link",
    copy: [
      "Close the page. Do not enter more information or open downloads. If a file downloaded, run an updated security scan. Select any other actions you took above.",
      "पेज बंद करें। और जानकारी न दें और डाउनलोड की गई फ़ाइल न खोलें। फ़ाइल डाउनलोड हुई हो तो अपडेट किए सुरक्षा सॉफ़्टवेयर से स्कैन करें। ऊपर बाकी लागू विकल्प भी चुनें।",
      "Page band karein. Details na dein aur downloaded file na kholein. Download hua ho toh updated security scan chalayein. Upar baaki actions bhi select karein.",
    ],
  },
  {
    when: ["identity"],
    source: "identity",
    copy: [
      "Watch for follow-up impersonation and contact the document issuer if you suspect misuse. If Aadhaar was involved, consider UIDAI’s biometric lock. It only restricts biometric authentication.",
      "पहचान के दुरुपयोग पर दस्तावेज़ जारी करने वाली संस्था से संपर्क करें। आधार साझा किया हो तो UIDAI का बायोमेट्रिक लॉक देखें। यह सिर्फ़ बायोमेट्रिक प्रमाणीकरण रोकता है।",
      "Misuse ka shak ho toh document issuer se contact karein. Aadhaar share hua toh UIDAI biometric lock dekhein. Yeh sirf biometric authentication rokta hai.",
    ],
  },
];
