import { useState, type RefObject } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  MessageSquareText,
  ChevronDown,
  LockKeyhole,
  ScanSearch,
  TriangleAlert,
  X,
} from "lucide-react";
import "./HowItWorks.css";

type Props = {
  dialog: RefObject<HTMLDialogElement | null>;
  t: (en: string, hi: string, hg: string) => string;
};

export function HowItWorks({ dialog, t }: Props) {
  const [step, setStep] = useState(0);
  const labels = [
    t("Message", "संदेश", "Message"),
    t("Scan", "स्कैन", "Scan"),
    t("Result", "नतीजा", "Result"),
  ];
  function goToMessage() {
    dialog.current?.close();
    const input = document.getElementById("message");
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: "center" });
  }
  return (
    <dialog
      className="guide"
      ref={dialog}
      aria-labelledby="guide-title"
      onClose={(event) => {
        setStep(0);
        const panel = event.currentTarget;
        panel.scrollTop = 0;
        panel.querySelector("details")?.removeAttribute("open");
      }}
    >
      <div className="guideTitle">
        <span>
          <ScanSearch size={25} />
        </span>
        <h2 id="guide-title">
          {t("How it works", "यह कैसे काम करता है", "Kaise kaam karta hai")}
        </h2>
        <button
          type="button"
          aria-label={t("Close", "बंद करें", "Band karein")}
          onClick={() => dialog.current?.close()}
        >
          <X size={20} />
        </button>
      </div>
      <ol>
        {labels.map((label, i) => (
          <li key={i} className={i <= step ? "reached" : ""}>
            <button
              type="button"
              aria-current={step === i ? "step" : undefined}
              onClick={() => setStep(i)}
            >
              <span>{i < step ? <Check size={16} /> : i + 1}</span>
              {label}
            </button>
          </li>
        ))}
      </ol>
      <div className="guideBody" aria-live="polite" aria-atomic="true">
        <div className="guideExample" key={step} data-step={step}>
          <div className="sampleSource">
            <MessageSquareText size={17} />
            {t("Sample SMS", "उदाहरण संदेश", "Sample SMS")}
            {step === 2 && (
              <b>
                <TriangleAlert size={15} />
                {t("High risk", "उच्च जोखिम", "High risk")}
              </b>
            )}
          </div>
          <p>
            “
            <mark>
              {t("Share your OTP", "अपना ओटीपी भेजें", "Apna OTP bhejo")}
            </mark>
            {t(
              " to receive ₹5,000 cashback.",
              " और ₹5,000 कैशबैक पाएँ।",
              " aur ₹5,000 cashback pao.",
            )}
            ”
          </p>
        </div>
        <h3>
          {
            [
              t(
                "Would you trust this message?",
                "क्या आप इस संदेश पर भरोसा करेंगे?",
                "Kya aap is message par bharosa karenge?",
              ),
              t(
                "Spot the OTP request",
                "ओटीपी की माँग पहचानें",
                "OTP ki demand pehchanein",
              ),
              t(
                "Keep your OTP private",
                "अपना ओटीपी किसी को न दें",
                "Apna OTP kisi ko na dein",
              ),
            ][step]
          }
        </h3>
        <p>
          {
            [
              t(
                "Try scanning this example. For your own check, paste text or add a screenshot and remove private details first.",
                "इस उदाहरण को स्कैन करके देखें। अपना संदेश जाँचने के लिए टेक्स्ट पेस्ट करें या स्क्रीनशॉट जोड़ें और निजी जानकारी हटा दें।",
                "Is example ko scan karke dekhein. Apna text paste karein ya screenshot jodein aur private details hata dein.",
              ),
              t(
                "The highlighted words ask for a one-time password. Sharing it could let someone access your account or approve a payment.",
                "उभरे हुए शब्दों में आपका ओटीपी माँगा गया है। इसे देने से कोई आपके खाते में प्रवेश कर सकता है या भुगतान कर सकता है।",
                "Highlight kiye gaye shabdon mein OTP maanga hai. Ise share karne se koi aapka account khol sakta hai ya payment kar sakta hai.",
              ),
              t(
                "Don’t reply. Open the official app yourself to check the cashback offer. ScamLens can make mistakes, so verify important requests independently.",
                "जवाब न दें। कैशबैक की जाँच के लिए खुद आधिकारिक ऐप खोलें। ScamLens से गलती हो सकती है, इसलिए ज़रूरी बातों की अलग से पुष्टि करें।",
                "Reply na karein. Cashback check karne ke liye official app khud kholein. ScamLens galti kar sakta hai, isliye zaroori requests alag se verify karein.",
              ),
            ][step]
          }
        </p>
      </div>
      <details>
        <summary>
          <LockKeyhole size={17} />
          {t(
            "What happens to my message?",
            "मेरे संदेश का क्या होता है?",
            "Mere message ka kya hota hai?",
          )}
          <ChevronDown size={17} />
        </summary>
        <p>
          {t(
            "Screenshot text is extracted in your browser. ScamLens checks the text on its server without saving it or opening links.",
            "स्क्रीनशॉट से टेक्स्ट आपके ब्राउज़र में निकाला जाता है। ScamLens अपने सर्वर पर टेक्स्ट जाँचता है, उसे सहेजता नहीं और लिंक नहीं खोलता।",
            "Screenshot ka text browser mein nikalta hai. ScamLens server par text check karta hai, message save nahi karta aur links nahi kholta.",
          )}
        </p>
        <p>
          {t(
            "AI is optional. With your permission, OpenAI receives selected words, warning labels and placeholders. AI can raise the risk level. The basic check works without it.",
            "एआई वैकल्पिक है। आपकी अनुमति से ही OpenAI को चुने हुए शब्द, संकेत और छिपे शब्दों की जगह चिह्न भेजे जाते हैं। एआई जोखिम का स्तर बढ़ा सकता है। सामान्य जाँच इसके बिना भी होती है।",
            "AI optional hai. Aapki permission se OpenAI ko selected words, warning labels aur placeholders milte hain. AI risk level badha sakta hai. Basic check bina AI bhi chalta hai.",
          )}
        </p>
      </details>
      <div className="guideFoot">
        <button
          className="guideBack"
          type="button"
          onClick={() => (step === 0 ? goToMessage() : setStep(step - 1))}
        >
          {step > 0 ? (
            <>
              <ArrowLeft size={16} />
              {t("Back", "पीछे", "Peechhe")}
            </>
          ) : (
            t("Skip demo", "डेमो छोड़ें", "Skip karein")
          )}
        </button>
        <button
          type="button"
          className="guideNext"
          onClick={() => (step === 2 ? goToMessage() : setStep(step + 1))}
        >
          {
            [
              t("Scan example", "स्कैन करें", "Scan karein"),
              t("See result", "नतीजा देखें", "Result dekhein"),
              t("Go to checker", "संदेश जाँचें", "Checker kholein"),
            ][step]
          }
          <ArrowRight size={17} />
        </button>
      </div>
    </dialog>
  );
}
