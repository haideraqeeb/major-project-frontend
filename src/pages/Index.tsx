import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mic, Users, FileText, Scale, Brain, BookOpen, Zap, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AIArchitectureAnimation } from "@/components/AIArchitectureAnimation";
import AIArchitectureAnimationLarge from "@/components/AIArchitectureAnimationLarge";

const features = [
  {
    icon: Zap,
    title: "Automated Drafting",
    description:
      "End-to-end automated legal document generation — from voice input to court-ready output, zero manual effort.",
  },
  {
    icon: Mic,
    title: "Voice Transcription",
    description:
      "Record client meetings or court proceedings and get instant, accurate transcriptions powered by AI.",
  },
  {
    icon: Users,
    title: "Speaker Diarization",
    description:
      "Automatically identify and label different speakers in recordings — judge, advocate, witness, client.",
  },
  {
    icon: FileText,
    title: "Automated Template Creation",
    description:
      "Generate structured legal templates from transcriptions, pre-filled with extracted facts and arguments.",
  },
  {
    icon: Brain,
    title: "Context-Aware Form Filling",
    description:
      "Voice-driven smart forms that understand context — fill legal documents naturally by speaking, not typing.",
  },
  {
    icon: BookOpen,
    title: "Legal Terminology Aware",
    description:
      "Trained on Indian legal vocabulary — recognizes statutes, sections, case citations, and Latin maxims with precision.",
  },
  {
    icon: Scale,
    title: "Jurisdiction Aware",
    description:
      "Adapts drafts to High Court, District Court, and Supreme Court procedural and formatting requirements.",
  },
];

const stats = [
  { value: "50K+", label: "Documents Drafted" },
  { value: "98%", label: "Accuracy Rate" },
  { value: "500+", label: "Law Firms Trust Us" },
  { value: "24", label: "High Courts Covered" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: "easeOut" },
  }),
};

const Index = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="landing-theme min-h-screen bg-background text-foreground overflow-x-hidden font-sans">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between py-4 px-6">
          <div className="flex items-center gap-2">
            <Scale className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold tracking-tight">
              Verba<span className="text-gradient">Legal</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#stats" className="hover:text-primary transition-colors">Impact</a>
            <a href="#cta" className="hover:text-primary transition-colors">Get Started</a>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-2 rounded-full border border-border/20 bg-card/80 px-3 py-2 text-sm text-muted-foreground">
              {theme === "dark" ? (
                <Moon className="h-4 w-4 text-foreground" />
              ) : (
                <Sun className="h-4 w-4 text-foreground" />
              )}
              <Label htmlFor="theme-toggle" className="text-sm">
                {theme === "dark" ? "Dark" : "Light"}
              </Label>
              <Switch
                id="theme-toggle"
                checked={mounted && theme === "dark"}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
              />
            </div>
            <Button size="sm" className="glow-box" asChild>
              <Link to="/dashboard">Request Demo</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-28 pb-16">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_hsl(var(--primary)/0.08),_transparent_60%)]" />
        </div>

        <div className="relative z-10 container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: copy */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center lg:text-left"
            >
              <span className="inline-block mb-6 px-4 py-1.5 rounded-full text-xs font-medium tracking-wider uppercase border border-glow bg-primary/10 text-primary">
                AI-Powered Legal Drafting
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-bold leading-tight tracking-tight mb-6">
                Draft Legal Documents
                <br />
                <span className="text-gradient">With Precision.</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl lg:mx-0 mx-auto mb-10 leading-relaxed">
                Automated document drafting built for the Indian Judicial System.
                From petitions to plaints — accurate, instant, court-ready.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 lg:justify-start justify-center">
                <Button size="lg" className="text-lg px-8 py-6 glow-box font-semibold" asChild>
                  <Link to="/dashboard">Start Drafting Free</Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="text-lg px-8 py-6 border-glow text-foreground hover:bg-primary/10 font-semibold"
                >
                  Watch Demo
                </Button>
              </div>
            </motion.div>

            {/* Right: AI architecture animation */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="relative rounded-2xl border border-glow bg-card/40 backdrop-blur-sm p-4 md:p-6 glow-box overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 pointer-events-none" />
                <div className="relative">
                  <AIArchitectureAnimation />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-20 border-y border-border/50">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="text-center"
              >
                <div className="text-3xl md:text-5xl font-bold text-gradient mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground tracking-wide uppercase">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="container mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={0}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Built for <span className="text-gradient">Indian Law</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">
              Every feature is designed around the Indian legal framework — no generic templates.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="group p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 hover:glow-box"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture deep dive */}
      <section id="architecture" className="py-24 overflow-hidden">
        <div className="container mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={0}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Whisper + LoRA Pipeline
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Explore the full AI architecture deep dive with explicit transformer blocks, low-rank LoRA decomposition.
            </p>
          </motion.div>
        </div>

        <div className="relative w-full overflow-hidden">
          <AIArchitectureAnimationLarge />
        </div>
      </section>

      {/* CTA */}
      <section id="cta" className="py-24">
        <div className="container mx-auto px-6">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={0}
            className="relative rounded-3xl border border-glow bg-card p-12 md:p-20 text-center glow-box-intense overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-bold mb-6">
                Ready to Transform Your
                <br />
                <span className="text-gradient">Legal Practice?</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-10">
                Join hundreds of advocates and law firms across India who draft smarter with VerbaLegal.
              </p>
              <Button size="lg" className="text-lg px-10 py-6 glow-box font-semibold" asChild>
                <Link to="/dashboard">Get Started — It's Free</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary" />
            <span className="font-bold">VerbaLegal</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 VerbaLegal. Empowering Indian Legal Professionals.
          </p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-primary transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
