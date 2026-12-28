const translations: Record<string, [string, string]> = {
  Cancel: ["रद्द करें", "Cancel karein"],
  "Review extracted text": [
    "निकाला गया पाठ जाँचें",
    "Nikala hua text check karein",
  ],
  Discard: ["हटाएँ", "Hataayein"],
  "Replace message": ["संदेश बदलें", "Message badlein"],
  "Use extracted text": ["इस पाठ का उपयोग करें", "Yeh text use karein"],
  "Shorten text to 5,000 characters.": [
    "पाठ को 5,000 अक्षरों तक सीमित करें।",
    "Text 5,000 characters tak rakhein.",
  ],
  "Add screenshot": ["स्क्रीनशॉट जोड़ें", "Screenshot jodein"],
  "Screenshot language": ["स्क्रीनशॉट की भाषा", "Screenshot ki language"],
  "English / Hinglish": ["अंग्रेज़ी / हिंग्लिश", "English / Hinglish"],
  "Hindi + English": ["हिन्दी + अंग्रेज़ी", "Hindi + English"],
  "Checking image…": ["तस्वीर की जाँच जारी है…", "Image check ho rahi hai…"],
  "Loading local reader…": [
    "इस डिवाइस पर रीडर खुल रहा है…",
    "Local reader load ho raha hai…",
  ],
  "Reading text": ["पाठ पढ़ा जा रहा है", "Text padh rahe hain"],
  "Reading timed out. Crop the message and try again.": [
    "समय समाप्त हुआ। संदेश का हिस्सा काटकर फिर कोशिश करें।",
    "Timeout hua. Message crop karke phir try karein.",
  ],
  "No text found. Try a clearer crop or paste the message.": [
    "पाठ नहीं मिला। साफ़ तस्वीर लें या संदेश पेस्ट करें।",
    "Text nahi mila. Clear image ya message paste karein.",
  ],
  "Could not read this image. Try another screenshot or paste the text.": [
    "तस्वीर पढ़ी नहीं जा सकी। दूसरा स्क्रीनशॉट लें या संदेश पेस्ट करें।",
    "Image padh nahi paaye. Doosra screenshot ya text paste karein.",
  ],
  "Drop one screenshot at a time.": [
    "एक बार में एक स्क्रीनशॉट डालें।",
    "Ek baar mein ek screenshot daalein.",
  ],
  "Choose a valid PNG or JPEG screenshot.": [
    "सही PNG या JPEG स्क्रीनशॉट चुनें।",
    "Valid PNG ya JPEG screenshot chunein.",
  ],
  "Choose an image under 5 MB.": [
    "5 MB से छोटी तस्वीर चुनें।",
    "5 MB se chhoti image chunein.",
  ],
  "Crop the image to the message. Maximum 12 megapixels and 6,000 pixels per side.":
    [
      "सिर्फ़ संदेश का हिस्सा चुनें। अधिकतम 12 मेगापिक्सेल और हर तरफ़ 6,000 पिक्सेल।",
      "Message crop karein. Maximum 12 megapixels aur har side 6,000 pixels.",
    ],
  "Image processing is unavailable. Paste text instead.": [
    "तस्वीर नहीं पढ़ सकते। पाठ पेस्ट करें।",
    "Image process nahi hui. Text paste karein.",
  ],
  "Correct errors and remove personal details. Nothing has been submitted.": [
    "गलतियाँ सुधारें और निजी जानकारी हटाएँ। अभी कुछ भेजा नहीं गया है।",
    "Galtiyan theek karein aur private details hatayein. Abhi kuch submit nahi hua.",
  ],
  "Choose, paste or drop one PNG or JPEG · 5 MB max · Read on this device": [
    "PNG या JPEG चुनें, पेस्ट करें या यहाँ डालें · अधिकतम 5 MB · इसी डिवाइस पर पढ़ा जाएगा",
    "PNG ya JPEG chunein, paste ya drop karein · 5 MB tak · Isi device par padha jayega",
  ],
};
export function shotText(value: string, index: number) {
  const [label, ...rest] = value.split(" · ");
  const key = label === "Reading text" ? label : value;
  const translated = translations[key]?.[index - 1] ?? key;
  return key === value ? translated : [translated, ...rest].join(" · ");
}
