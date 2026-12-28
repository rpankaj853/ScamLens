import {
  Landmark,
  QrCode,
  BriefcaseBusiness,
  ShieldAlert,
  ChartNoAxesCombined,
  Smartphone,
} from "lucide-react";
type Copy = [string, string, string];
type Lesson = {
  icon: typeof Landmark;
  title: Copy;
  parts: [Copy, Copy, Copy];
  answer: number;
  reason: Copy;
  action: Copy;
  source: string;
  url: string;
};
export const lessons: Lesson[] = [
  {
    icon: Landmark,
    title: ["KYC threats", "केवाईसी की धमकी", "KYC ki dhamki"],
    parts: [
      ["Bank notice.", "बैंक सूचना।", "Bank notice."],
      [
        "Your account will be blocked today.",
        "आज ही आपका खाता बंद हो जाएगा।",
        "Aaj account band ho jayega.",
      ],
      ["KYC update pending.", "केवाईसी अपडेट बाकी है।", "KYC update baaki hai."],
    ],
    answer: 1,
    reason: [
      "The deadline and threat of losing access pressure you to act before checking who sent the message.",
      "खाता बंद करने की धमकी और कम समय आपको बिना जाँच किए कदम उठाने पर मजबूर कर सकते हैं।",
      "Account band karne ki dhamki aur deadline se bina check kiye action lene ka pressure banta hai.",
    ],
    action: [
      "Open the bank’s app yourself or call the number printed on your card to check the request.",
      "बैंक का ऐप खुद खोलें या कार्ड पर दिए नंबर पर कॉल करके पुष्टि करें।",
      "Bank ka app khud kholein ya card par diye number se verify karein.",
    ],
    source: "RBI",
    url: "https://rbi.org.in/financialeducation/FLW2026/English/69656_RBI%20FLW%20KYC%20Fraud%20POSM_Leaflet%20A5.pdf",
  },
  {
    icon: QrCode,
    title: ["UPI refund trap", "यूपीआई रिफ़ंड का झाँसा", "UPI refund ka jhaansa"],
    parts: [
      ["Order returned.", "ऑर्डर वापस मिला।", "Order return hua."],
      ["Refund ready.", "रिफ़ंड तैयार है।", "Refund ready hai."],
      [
        "Enter your UPI PIN to receive it.",
        "पैसे पाने के लिए क्यूआर स्कैन करें और पिन डालें।",
        "QR scan karo paise lene ke liye aur PIN daalo.",
      ],
    ],
    answer: 2,
    reason: [
      "You do not need a UPI PIN to receive money. Entering it could authorize a payment.",
      "पैसा पाने के लिए यूपीआई पिन की ज़रूरत नहीं है। पिन डालने से भुगतान हो सकता है।",
      "Paise receive karne ke liye UPI PIN nahi chahiye. PIN daalne se payment ho sakti hai.",
    ],
    action: [
      "Cancel the request. Check the refund in your own bank app.",
      "अनुरोध रद्द करें। अपने बैंक ऐप में रिफ़ंड जाँचें।",
      "Request cancel karein. Apne bank app mein refund check karein.",
    ],
    source: "NPCI",
    url: "https://www.npci.org.in/uploads/UPI_Cash_Point_Brand_Guidlines_ad1a2910c8.pdf#page=12",
  },
  {
    icon: BriefcaseBusiness,
    title: ["Recruitment fees", "भर्ती शुल्क", "Job ki fees"],
    parts: [
      [
        "Pay a registration fee to confirm your job interview.",
        "नौकरी के इंटरव्यू के लिए पैसे भेजें।",
        "Job interview confirm karne ke liye paise bhejo.",
      ],
      [
        "Interview on Monday.",
        "इंटरव्यू सोमवार को है।",
        "Interview Monday ko hai.",
      ],
      ["Bring your résumé.", "बायोडाटा लाएँ।", "Resume laana."],
    ],
    answer: 0,
    reason: [
      "An interview slot is being used to collect money. National Career Service does not charge for interview processing.",
      "इंटरव्यू के बहाने पैसे माँगे जा रहे हैं। राष्ट्रीय करियर सेवा इंटरव्यू के लिए शुल्क नहीं लेती।",
      "Interview ke bahaane paise maange gaye hain. National Career Service interview ki fees nahi leti.",
    ],
    action: [
      "Check the vacancy on the employer’s own site before replying. Do not pay to secure the interview.",
      "कंपनी की वेबसाइट पर नौकरी जाँचें। इंटरव्यू के लिए पैसे न दें।",
      "Company ki site par vacancy check karein. Interview ke liye paise na dein.",
    ],
    source: "National Career Service",
    url: "https://ncs.gov.in/",
  },
  {
    icon: ShieldAlert,
    title: ["Digital arrest", "डिजिटल अरेस्ट", "Digital arrest"],
    parts: [
      ["Case update.", "मामले की सूचना।", "Case update."],
      [
        "You are under digital arrest on this video call.",
        "इस वीडियो कॉल पर आपको डिजिटल अरेस्ट किया गया है।",
        "Is video call par aap digital arrest mein hain.",
      ],
      [
        "Reference number attached.",
        "संदर्भ संख्या संलग्न है।",
        "Reference number attached hai.",
      ],
    ],
    answer: 1,
    reason: [
      "A video call is not a lawful arrest procedure. Official-looking uniforms and documents can be staged.",
      "वीडियो कॉल पर गिरफ़्तारी नहीं होती। वर्दी और कागज़ात नकली हो सकते हैं।",
      "Video call par arrest nahi hota. Uniform aur documents fake ho sakte hain.",
    ],
    action: [
      "End the call. Contact your local police independently and do not transfer money.",
      "कॉल काटें। स्थानीय पुलिस से खुद संपर्क करें और पैसे न भेजें।",
      "Call kaat dein. Local police se khud contact karein aur paise na bhejein.",
    ],
    source: "PIB",
    url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2355644&lang=2&reg=48",
  },
  {
    icon: ChartNoAxesCombined,
    title: ["Trading promises", "निवेश के झूठे वादे", "Trading ke vaade"],
    parts: [
      ["Market update.", "बाज़ार की ख़बर।", "Market update."],
      ["New trading group.", "नया ट्रेडिंग समूह।", "Naya trading group."],
      [
        "Guaranteed returns in a week.",
        "एक हफ़्ते में गारंटीड रिटर्न।",
        "Ek hafte mein guaranteed returns.",
      ],
    ],
    answer: 2,
    reason: [
      "A fixed profit promise hides investment risk. Screenshots of gains can be fabricated.",
      "पक्के मुनाफ़े का वादा जोखिम छिपाता है। कमाई के स्क्रीनशॉट नकली हो सकते हैं।",
      "Pakka profit ka vaada risk chhupata hai. Profit screenshots fake ho sakte hain.",
    ],
    action: [
      "Check the intermediary’s registration with SEBI before investing. Avoid trading apps sent in chats.",
      "निवेश से पहले सेबी में पंजीकरण जाँचें। चैट से मिले ट्रेडिंग ऐप से बचें।",
      "Invest karne se pehle SEBI registration check karein. Chat se mile trading apps avoid karein.",
    ],
    source: "SEBI",
    url: "https://investor.sebi.gov.in/pdf/Fake%20trading%20app%20scam%20Landscape.pdf",
  },
  {
    icon: Smartphone,
    title: ["Unknown apps", "अनजान ऐप", "Unknown apps"],
    parts: [
      [
        "Install this APK from the chat.",
        "चैट से APK इंस्टॉल करें।",
        "Chat se APK install karo.",
      ],
      ["Service update.", "सेवा की सूचना।", "Service update."],
      ["Version two.", "दूसरा संस्करण।", "Version two."],
    ],
    answer: 0,
    reason: [
      "An unexpected installation file may imitate an update and expose messages or account details.",
      "अनजान फ़ाइल अपडेट जैसी दिखकर संदेश या खाते की जानकारी चुरा सकती है।",
      "Unknown file update jaisi dikh kar messages ya account details chura sakti hai.",
    ],
    action: [
      "Do not open the file. Find the app through the official app store and verify the publisher.",
      "फ़ाइल न खोलें। आधिकारिक ऐप स्टोर पर ऐप और प्रकाशक जाँचें।",
      "File na kholein. Official app store par app aur publisher check karein.",
    ],
    source: "CERT-In",
    url: "https://www.cert-in.org.in/s2cMainServlet?CACODE=CICA-2026-3492&pageid=PUBADV01",
  },
];
