import React, { useRef, useState } from "react";
import "./App.css";
import VapiModule from "@vapi-ai/web";
const Vapi = VapiModule.default || VapiModule;

const CONFIG = {
  VAPI_PUBLIC_KEY: "c55b4540-90ad-47ed-aa18-94cd8ec67a94",
  VAPI_ASSISTANT_ID: "87b5daeb-ff78-44ac-a609-dbe5de528aaf",
};

export default function App() {
  const [isCallActive, setIsCallActive] = useState(false);
  const [status, setStatus] = useState("Tap to speak with our ordering assistant");
  const [connecting, setConnecting] = useState(false);
  const vapiRef = useRef(null);

  // UI state for waveform and pulse
  const [waveActive, setWaveActive] = useState(false);
  const [pulseHidden, setPulseHidden] = useState(false);

  // Button text/icon
  const [btnText, setBtnText] = useState("Start Voice Order");
  const [btnIcon, setBtnIcon] = useState("🎙️");

  // Dots animation for connecting
  const connectingDots = (
    <span className="dots">
      <span>.</span>
      <span>.</span>
      <span>.</span>
    </span>
  );

  // Initialize Vapi only once
  const initVapi = () => {
    if (vapiRef.current) return;
    const vapi = new Vapi(CONFIG.VAPI_PUBLIC_KEY);
    vapiRef.current = vapi;

    vapi.on("call-start", () => {
      setIsCallActive(true);
      setBtnText("End Call");
      setBtnIcon("⏹️");
      setStatus("Connected! Tell us your order...");
      setWaveActive(true);
      setPulseHidden(true);
    });

    vapi.on("call-end", () => {
      setIsCallActive(false);
      setBtnText("Start Voice Order");
      setBtnIcon("🎙️");
      setStatus("Tap to speak with our ordering assistant");
      setWaveActive(false);
      setPulseHidden(false);
      setConnecting(false);
    });

    vapi.on("speech-start", () => {
      setStatus("Listening...");
    });

    vapi.on("speech-end", () => {
      setStatus("Processing your order...");
    });

    vapi.on("error", (e) => {
      setIsCallActive(false);
      setBtnText("Start Voice Order");
      setBtnIcon("🎙️");
      setStatus("Something went wrong. Try again.");
      setWaveActive(false);
      setPulseHidden(false);
      setConnecting(false);
    });
  };

  const toggleCall = () => {
    initVapi();
    const vapi = vapiRef.current;
    if (!vapi) {
      setStatus("SDK load nahi hua, page refresh karo!");
      return;
    }
    if (!isCallActive) {
      setBtnText(<span>Connecting{connectingDots}</span>);
      setBtnIcon("⏳");
      setStatus("Connecting to assistant...");
      setConnecting(true);
      vapi.start(CONFIG.VAPI_ASSISTANT_ID);
    } else {
      vapi.stop();
      setStatus("Ending call...");
    }
  };

  return (
    <>
      <div className="pattern-overlay"></div>
      <div className="container">
        <header className="header">
          <div className="logo-line">
            <div className="divider"></div>
            <span className="logo-icon">🌶️</span>
            <div className="divider right"></div>
          </div>
          <h1 className="restaurant-name">
            Spice <span>Garden</span>
          </h1>
          <p className="tagline">Authentic Indian Flavours</p>
        </header>

        <div className="menu-strip">
          <span className="menu-item">🍔 Paneer Burger ₹150</span>
          <span className="menu-item">🍔 Veg Burger ₹120</span>
          <span className="menu-item">🍗 Chicken Burger ₹180</span>
          <span className="menu-item">☕ Cold Coffee ₹100</span>
          <span className="menu-item">🍟 Masala Fries ₹80</span>
          <span className="menu-item">🍕 Veg Pizza ₹200</span>
        </div>

        <div className="card">
          <h2 className="card-title">Order by Voice</h2>
          <p className="card-subtitle">
            Tap the button and tell our AI assistant<br />what you'd like to order today
          </p>

          {/* Waveform */}
          <div className={`waveform${waveActive ? " active" : ""}`} id="waveform">
            {[...Array(9)].map((_, i) => (
              <div className="wave-bar" key={i}></div>
            ))}
          </div>

          {/* Button */}
          <div className="btn-wrapper">
            <div className={`pulse-ring${pulseHidden ? " hidden" : ""}`} id="pulse1"></div>
            <div className={`pulse-ring${pulseHidden ? " hidden" : ""}`} id="pulse2"></div>
            <button
              className={`order-btn${isCallActive ? " calling" : " idle"}`}
              id="orderBtn"
              onClick={toggleCall}
            >
              <div className="btn-content">
                <span className="btn-icon" id="btnIcon">
                  {btnIcon}
                </span>
                <span id="btnText">{btnText}</span>
              </div>
            </button>
          </div>

          <p className={`status-text${isCallActive ? " active" : ""}`} id="statusText">
            {status}
          </p>

          <div className="ornament">Est. 2024</div>
        </div>

        <footer className="footer">
          <p>Powered by AI · Spice Garden Restaurant</p>
        </footer>
      </div>
    </>
  );
}

