import React, { useState } from "react";
import { Header } from "@/components/Header";
import { QRSection } from "@/components/QRSection";
import { FullscreenQRModal } from "@/components/FullscreenQRModal";
import { TypewriterText } from "@/components/TypewriterText";
import { useTheme } from "@/contexts/ThemeContext";

const Index = () => {
  const { theme } = useTheme();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);

  // Sample data - easily customizable
  const sections = [
    {
      title: "Quackly V2",
      description: "Quackly official site V2",
      url: "/VERSIONTWO.png",
      buttonText: "VISIT V2",
      buttonColor: "yellow",
      link: "https://quackly.netlify.app",
    },
    {
      title: "Quackly V1",
      description: "Quackly official site V1",
      url: "/VERSIONONE.png",
      buttonText: "VISIT V1",
      buttonColor: "blue",
      link: "https://quackly-v1.vercel.app",
    },
    {
      title: "Quackly Server",
      description: "Join Quackly Official Server",
      url: "/SERVERS.png",
      buttonText: "JOIN",
      buttonColor: "purple",
      link: "https://quackly-v1.vercel.app/studyhub/invite/c0c1c254-019d-4745-b673-1445b08c27e0",
    },
    {
      title: "Demo Video",
      description: "Quackly Full Demo Video",
      url: "/DEMO.png",
      buttonText: "WATCH",
      buttonColor: "red",
      link: "https://www.youtube.com/watch?v=Llfp_3sNX1Y&ab_channel=Quackly",
    },
  ];

  const handleMaximize = (index: number) => {
    setModalIndex(index);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background theme-transition">
      <Header />

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-12">
        {/* Welcome Section */}
        <div className="text-center mb-16">
          <div className="mb-6">
            <img
              src="/src/assets/logo.png"
              alt="Quackly Logo"
              className="mx-auto h-20 w-auto"
            />
          </div>
          <h2
            className={`text-4xl md:text-5xl font-bold text-foreground mb-4 ${
              theme === "hacker" ? "matrix-glow" : ""
            }`}
          >
            <TypewriterText text="Welcome to Quackly" />
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            <TypewriterText
              text="Scan any QR code below or click the buttons to access different sections. Everything is customizable and ready for your needs."
              speed={50}
            />
          </p>
        </div>

        {/* QR Sections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {sections.map((section, index) => (
            <div
              key={index}
              className="animate-fade-in bounce-in relative"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="absolute top-2 right-2 z-10 bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                {index + 1}
              </div>
              <QRSection
                link={section.link}
                title={section.title}
                description={section.description}
                url={section.url}
                buttonText={section.buttonText}
                buttonColor={section.buttonColor}
                onMaximize={() => handleMaximize(index)}
              />
            </div>
          ))}
        </div>

        {/* External Feedback Link */}
        <div className="text-center mb-8">
          <a
            href="/feedback"
            className="inline-flex items-center px-10 py-6 bg-black text-white text-2xl font-bold rounded-2xl hover:bg-gray-800 transition-all duration-300 pulse-glow"
          >
            <span className="mr-3 text-3xl">💬</span>
            Leave Feedback
          </a>
        </div>

        {/* Fullscreen Modal */}
        <FullscreenQRModal
          sections={sections}
          currentIndex={modalIndex}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onNavigate={setModalIndex}
        />

        {/* Footer */}
        <footer className="text-center mt-16 pt-8 border-t border-gentle-border">
          <p className="text-sm text-muted-foreground">
            <TypewriterText
              text="Project For CODED | By Salah Younes"
              speed={75}
            />
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Index;
