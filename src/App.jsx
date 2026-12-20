import { useRef, useEffect } from "react";
import "./App.css";
import Experience from "./Experience/Experience";
import Border from "./components/Border/Border";
import TourNav from "./components/TourNav/TourNav";
import { applyLayoutVars } from "./Experience/utils/layout";
import LoadingScreen from "./components/LoadingScreen/LoadingScreen";
import InfoPanel from "./components/InfoPanel/InfoPanel";
import InfoButton from "./components/Buttons/InfoButton/InfoButton";
import NewsLayer from "./components/NewsLayer/NewsLayer";
import { useExperienceStore } from "./store/useExperienceStore";
import { useResponsiveStore } from "./store/useResponsiveStore";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

function App() {
  const isInfoPanelOpen = useExperienceStore((state) => state.isInfoPanelOpen);
  const isMobile = useResponsiveStore((state) => state.isMobile);
  const tlRef = useRef(null);

  useGSAP(() => {
    if (tlRef.current) {
      tlRef.current.revert();
      tlRef.current.kill();
    }

    const commonEase = { duration: 0.7, ease: "power3.inOut" };

    tlRef.current = isMobile
      ? gsap
          .timeline({ paused: true })
          .to("#canvas-container", {
            scale: 0.4,
            borderRadius: "32px",
            transformOrigin: "center 160px",
            ...commonEase,
          })
          .to(
            ".full-page-border",
            {
              scale: 0.4,
              borderRadius: "32px",
              transformOrigin: "center 160px",
              ...commonEase,
            },
            "<",
          )
      : gsap
          .timeline({ paused: true })
          .to("#canvas-container", {
            scale: 0.6,
            borderRadius: "32px",
            transformOrigin: "20px center",
            ...commonEase,
          })
          .to(
            ".full-page-border",
            {
              scale: 0.6,
              borderRadius: "32px",
              transformOrigin: "20px center",
              ...commonEase,
            },
            "<",
          );

    if (isInfoPanelOpen) tlRef.current.progress(1);
  }, [isMobile]);

  useEffect(() => {
    applyLayoutVars();
    window.addEventListener("resize", applyLayoutVars);
    return () => window.removeEventListener("resize", applyLayoutVars);
  }, []);

  useEffect(() => {
    if (!tlRef.current) return;
    isInfoPanelOpen ? tlRef.current.play() : tlRef.current.reverse();
  }, [isInfoPanelOpen]);

  return (
    <>
      <LoadingScreen />
      <InfoPanel />
      <InfoButton />
      <NewsLayer />
      <TourNav />
      <Border />
      <Experience />
    </>
  );
}

export default App;
