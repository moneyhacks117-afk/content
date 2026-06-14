/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, FormEvent } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle, 
  BarChart3, 
  Users, 
  Tag, 
  Zap, 
  Database,
  Globe,
  Instagram,
  Linkedin,
  Youtube,
  Twitter,
  Plus,
  RefreshCw,
  Mail,
  ShieldAlert,
  ArrowRightCircle,
  Sliders,
  Check,
  TrendingUp,
  Award,
  ChevronRight,
  Briefcase,
  Layers,
  FileSpreadsheet,
  Trash2,
  Lock,
  Unlock,
  MessageSquare,
  Send,
  Play,
  X,
  Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { WaitlistLead } from './types';

// Import Firebase Authentication and Database instances
import { 
  auth, 
  db, 
  googleProvider, 
  handleFirestoreError, 
  OperationType 
} from './firebase';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut, 
  User 
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  onSnapshot, 
  query, 
  orderBy 
} from 'firebase/firestore';

// Pre-seeded high-quality mock validation data
const PRE_SEEDED_LEADS: WaitlistLead[] = [
  {
    id: "lead-1",
    email: "sarah.marketing@elevatefit.co",
    businessName: "Elevate Boutique Fitness",
    industry: "Health & Wellness",
    targetAudience: "Busy standard professionals aged 25-40 looking for quick home workouts",
    platforms: ["instagram", "tiktok"],
    pricingTier: "pro",
    painPoint: "Coming up with completely unique hook ideas and writing engaging hooks",
    timestamp: "2026-06-13T14:22:15Z"
  },
  {
    id: "lead-2",
    email: "james.chen@getvortex.io",
    businessName: "Vortex CRM",
    industry: "SaaS & Software",
    targetAudience: "Tech-forward sales leaders and startup founders looking to scale outbound pipelines",
    platforms: ["linkedin", "twitter"],
    pricingTier: "pro",
    painPoint: "Generating professional but high-converting text-based educational threads",
    timestamp: "2026-06-13T16:45:10Z"
  },
  {
    id: "lead-3",
    email: "chef.alex@pastatales.com",
    businessName: "Pasta Tales Artisan Bistro",
    industry: "Food & Beverage",
    targetAudience: "Local foodies and culinary enthusiasts who appreciate authentic, handmade pasta",
    platforms: ["instagram", "youtube"],
    pricingTier: "free",
    painPoint: "Finding time to plan and missing consistency in weekly posting",
    timestamp: "2026-06-13T18:02:44Z"
  },
  {
    id: "lead-4",
    email: "monica@bolddigital.agency",
    businessName: "Bold Digital Agency",
    industry: "Marketing Agency",
    targetAudience: "E-Commerce brands spending $10k+/mo on paid ads needing organic visual presence",
    platforms: ["instagram", "tiktok", "linkedin"],
    pricingTier: "agency",
    painPoint: "Repetitive content calendars and lack of client-ready export capabilities",
    timestamp: "2026-06-14T01:12:00Z"
  },
  {
    id: "lead-5",
    email: "design.marcus@gmail.com",
    businessName: "Marcus Thorne Studio",
    industry: "Design & Creative",
    targetAudience: "Creative directors, architectural enthusiasts, and high-end residential clients",
    platforms: ["instagram", "linkedin"],
    pricingTier: "agency",
    painPoint: "Translating architectural blueprints into visual carousel storytelling slides",
    timestamp: "2026-06-14T02:05:30Z"
  },
  {
    id: "lead-6",
    email: "emma@thegreenpantry.com",
    businessName: "The Green Pantry",
    industry: "E-Commerce",
    targetAudience: "Eco-conscious moms looking for chemical-free, organic household goods",
    platforms: ["instagram", "tiktok"],
    pricingTier: "pro",
    painPoint: "Finding high-converting Calls to Action and relatable trending visual hooks",
    timestamp: "2026-06-14T02:22:19Z"
  }
];

const MOCK_DEMO_DAYS = [
  {
    day: 1,
    title: "1. The Silent Truth about Consistency",
    platform: "linkedin",
    icon: Linkedin,
    color: "text-blue-400 bg-blue-500/10",
    hook: "Most creators think they lack ideas. The truth is they lack a layout.",
    caption: "Trying to brainstorm every single morning is like training for a marathon with no shoes. Give your brain an architectural roadmap first. Here's our simple 3-part framework to design 30 days of campaign topics in 45 seconds.",
    cta: "Reply 'ROADMAP' and we will send you the blueprint directly.",
    hashtags: "#solopreneur #business #marketing101"
  },
  {
    day: 2,
    title: "2. Behind-the-Scenes order shipment",
    platform: "tiktok",
    icon: Sparkles,
    color: "text-amber-400 bg-amber-500/10",
    hook: "Watch us pack 100 sustainable organic boxes in 15 seconds flat! 📦",
    caption: "Every single item in this cart is triple-screened for zero chemicals, hand-wrapped in recycled newsprint, and sent off with local postal fleets. Real sustainable values aren't designed in boards; they're built in packaging bays.",
    cta: "Use priority code PILOT for 15% off first order.",
    hashtags: "#satisfying #behindthescenes #packagingasmr"
  },
  {
    day: 3,
    title: "3. Mobility: Lumbar Warning Check",
    platform: "instagram",
    icon: Instagram,
    color: "text-pink-400 bg-pink-500/10",
    hook: "Stop pulling your lower lumbar hamstring first thing in the morning!",
    caption: "Waking up stiff and immediately attempting heavy hamstring stretches invites spinal load. Instead, start with dynamic cat-cow sequences and gentle glute activation. Check out this dynamic flow demo right here.",
    cta: "Save this reel to protect your lower back tomorrow!",
    hashtags: "#wellness #morningroutine #mobility"
  },
  {
    day: 4,
    title: "4. Canva templates conversion drain",
    platform: "twitter",
    icon: Twitter,
    color: "text-cyan-400 bg-cyan-500/10",
    hook: "Is your brand text looking like every other Canva design on the market? 🧵",
    caption: "Generic pre-baked vectors are cheap, but they command zero authority. High-value clients make emotional micro-decisions based on visual structure. If your margins look generic, they assume your consulting quality is too.",
    cta: "Click biological link to book a design audit.",
    hashtags: "#graphicdesign #branding #startup"
  },
  {
    day: 5,
    title: "5. Scaling SaaS with Zero Ad Spend",
    platform: "youtube",
    icon: Youtube,
    color: "text-rose-400 bg-rose-500/10",
    hook: "How we scaled ContentPilot to 10k waitlist leads utilizing zero ad spend.",
    caption: "In this session, we map out the complete server architecture, API calibration pipelines, and exact cold outreach emails utilized to prompt organic creators to support our validation phase.",
    cta: "Subscribe to our channel for weekly indie-bootstrapped advice.",
    hashtags: "#indiehackers #saasdev #bootstrap"
  },
  {
    day: 6,
    title: "6. Ergonomic Screen setups",
    platform: "instagram",
    icon: Instagram,
    color: "text-pink-400 bg-pink-500/10",
    hook: "Your computer monitor height is secretly causing those evening headaches.",
    caption: "Your eye-line should land exactly at the top 1/3 of your display. If you're tilting your chin downwards, you're loading 15 extra pounds onto your neck. Pro tip: Stack 3 vintage novels under your stand immediately.",
    cta: "Drop a comment with your screen setup for priority feedback!",
    hashtags: "#workspace #ergonomics #productivitytips"
  },
  {
    day: 7,
    title: "7. Fitness Brand CASE STUDY Breakdown",
    platform: "linkedin",
    icon: Linkedin,
    color: "text-blue-400 bg-blue-500/10",
    hook: "How elevated boutique fitness grew organically by 210% in 90 days flat.",
    caption: "They had high-end trainers but zero digital strategy. Instead of spamming raw pricing discount promos, we calibrated daily reels breaking down metabolic truths. Custom strategic calibration over mindless generic volume. Always.",
    cta: "Download the complete PDF case study from our main profile link.",
    hashtags: "#casestudy #businessgrowth #agency"
  }
];

export default function App() {
  // Application State
  const [leads, setLeads] = useState<WaitlistLead[]>(() => {
    const saved = localStorage.getItem('contentpilot_waitlist_leads');
    return saved ? JSON.parse(saved) : PRE_SEEDED_LEADS;
  });

  // Creator Session Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Active Admin perspective
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);

  // Watch Demo Simulation States
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [demoStatus, setDemoStatus] = useState<'scraping' | 'analyzing' | 'completed'>('scraping');
  const [demoProgress, setDemoProgress] = useState(0);
  const [activeDemoTab, setActiveDemoTab] = useState<'calendar' | 'post-preview'>('calendar');
  const [selectedDemoDay, setSelectedDemoDay] = useState(1);

  // Survey Form Wizard State
  const [surveyStep, setSurveyStep] = useState<'intro' | 'platform' | 'business' | 'challenges' | 'contact' | 'completed'>('intro');
  const [formData, setFormData] = useState({
    email: '',
    businessName: '',
    industry: '',
    targetAudience: '',
    platforms: [] as string[],
    pricingTier: 'pro' as 'free' | 'pro' | 'agency',
    painPoint: ''
  });

  // Interactive Teaser State
  const [teaserInput, setTeaserInput] = useState('');
  const [teaserIndustry, setTeaserIndustry] = useState('E-Commerce');
  const [teaserStatus, setTeaserStatus] = useState<'idle' | 'generating' | 'completed'>('idle');
  const [generatedTeaser, setGeneratedTeaser] = useState<{
    hook: string;
    caption: string;
    contentTitle: string;
    contentType: string;
    cta: string;
    hashtags: string;
  } | null>(null);

  // 1. Listen to Firebase Authentication changes in real-time
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
      
      // Auto-unlock Founder Dashboard for the identified project developer admin
      if (user && user.email === 'moneyhacks117@gmail.com') {
        setIsAdminMode(true);
        setIsUnlocked(true);
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Real-time Cloud Firestore database synchronization for captured leads
  useEffect(() => {
    // We subscribe to onSnapshot only when Auth is initialized
    if (authLoading) return;

    // Only configure the live synchronizer if the current logged-in user is the designated developer administrator
    if (!currentUser || currentUser.email !== 'moneyhacks117@gmail.com') {
      return;
    }

    const leadsCollection = collection(db, 'leads');
    const unsubscribe = onSnapshot(
      query(leadsCollection, orderBy('timestamp', 'desc')),
      (snapshot) => {
        const fetchedLeads: WaitlistLead[] = [];
        snapshot.forEach((doc) => {
          fetchedLeads.push(doc.data() as WaitlistLead);
        });

        if (fetchedLeads.length > 0) {
          setLeads((prev) => {
            const merged = [...fetchedLeads];
            PRE_SEEDED_LEADS.forEach((p) => {
              if (!merged.some((m) => m.id === p.id || m.email === p.email)) {
                merged.push(p);
              }
            });
            return merged;
          });
        }
      },
      (error) => {
        // Prevent noisy popups or error logs if rules block queries
        if (error.code === 'permission-denied') {
          console.warn("User is not authorized to stream waitlist database: ", error.message);
        } else {
          console.error("Firestore synchronizer issue:", error);
        }
      }
    );

    return () => unsubscribe();
  }, [authLoading, currentUser]);

  // Sync state with localstorage
  useEffect(() => {
    localStorage.setItem('contentpilot_waitlist_leads', JSON.stringify(leads));
  }, [leads]);

  // Watch Demo Simulation Progress Loop
  useEffect(() => {
    let interval: any;
    if (isDemoOpen) {
      setDemoStatus('scraping');
      setDemoProgress(0);
      interval = setInterval(() => {
        setDemoProgress((prev) => {
          const next = prev + 4;
          if (next >= 100) {
            clearInterval(interval);
            setDemoStatus('completed');
            return 100;
          }
          if (next >= 40 && prev < 40) {
            setDemoStatus('analyzing');
          }
          return next;
        });
      }, 100);
    }
    return () => {
      clearInterval(interval);
    };
  }, [isDemoOpen]);

  // Form submission handler
  const handleSurveySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email) return;

    const leadId = `lead-${Date.now()}`;
    const newLead: WaitlistLead = {
      id: leadId,
      email: formData.email,
      businessName: formData.businessName || 'Solo Creator',
      industry: formData.industry || 'General',
      targetAudience: formData.targetAudience || 'General Audience',
      platforms: formData.platforms.length > 0 ? formData.platforms : ['instagram'],
      pricingTier: formData.pricingTier,
      painPoint: formData.painPoint || 'Lack of planning consistency',
      timestamp: new Date().toISOString()
    };

    // If a human is logged in via authentication, tie their account uid securely
    if (currentUser) {
      (newLead as any).userId = currentUser.uid;
    }

    // Save to local fallback state
    setLeads(prev => [newLead, ...prev]);
    
    // Save to Firestore cloud database
    try {
      await setDoc(doc(db, 'leads', leadId), newLead);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `leads/${leadId}`);
    }

    setSurveyStep('completed');
  };

  // Toggle selected platform in survey
  const handlePlatformToggle = (platform: string) => {
    setFormData(prev => {
      const exists = prev.platforms.includes(platform);
      return {
        ...prev,
        platforms: exists 
          ? prev.platforms.filter(p => p !== platform) 
          : [...prev.platforms, platform]
      };
    });
  };

  // Generate Simulation Teaser Content
  const runTeaserAnalysis = () => {
    if (!teaserInput.trim()) return;
    setTeaserStatus('generating');
    
    // Simulate smart tailored generation based on user inputs
    setTimeout(() => {
      const brand = teaserInput.trim();
      const ind = teaserIndustry;
      
      const generators: Record<string, typeof generatedTeaser> = {
        'E-Commerce': {
          contentTitle: `Day 1 Grid: The Unboxing Aesthetic`,
          contentType: 'Behind-The-Scenes',
          hook: `🚨 Unhinged opinion: Aesthetic packaging makes the product taste/feel 10x better. Let's prove it with ${brand}.`,
          caption: `We didn't just design standard packaging for our latest drop; we designed an experience. Every corner, every quote, and every material was verified to make sure that opening your ${brand} order feels like unboxing a rare artifact. See how we hand-pack your customized orders daily!`,
          cta: `Comment 'OPEN' and we'll slide an exclusive 15% discount directly into your DMs to test it yourself!`,
          hashtags: `#unboxing #aestheticpack #luxurypaste #unpacking #smallbizmagic #supportcreatives`
        },
        'Health & Fitness': {
          contentTitle: `Day 1 Reel: The 3-Step Morning Hack`,
          contentType: 'Educational',
          hook: `Stop doing 1-hour cardio sessions. Do these 3 dynamic moves for 8 minutes instead. Fast results.`,
          caption: `Let's be realistic: nobody has 2 hours to waste on a treadmill. Consistency beats length every single time. Here is the exact morning mobility routine our private high-performance clients at ${brand} use to stimulate their metabolism and increase baseline focus before their first coffee.`,
          cta: `Tap the link in our bio to download our free 7-Day Morning Baseline Guide!`,
          hashtags: `#movementismedicine #8minuteworkout #mobilityguide #consistentwins #wellnesspilot`
        },
        'SaaS & B2B': {
          contentTitle: `Day 1 Thread: The Scalability Framework`,
          contentType: 'Case Study',
          hook: `How we saved our beta clients over 14 hours per week by deleting standard spreadsheet trackers.`,
          caption: `Manual data entry is the silent killer of team momentum. If your sales reps are spending 30% of their dynamic hours updates cells instead of talking to human prospective buyers, you are turning cash into pure drag. Here is the operational blueprint behind ${brand} to digitize that process.`,
          cta: `Want the workflow template? Drop a 'WIDGET' comment and we'll DM it to you for free!`,
          hashtags: `#productivityhack #nospreadsheets #salesops #automategrowth #leanstartup`
        },
        'Marketing & Creative': {
          contentTitle: `Day 1 Story: Real Client Redesign`,
          contentType: 'Testimonial',
          hook: `We redesigned a legacy brand's visual system in 48 hours. Here's what they said when they saw it.`,
          caption: `Branding isn't just a pretty symbol; it's how your business looks in high-stakes negotiations. When the team at ${brand} took over this heritage client, we immediately stripped away the visual clutter of the 2010s and introduced rich, scalable typography. The result: absolute clarity.`,
          cta: `Reply with 'PORTFOLIO' and we'll send over 5 secret redesign breakdowns.`,
          hashtags: `#brandrefresh #minimalism #designtables #creativeagency #typefocus`
        },
        'Food & Local Biz': {
          contentTitle: `Day 1 Video: What Goes Into the Perfect Batch`,
          contentType: 'Behind-The-Scenes',
          hook: `You've been cooking your garlic wrong. Here's how to lock in the absolute golden color.`,
          caption: `At ${brand}, the secret to our signature dishes is simple: absolute respect for the elements. Watch how Chef caramelizes every single ingredient over low heat to extract maximum sweetness without burning a single flake. Good food takes patience, custom craft, and fire.`,
          cta: `Click 'Reserve Table' to secure your sensory escape for this weekend!`,
          hashtags: `#handmadecooking #localbistro #kitchenmagic #slowcooked #foodstory`
        },
        'Other': {
          contentTitle: `Day 1 Post: The Truth About Our Industry`,
          contentType: 'Storytelling',
          hook: `I was told this business model was entirely dead in 2026. Here's why I doubled down anyway.`,
          caption: `When I set out to scale ${brand}, standard textbooks said the customer baseline was saturated. But they missed something critical: people don't buy generic features, they buy original human perspective. Here is the raw story of how we launched and why custom trust beats advertising templates.`,
          cta: `Save this post if you're building something contrary to standard advice!`,
          hashtags: `#founderjourney #buildinpublic #alternativemindset #originalwork #strategy`
        }
      };

      setGeneratedTeaser(generators[ind] || generators['Other']);
      setTeaserStatus('completed');
    }, 1500);
  };

  // Admin Passcode unlock helper
  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'admin' || adminPassword === 'pilot123') {
      setIsUnlocked(true);
      setAdminError('');
    } else {
      setAdminError('Incorrect passcode. Use standard development bypass (Type: admin)');
    }
  };

  // Seeding additional mock data
  const seedMoreMetrics = () => {
    const freshMockLeads: WaitlistLead[] = [
      {
        id: `seed-${Date.now()}-1`,
        email: "oliver.web@creativecloud.agency",
        businessName: "Creative Cloud Labs",
        industry: "Marketing Agency",
        targetAudience: "Niche Shopify brands doing $500k ARR needing creative script direction",
        platforms: ["tiktok", "instagram", "youtube"],
        pricingTier: "agency",
        painPoint: "Writing hooks that retain viewers past the initial 3 seconds",
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: `seed-${Date.now()}-2`,
        email: "dr.lisa@dentalsmiles.com",
        businessName: "Smile Design Boutique",
        industry: "Health & Fitness",
        targetAudience: "Busy urban professionals who prioritize premium dental aesthetics",
        platforms: ["instagram"],
        pricingTier: "pro",
        painPoint: "Finding non-boring educational topics that don't sound overly medical",
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString()
      },
      {
        id: `seed-${Date.now()}-3`,
        email: "marcus.fintech@investrise.co",
        businessName: "InvestRise App",
        industry: "SaaS & Software",
        targetAudience: "Gen-Z retail investors trying to understand stock market index strategies",
        platforms: ["tiktok", "twitter", "youtube"],
        pricingTier: "pro",
        painPoint: "Simplifying complex tax and asset allocation theories into 45-second scripts",
        timestamp: new Date(Date.now() - 3600000 * 8).toISOString()
      }
    ];

    setLeads(prev => [...freshMockLeads, ...prev]);
  };

  // Clear leads to reset
  const clearLeads = () => {
    if (confirm("Are you sure you want to reset the waitlist to pre-seeded defaults?")) {
      setLeads(PRE_SEEDED_LEADS);
      localStorage.setItem('contentpilot_waitlist_leads', JSON.stringify(PRE_SEEDED_LEADS));
    }
  };

  // Export Leads simulation to CSV
  const exportToCSV = () => {
    const headers = "ID,Email,Business Name,Industry,Target Audience,Platforms,Pricing Preference,Pain Point,Date Joined\n";
    const rows = leads.map(l => 
      `"${l.id}","${l.email}","${l.businessName.replace(/"/g, '""')}","${l.industry.replace(/"/g, '""')}","${l.targetAudience.replace(/"/g, '""')}","${l.platforms.join(';')}","${l.pricingTier}","${l.painPoint.replace(/"/g, '""')}","${l.timestamp}"`
    ).join("\n");
    
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(headers + rows);
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", `contentpilot_market_validation_leads_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Aggregate Insights stats
  const totalLeads = leads.length;
  
  const platformCounts = leads.reduce((acc, lead) => {
    lead.platforms.forEach(p => {
      acc[p] = (acc[p] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);

  const tierCounts = leads.reduce((acc, lead) => {
    acc[lead.pricingTier] = (acc[lead.pricingTier] || 0) + 1;
    return acc;
  }, { free: 0, pro: 0, agency: 0 } as Record<string, number>);

  const industryCounts = leads.reduce((acc, lead) => {
    acc[lead.industry] = (acc[lead.industry] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topIndustries = (Object.entries(industryCounts) as [string, number][])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen selection:bg-cyan-500 selection:text-slate-900 overflow-x-hidden relative font-sans">
      
      {/* Background Radial Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/15 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] right-[-10%] w-[50%] h-[50%] bg-cyan-600/10 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[20%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full filter blur-[120px] pointer-events-none" />

      {/* Modern High-End Top Navigation Rail */}
      <nav id="nav-rail" className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Sparkles className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <span className="font-bold text-lg md:text-xl text-white tracking-tight flex items-center gap-1.5">
                ContentPilot <span className="text-xs bg-blue-500/10 border border-blue-500/30 text-blue-400 py-0.5 px-2 rounded-full font-mono uppercase tracking-widest font-semibold">AI SaaS</span>
              </span>
              <p className="text-[10px] text-slate-400 font-mono">MVP WORKSPACE • PHASE 3: AUTHENTICATED</p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            {/* Quick validation indicator inside navigation bar */}
            <div className="hidden lg:flex items-center gap-2 bg-slate-900 border border-slate-800 py-1.5 px-3 rounded-lg font-mono text-xs text-slate-300">
              <Database className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>Leads Captured: <strong className="text-emerald-400">{totalLeads}</strong></span>
            </div>

            {/* Authentic Creator Login Session */}
            {authLoading ? (
              <div className="w-5 h-5 border-2 border-slate-800 border-t-blue-550 rounded-full animate-spin" />
            ) : currentUser ? (
              <div className="flex items-center gap-2 md:gap-3 bg-slate-900/50 border border-slate-800 py-1 px-1.5 md:px-2.5 rounded-xl">
                {currentUser.photoURL ? (
                  <img 
                    src={currentUser.photoURL} 
                    alt={currentUser.displayName || 'Creator'} 
                    className="w-7 h-7 rounded-lg border border-blue-500/30"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-xs text-cyan-300 uppercase">
                    {currentUser.email?.charAt(0) || 'U'}
                  </div>
                )}
                <div className="hidden md:block text-left max-w-[120px]">
                  <p className="text-xs font-bold text-white truncate leading-none">{currentUser.displayName || 'Creator'}</p>
                  <p className="text-[9px] text-emerald-400 font-mono flex items-center gap-1 mt-0.5 leading-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online
                  </p>
                </div>
                <button
                  onClick={() => {
                    signOut(auth).catch(err => console.error("Sign Out failed:", err));
                  }}
                  className="text-slate-400 hover:text-white bg-slate-950 border border-slate-800 hover:border-slate-700 py-1 px-2 rounded-lg text-[10px] font-mono cursor-pointer transition-all"
                >
                  Log out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  signInWithPopup(auth, googleProvider).catch((err: any) => {
                    if (err?.code !== 'auth/popup-closed-by-user') {
                      console.error("Sign In failed:", err);
                    }
                  });
                }}
                className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-1.5 px-3 md:px-4 rounded-xl text-xs transition-all shadow-md shadow-blue-500/10 cursor-pointer text-nowrap"
              >
                <Lock className="w-3.5 h-3.5 text-cyan-300" />
                <span>Google Login</span>
              </button>
            )}

            <button
              id="admin-perspective-toggle"
              onClick={() => {
                setIsAdminMode(!isAdminMode);
                if (!isAdminMode) {
                  // Scroll smoothly to admin area
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className={`flex items-center gap-2 py-1.5 px-3.5 rounded-lg text-xs font-semibold tracking-tight transition-all cursor-pointer ${
                isAdminMode 
                  ? 'bg-amber-500/10 border border-amber-500/40 text-amber-300 shadow-md shadow-amber-500/5'
                  : 'bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {isAdminMode ? (
                <>
                  <Unlock className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Founder Hub</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  <span className="hidden sm:inline">Founder Sync</span>
                </>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* MAIN CONTAINER PLATFORM */}
      <main className="max-w-7xl mx-auto px-4 py-8 md:py-16 relative z-10">

        {/* ========================================================= */}
        {/* VIEW A: DESIGNER ADMIN / INSIGHTS DASHBOARD               */}
        {/* ========================================================= */}
        {isAdminMode && (
          <div id="admin-hub-container" className="mb-16 border border-amber-500/30 bg-slate-900/60 rounded-2xl p-6 backdrop-blur-xl relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 p-1.5 bg-amber-500/15 border-b border-l border-amber-500/30 rounded-bl-xl font-mono text-[10px] text-amber-300 uppercase tracking-widest font-bold">
              Founder Mode Active
            </div>

            {/* If password unlocked dashboard */}
            {!isUnlocked ? (
              <div id="admin-login-lock" className="max-w-md mx-auto py-8 text-center">
                <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-6 h-6 text-amber-400 animate-bounce" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Unlock Founder Validation Dashboard</h3>
                <p className="text-sm text-slate-400 mb-6 font-normal">
                  Analyze real-time market responses, industry demand patterns, and user email pain-points instantly.
                </p>

                <form onSubmit={handleAdminAuth} className="space-y-4">
                  <div>
                    <label className="block text-left text-xs font-mono text-slate-400 mb-1.5">Dev Bypass Password (Type: <code className="text-amber-400 font-bold bg-slate-900 px-1 py-0.5 rounded">admin</code>)</label>
                    <input
                      type="password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Enter admin passcode"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400 transition-colors placeholder:text-slate-600"
                    />
                  </div>
                  {adminError && <p className="text-xs text-rose-400 mb-3 text-left flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> {adminError}</p>}
                  
                  <button
                    type="submit"
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-sm tracking-tight transition-all shadow-lg hover:shadow-amber-500/15 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Authenticate Console</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            ) : (
              <div id="admin-analytics" className="space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                  <div>
                    <h3 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                      <BarChart3 className="w-6 h-6 text-amber-400" />
                      ContentPilot AI - Market Validation Insights
                    </h3>
                    <p className="text-sm text-slate-400">
                      Phase 1 analysis on product-market fit, audience segmentation, and monetization viability.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={seedMoreMetrics}
                      className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 py-1.5 px-3 rounded-lg text-xs font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Simulate Leads (+3)</span>
                    </button>
                    
                    <button
                      onClick={exportToCSV}
                      className="flex items-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 py-1.5 px-3 rounded-lg text-xs font-medium text-emerald-300 hover:text-white transition-all cursor-pointer"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Export CSV Leads</span>
                    </button>

                    <button
                      onClick={clearLeads}
                      className="flex items-center gap-1.5 bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 py-1.5 px-3 rounded-lg text-xs font-medium text-rose-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                {/* Quantitative Metric Callouts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                    <span className="text-xs text-slate-400 uppercase font-mono tracking-widest text-slate-500 block mb-1">Total Validated Waitlist</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-white">{totalLeads}</span>
                      <span className="text-xs bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-medium">+100% Organics</span>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                    <span className="text-xs text-slate-400 uppercase font-mono tracking-widest text-slate-500 block mb-1">High Intent Tier (Pro/Agency)</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-cyan-400">
                        {Math.round(((tierCounts.pro + tierCounts.agency) / totalLeads) * 100) || 0}%
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        ({tierCounts.pro + tierCounts.agency} users)
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                    <span className="text-xs text-slate-400 uppercase font-mono tracking-widest text-slate-500 block mb-1">Dominant Channel Target</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-blue-400 capitalize">
                        {(Object.entries(platformCounts) as [string, number][]).sort((a,b) => b[1]-a[1])[0]?.[0] || 'Instagram'}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        ({(Object.entries(platformCounts) as [string, number][]).sort((a,b) => b[1]-a[1])[0]?.[1] || 0} counts)
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                    <span className="text-xs text-slate-400 uppercase font-mono tracking-widest text-slate-500 block mb-1">Potential Monthly MRR</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-emerald-400">
                        ${(tierCounts.pro * 9) + (tierCounts.agency * 29)}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">Estimated Validation</span>
                    </div>
                  </div>
                </div>

                {/* Qualitative Graphical Analytics Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                  {/* Pricing Tiers Preference Bar Chart */}
                  <div className="bg-slate-950/80 border border-slate-800/80 p-5 rounded-xl">
                    <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                      <Tag className="w-4 h-4 text-cyan-400" />
                      Monetization Tier Preference Breakdown
                    </h4>
                    
                    <div className="space-y-4">
                      {/* Agency Tier */}
                      <div>
                        <div className="flex justify-between text-xs font-mono mb-1.5">
                          <span className="text-indigo-300 font-semibold uppercase">Agency Plan ($29/mo)</span>
                          <span className="text-slate-400">{tierCounts.agency} Choice ({Math.round((tierCounts.agency / totalLeads) * 100) || 0}%)</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-800">
                          <div 
                            className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${(tierCounts.agency / totalLeads) * 100 || 0}%` }}
                          />
                        </div>
                      </div>

                      {/* Pro Tier */}
                      <div>
                        <div className="flex justify-between text-xs font-mono mb-1.5">
                          <span className="text-blue-300 font-semibold uppercase">Pro Plan ($9/mo)</span>
                          <span className="text-slate-400">{tierCounts.pro} Choice ({Math.round((tierCounts.pro / totalLeads) * 100) || 0}%)</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-800">
                          <div 
                            className="bg-blue-500 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${(tierCounts.pro / totalLeads) * 100 || 0}%` }}
                          />
                        </div>
                      </div>

                      {/* Free Tier */}
                      <div>
                        <div className="flex justify-between text-xs font-mono mb-1.5">
                          <span className="text-slate-300 font-semibold uppercase">Free Tier (10-Day Calendar)</span>
                          <span className="text-slate-400">{tierCounts.free} Choice ({Math.round((tierCounts.free / totalLeads) * 100) || 0}%)</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-800">
                          <div 
                            className="bg-slate-600 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${(tierCounts.free / totalLeads) * 100 || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Preferred Platform Distribution */}
                  <div className="bg-slate-950/80 border border-slate-800/80 p-5 rounded-xl">
                    <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-blue-400" />
                      Target Channels Under Validation
                    </h4>

                    <div className="grid grid-cols-2 gap-4">
                      {['instagram', 'tiktok', 'linkedin', 'youtube', 'twitter'].map((plat) => {
                        const count = platformCounts[plat] || 0;
                        const percentage = Math.round((count / totalLeads) * 100) || 0;
                        
                        return (
                          <div key={plat} className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {plat === 'instagram' && <Instagram className="w-4 h-4 text-pink-500" />}
                              {plat === 'tiktok' && <span className="font-bold text-xs text-orange-400">TT</span>}
                              {plat === 'linkedin' && <Linkedin className="w-4 h-4 text-blue-500" />}
                              {plat === 'youtube' && <Youtube className="w-4 h-4 text-rose-500" />}
                              {plat === 'twitter' && <Twitter className="w-4 h-4 text-cyan-400" />}
                              <span className="text-xs uppercase font-mono tracking-tight text-slate-300">{plat}</span>
                            </div>
                            <span className="text-xs font-mono font-bold text-white">{percentage}%</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Top industries list */}
                    <div className="mt-4 pt-3 border-t border-slate-900">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 block mb-1.5">Top Demanded Sectors</span>
                      <div className="flex flex-wrap gap-1.5">
                        {topIndustries.map(([sector, count]) => (
                          <span key={sector} className="text-xs bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full text-slate-300">
                            {sector} ({count})
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>

                {/* Physical Validation Survey Lead Ledger */}
                <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Database className="w-4 h-4 text-emerald-400" />
                      Real-Time Captured Validation Registry
                    </h4>
                    <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-md">
                      Current Cohort: {leads.length} Users
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-500 font-mono">
                          <th className="py-2.5 px-3">Date</th>
                          <th className="py-2.5 px-3">Contact Email</th>
                          <th className="py-2.5 px-3">Business / Sector</th>
                          <th className="py-2.5 px-3">Networks</th>
                          <th className="py-2.5 px-3">Tier Intention</th>
                          <th className="py-2.5 px-3">Primary Content Bottleneck</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/60">
                        {leads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-slate-900/40 text-slate-300 transition-colors">
                            <td className="py-3 px-3 font-mono text-slate-500 whitespace-nowrap">
                              {new Date(lead.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit' })}
                            </td>
                            <td className="py-3 px-3 font-semibold text-white select-all">{lead.email}</td>
                            <td className="py-3 px-3">
                              <div className="font-semibold text-slate-200">{lead.businessName}</div>
                              <span className="text-[10px] text-slate-500 uppercase font-mono">{lead.industry}</span>
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex gap-1">
                                {lead.platforms.map(p => (
                                  <span key={p} className="bg-slate-900 border border-slate-800/80 px-1.5 py-0.5 rounded text-[10px] uppercase font-mono text-slate-400">
                                    {p}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold ${
                                lead.pricingTier === 'agency' ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30' :
                                lead.pricingTier === 'pro' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30' :
                                'bg-slate-800 text-slate-400 border border-slate-800'
                              }`}>
                                {lead.pricingTier}
                              </span>
                            </td>
                            <td className="py-3 px-3 italic text-xs text-slate-400 max-w-sm overflow-hidden truncate hover:whitespace-normal" title={lead.painPoint}>
                              "{lead.painPoint}"
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW B: CONVERSION-FOCUS USER LANDING PAGE                */}
        {/* ========================================================= */}
        
        {/* Epic Hero & Call-To-Action Layout */}
        <section className="text-center py-6 md:py-16 max-w-4xl mx-auto">
          {/* Subtle Stage Phase Flag */}
          <div className="inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full py-1 px-3 text-xs text-blue-400 font-semibold mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>Phase 3: Creator Authentication Active</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1] mb-6">
            Plan <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">30 Days of Content</span> <br className="hidden md:block"/> in Less Than 60 Seconds
          </h1>

          <p className="text-base md:text-xl text-slate-350 max-w-2xl mx-auto leading-relaxed mb-8 font-normal">
            Generate personalized content calendars, captions, hooks and hashtags using AI.
          </p>

          {/* Premium Landing Page Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 max-w-md mx-auto">
            <button
              onClick={() => {
                const el = document.getElementById("interest-survey-section");
                if (el) {
                  el.scrollIntoView({ behavior: "smooth", block: "center" });
                }
              }}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-3.5 rounded-xl text-sm md:text-base shadow-lg shadow-blue-500/20 hover:shadow-blue-500/35 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Start Free</span>
              <ArrowRight className="w-4 h-4 text-cyan-300" />
            </button>
            <button
              onClick={() => setIsDemoOpen(true)}
              className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold px-8 py-3.5 rounded-xl text-sm md:text-base hover:text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Watch Demo</span>
            </button>
          </div>

          {/* Core Multi-Step Validator Wizard / Interactive Engagement Widget */}
          <div id="interest-survey-section" className="max-w-xl mx-auto bg-slate-900/50 border border-slate-800/90 rounded-2xl p-6 md:p-8 backdrop-blur-xl shadow-2xl relative">
            <div className="absolute top-[-10px] left-1/2 transform -translate-x-1/2 bg-blue-600 text-white font-mono text-[10px] tracking-widest font-bold uppercase py-1 px-3.5 rounded-full">
              Interactive Waitlist Survey
            </div>

            <AnimatePresence mode="wait">
              {surveyStep === 'intro' && (
                <motion.div
                  key="intro"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6 pt-2"
                >
                  <p className="text-sm text-slate-300 leading-relaxed font-normal">
                    Help us shape ContentPilot AI. Answer 3 quick market validation questions & secure <strong>Priority Access</strong> to the private beta (including a 10-day content calendar trial completely free).
                  </p>

                  <button
                    onClick={() => setSurveyStep('platform')}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl text-sm md:text-base tracking-tight transition-all shadow-lg shadow-blue-500/10 hover:shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Begin Phase 1 Survey</span>
                    <ArrowRight className="w-5 h-5 text-cyan-300" />
                  </button>
                  
                  <div className="flex items-center justify-center gap-6 pt-2 text-[11px] text-slate-500 font-mono">
                    <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> No Credit Card Required</span>
                    <span className="flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" /> Takes 45 Seconds</span>
                  </div>
                </motion.div>
              )}

              {surveyStep === 'platform' && (
                <motion.div
                  key="platform"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  <div className="text-center">
                    <span className="text-[10px] font-mono text-blue-400 font-bold tracking-widest uppercase">Step 1 of 4</span>
                    <h3 className="text-lg font-bold text-white mt-1">Which channels do you prioritize?</h3>
                    <p className="text-xs text-slate-400 mt-1">Select all platforms you create content for</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { id: 'instagram', label: 'Instagram Feed/Reel', icon: Instagram, color: 'text-pink-500' },
                      { id: 'tiktok', label: 'TikTok Video', icon: Sparkles, color: 'text-orange-400' },
                      { id: 'linkedin', label: 'LinkedIn Post/Thread', icon: Linkedin, color: 'text-blue-500' },
                      { id: 'youtube', label: 'YouTube Short/Video', icon: Youtube, color: 'text-rose-500' },
                      { id: 'twitter', label: 'X / Twitter Thread', icon: Twitter, color: 'text-cyan-400' },
                    ].map((plat) => {
                      const isSelected = formData.platforms.includes(plat.id);
                      return (
                        <button
                          key={plat.id}
                          type="button"
                          onClick={() => handlePlatformToggle(plat.id)}
                          className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-blue-600/10 border-blue-500 text-white shadow-md shadow-blue-500/5'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <plat.icon className={`w-4 h-4 ${plat.color}`} />
                            <span className="text-xs font-semibold">{plat.label}</span>
                          </div>
                          {isSelected && <CheckCircle className="w-4 h-4 text-cyan-400" />}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => {
                      if (formData.platforms.length === 0) {
                        alert("Please select at least one social channel to continue.");
                        return;
                      }
                      setSurveyStep('business');
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl text-sm tracking-tight transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Next: Business Niche</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}

              {surveyStep === 'business' && (
                <motion.div
                  key="business"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="text-center">
                    <span className="text-[10px] font-mono text-blue-400 font-bold tracking-widest uppercase">Step 2 of 4</span>
                    <h3 className="text-lg font-bold text-white mt-1">Tell us about your brand/niche</h3>
                    <p className="text-xs text-slate-400 mt-1">This guides the AI content calibration</p>
                  </div>

                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">Company / Creator Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Elevate Boutique Fitness"
                        value={formData.businessName}
                        onChange={(e) => setFormData(prev => ({ ...prev, businessName: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-mono text-slate-400 mb-1">Industry</label>
                        <select
                          value={formData.industry}
                          onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                        >
                          <option value="">Select industry</option>
                          <option value="Health & Fitness">Health & Fitness</option>
                          <option value="SaaS & Software">Software & Tech</option>
                          <option value="Marketing Agency">Marketing Agency</option>
                          <option value="E-Commerce">E-Commerce Niche</option>
                          <option value="Food & Local Biz">Local & Dining</option>
                          <option value="Design & Creative">Design / Creative</option>
                          <option value="Personal Brand">Personal Branding</option>
                          <option value="Other">Other Sector</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-slate-400 mb-1">Target Audience</label>
                        <input
                          type="text"
                          placeholder="e.g. Active moms, busy founders"
                          value={formData.targetAudience}
                          onChange={(e) => setFormData(prev => ({ ...prev, targetAudience: e.target.value }))}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (!formData.businessName || !formData.industry) {
                        alert("Please provide your Business Name and select an Industry.");
                        return;
                      }
                      setSurveyStep('challenges');
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl text-sm tracking-tight transition-all flex items-center justify-center gap-2 cursor-pointer pt-3"
                  >
                    <span>Next: Content Challenges</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}

              {surveyStep === 'challenges' && (
                <motion.div
                  key="challenges"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="text-center">
                    <span className="text-[10px] font-mono text-blue-400 font-bold tracking-widest uppercase">Step 3 of 4</span>
                    <h3 className="text-lg font-bold text-white mt-1">What is your biggest content friction?</h3>
                    <p className="text-xs text-slate-400 mt-1">Which phase of content loops kills your consistency?</p>
                  </div>

                  <div className="space-y-2 text-left">
                    {[
                      "Coming up with unique hook ideas and writing engaging hooks",
                      "Writing compelling post captions and structural copy",
                      "Finding target trending hashtags and high-impact CTAs",
                      "Zero time to map out a complete monthly strategic calendar",
                      "Explaining technical, medical or dense product details simply"
                    ].map((pain) => (
                      <button
                        key={pain}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, painPoint: pain }))}
                        className={`w-full p-3.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                          formData.painPoint === pain 
                            ? 'bg-blue-600/10 border-blue-500 text-white font-medium'
                            : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {pain}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      if (!formData.painPoint) {
                        alert("Kindly select one core challenge to proceed.");
                        return;
                      }
                      setSurveyStep('contact');
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl text-sm tracking-tight transition-all flex items-center justify-center gap-2 cursor-pointer pt-2"
                  >
                    <span>Final Step: Secure Access</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}

              {surveyStep === 'contact' && (
                <motion.div
                  key="contact"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4 text-left"
                >
                  <div className="text-center">
                    <span className="text-[10px] font-mono text-blue-400 font-bold tracking-widest uppercase">Step 4 of 4</span>
                    <h3 className="text-lg font-bold text-white mt-1">Unlock VIP Calendar Priority</h3>
                    <p className="text-xs text-slate-400 mt-1">Enter your email and review your proposed tier</p>
                  </div>

                  <form onSubmit={handleSurveySubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">Your Professional Email</label>
                      <input
                        type="email"
                        required
                        placeholder="you@company.com"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1.5">If we launched tomorrow, which plan fits your scale?</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'free', label: 'Free', price: '10-Day' },
                          { id: 'pro', label: 'Pro', price: '$9/mo' },
                          { id: 'agency', label: 'Agency', price: '$29/mo' }
                        ].map((tier) => (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, pricingTier: tier.id as 'free' | 'pro' | 'agency' }))}
                            className={`p-2.5 rounded-lg border text-center transition-all cursor-pointer ${
                              formData.pricingTier === tier.id 
                                ? 'bg-blue-600/15 border-blue-500 text-white font-bold'
                                : 'bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-350'
                            }`}
                          >
                            <span className="block text-xs uppercase font-mono">{tier.label}</span>
                            <span className="text-[10px] block opacity-80">{tier.price}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-3.5 rounded-xl text-sm tracking-tight transition-all shadow-lg hover:shadow-cyan-500/10 flex items-center justify-center gap-2 cursor-pointer pt-4"
                    >
                      <Send className="w-4 h-4" />
                      <span>Confirm & Register Interest</span>
                    </button>
                  </form>
                </motion.div>
              )}

              {surveyStep === 'completed' && (
                <motion.div
                  key="completed"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-5 py-4 text-center"
                >
                  <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/35 rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-8 h-8 text-emerald-400" />
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-bold text-white">Validation Confirmed!</h3>
                    <p className="text-sm text-slate-400 mt-2">
                      Thank you! Your brand profile and challenges have been successfully integrated into our ContentPilot training pipeline.
                    </p>
                    <p className="text-xs text-blue-400 mt-3 font-medium bg-blue-500/10 border border-blue-500/20 rounded-xl py-2 px-3 inline-block">
                      🎁 Priority Badge Active: Your email is recorded for a free 10-day content calendar token upon Phase 6 launch.
                    </p>
                  </div>

                  {/* Connect and Link Account CTA for Phase 3 */}
                  {!currentUser && (
                    <div className="bg-blue-600/10 border border-blue-500/20 p-4 rounded-xl text-xs space-y-3 mt-4 text-left">
                      <p className="text-slate-300 leading-normal font-sans">
                        <strong>Link your account:</strong> Connect your Google Profile to view your saved brand strategies and manage your premium subscription levels as they launch in later phases.
                      </p>
                      <button
                        onClick={() => {
                          signInWithPopup(auth, googleProvider).catch((err: any) => {
                            if (err?.code !== 'auth/popup-closed-by-user') {
                              console.error("Sign In failed:", err);
                            }
                          });
                        }}
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all shadow-md shadow-blue-500/10 cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Link with Google Account</span>
                      </button>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-900 flex justify-center gap-3">
                    <button
                      onClick={() => {
                        // Reset wizard state
                        setFormData({
                          email: '',
                          businessName: '',
                          industry: '',
                          targetAudience: '',
                          platforms: [],
                          pricingTier: 'pro',
                          painPoint: ''
                        });
                        setSurveyStep('intro');
                      }}
                      className="text-xs bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 py-2 px-4 rounded-xl transition-colors cursor-pointer"
                    >
                      Submit Another Scenario
                    </button>

                    <button
                      onClick={() => {
                        setIsAdminMode(true);
                        setIsUnlocked(true);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-xs bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/30 text-amber-300 py-2 px-4 rounded-xl transition-all cursor-pointer"
                    >
                      Analyze Live Admin Insights
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* ========================================================= */}
        {/* LANDING SECTION: INTERACTIVE BRAND AUDIT TEASER           */}
        {/* ========================================================= */}
        <section id="teaser-demonstration" className="my-16 max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-850 rounded-2xl p-6 md:p-8 relative">
            <div className="absolute top-4 right-4 text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-semibold">
              Live Core Demonstration
            </div>

            <div className="max-w-2xl">
              <h3 className="text-xl md:text-2xl font-bold text-white mb-2 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                Preview What is Coming in Phase 6
              </h3>
              <p className="text-sm text-slate-400 mb-6">
                Type in your brand/company name, select your primary sector, and watch our custom simulation draft your Day-1 social strategy concept immediately!
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end mb-6">
              <div className="md:col-span-5">
                <label className="block text-xs font-mono text-slate-400 mb-1.5">Business Name</label>
                <input
                  type="text"
                  placeholder="e.g. Pasta Tales, Vortex CRM"
                  value={teaserInput}
                  onChange={(e) => setTeaserInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition-colors"
                />
              </div>

              <div className="md:col-span-4">
                <label className="block text-xs font-mono text-slate-400 mb-1.5">Primary Business Sector</label>
                <select
                  value={teaserIndustry}
                  onChange={(e) => setTeaserIndustry(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition-colors"
                >
                  <option value="E-Commerce">E-Commerce</option>
                  <option value="Health & Fitness">Health & Fitness</option>
                  <option value="SaaS & Software">SaaS & Software</option>
                  <option value="Marketing & Creative">Marketing & Creative</option>
                  <option value="Food & Local Biz">Food & Dining</option>
                  <option value="Other">Other Sector</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <button
                  type="button"
                  onClick={runTeaserAnalysis}
                  disabled={!teaserInput || teaserStatus === 'generating'}
                  className="w-full bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-650 font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  {teaserStatus === 'generating' ? 'Calibrating...' : 'Generate Day 1 Concept'}
                </button>
              </div>
            </div>

            {/* Simulated Live Generation Content */}
            <AnimatePresence>
              {teaserStatus === 'generating' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-6 bg-slate-950 border border-slate-900 rounded-xl text-center space-y-3"
                >
                  <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin mx-auto" />
                  <p className="text-xs text-slate-400 font-mono">
                    Scraping business structure context... Aligning hook angles... Formulating ideal CTA...
                  </p>
                </motion.div>
              )}

              {teaserStatus === 'completed' && generatedTeaser && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-950/70 border border-cyan-500/20 rounded-xl p-5 md:p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-900 pb-3 gap-2">
                    <span className="text-xs bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 py-0.5 px-2.5 rounded-full font-mono uppercase tracking-wider font-semibold">
                      Live Output Concept Generated
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      Calibration: {teaserIndustry} Niche
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-1 space-y-3">
                      <div>
                        <span className="text-[10px] uppercase font-mono text-slate-500">Day Niche Focus</span>
                        <p className="text-sm font-bold text-white">{generatedTeaser.contentTitle}</p>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">Content Type</span>
                        <p className="text-xs font-semibold text-cyan-300 capitalize">{generatedTeaser.contentType}</p>
                      </div>
                      <div className="bg-slate-900/40 border border-slate-800 p-2.5 rounded-lg text-[11px] text-slate-400 italic">
                        "This preview represents Phase 6 full strategic generation. Enter your details in waitlist to get continuous updates!"
                      </div>
                    </div>

                    <div className="md:col-span-2 space-y-3 pl-0 md:pl-4 border-t md:border-t-0 md:border-l border-slate-900 pt-3 md:pt-0">
                      <div>
                        <span className="text-[10px] uppercase font-mono text-slate-500">High-Converting Hook</span>
                        <p className="text-xs text-slate-100 font-medium bg-slate-900/50 p-2 rounded-lg border border-slate-800 bg-rose-500/5 text-rose-300">
                          {generatedTeaser.hook}
                        </p>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-mono text-slate-500">Proposed Strategy & Caption</span>
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/30 p-2 rounded-lg">
                          {generatedTeaser.caption}
                        </p>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">Call To Action (CTA)</span>
                        <p className="text-xs text-cyan-400 font-medium">
                          {generatedTeaser.cta}
                        </p>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-mono text-slate-500">Generated Hashtags</span>
                        <p className="text-[11px] text-slate-500 font-mono">
                          {generatedTeaser.hashtags}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* ========================================================= */}
        {/* LANDING SECTION: CORE MARKET BOTTLE-NECKS & HOW WE SOLVE  */}
        {/* ========================================================= */}
        <section id="why-this-matters" className="my-16 max-w-4xl mx-auto space-y-10">
          <div className="text-center">
            <span className="text-[10px] font-mono tracking-widest text-blue-400 font-bold uppercase block mb-1">Our Strategy</span>
            <h3 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              Why Traditional AI Content Tools Fall Flat
            </h3>
            <p className="text-sm text-slate-400 mt-2 max-w-xl mx-auto">
              Generic prompts output bland, repetitive copy. ContentPilot AI scraping technology analyzes your specific business to maintain perfect original depth.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-colors">
              <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center mb-4">
                <Globe className="w-5 h-5 text-blue-400" />
              </div>
              <h4 className="text-base font-bold text-white mb-2">Website Scraping Engine</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Provide your custom storefront URL. Our calibration systems scan your pages, extract raw brand colors, voice tone, and target services to contextualize calendars.
              </p>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-colors">
              <div className="w-10 h-10 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex items-center justify-center mb-4">
                <Sliders className="w-5 h-5 text-cyan-400" />
              </div>
              <h4 className="text-base font-bold text-white mb-2">Infinite Visual Calibration</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tackle custom Instagram Reels structural angles, education carousels, short threads or video scripts matching platforms specifically instead of generic blocks.
              </p>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-colors">
              <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center mb-4">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
              </div>
              <h4 className="text-base font-bold text-white mb-2">Strategic Flow Calibration</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Ensures balanced weekly structures of educational hooks, storytelling segments, organic social proofs, local business updates and promotional calls.
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* LANDING SECTION: VIP PRICING STRUCTURE PREVIEW            */}
        {/* ========================================================= */}
        <section id="pricing-tier-previews" className="my-16 max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <span className="text-[10px] font-mono tracking-widest text-blue-400 font-bold uppercase block mb-1">Proposed SaaS Models</span>
            <h3 className="text-2xl font-extrabold text-white">Three Packages Built to Scale Niche Growth</h3>
            <p className="text-xs text-slate-400 mt-1">Get priority on these planned pricing setups during validation</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            
            {/* Free */}
            <div className="bg-slate-900/30 border border-slate-850 p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-xs uppercase font-mono text-slate-500">Validator Tier</span>
                <h4 className="text-lg font-bold text-white mt-1">Free Sandbox</h4>
                <p className="text-xs text-slate-400 mt-1">Perfect to test core AI structures.</p>
                <div className="my-4 text-2xl font-bold text-white">$0</div>
                <ul className="space-y-2 text-xs text-slate-400 border-t border-slate-900 pt-4">
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> 1 Sandbox Creator Project</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> 10-Day AI Calendar Preview</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> Core Hashtag Generation</li>
                </ul>
              </div>
              <button 
                onClick={() => {
                  setFormData(prev => ({ ...prev, pricingTier: 'free' }));
                  setSurveyStep('contact');
                  window.scrollTo({ top: 350, behavior: 'smooth' });
                }}
                className="w-full bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold py-2 rounded-xl text-xs mt-6 cursor-pointer"
              >
                Choose Free Sandbox
              </button>
            </div>

            {/* Pro Plan (Highlighted as proposed sweet-spot) */}
            <div className="bg-blue-950/20 border-2 border-blue-500/40 p-6 rounded-2xl flex flex-col justify-between relative shadow-xl shadow-blue-500/5">
              <div className="absolute top-0 right-4 transform -translate-y-1/2 bg-blue-600 text-white font-mono text-[9px] font-bold uppercase tracking-widest py-0.5 px-2.5 rounded-full">
                Most Chosen
              </div>
              <div>
                <span className="text-xs uppercase font-mono text-blue-400 font-semibold">Growth Tier</span>
                <h4 className="text-lg font-bold text-white mt-1">Pro Calibration</h4>
                <p className="text-xs text-slate-350 mt-1">For creators & small agencies executing campaigns.</p>
                <div className="my-4 text-2xl font-bold text-white">$9<span className="text-xs text-slate-400 font-normal"> / month</span></div>
                <ul className="space-y-2 text-xs text-slate-300 border-t border-indigo-900/50 pt-4">
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-cyan-400" /> Infinite Niche Projects</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-cyan-400" /> 30-Day Personalized Calendar</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-cyan-400" /> Custom tone calibration</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-cyan-400" /> PDF and Strategy Exports</li>
                </ul>
              </div>
              <button 
                onClick={() => {
                  setFormData(prev => ({ ...prev, pricingTier: 'pro' }));
                  setSurveyStep('contact');
                  window.scrollTo({ top: 350, behavior: 'smooth' });
                }}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-2.5 rounded-xl text-xs mt-6 cursor-pointer"
              >
                Validate Pro Plan ($9)
              </button>
            </div>

            {/* Agency */}
            <div className="bg-slate-900/30 border border-slate-850 p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <span className="text-xs uppercase font-mono text-slate-500">Collaborator Tier</span>
                <h4 className="text-lg font-bold text-white mt-1">Agency Suite</h4>
                <p className="text-xs text-slate-400 mt-1">Perfect for content strategists & visual managers.</p>
                <div className="my-4 text-2xl font-bold text-white">$29<span className="text-xs text-slate-400 font-normal"> / month</span></div>
                <ul className="space-y-2 text-xs text-slate-400 border-t border-slate-900 pt-4">
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> Unlimited Business Accounts</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> Multi-user dashboard seats</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> Raw API Scraping capabilities</li>
                  <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-400" /> Client-ready white-labeled strategy exports</li>
                </ul>
              </div>
              <button 
                onClick={() => {
                  setFormData(prev => ({ ...prev, pricingTier: 'agency' }));
                  setSurveyStep('contact');
                  window.scrollTo({ top: 350, behavior: 'smooth' });
                }}
                className="w-full bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold py-2 rounded-xl text-xs mt-6 cursor-pointer"
              >
                Validate Agency Plan ($29)
              </button>
            </div>

          </div>
        </section>

        {/* ========================================================= */}
        {/* LANDING SECTION: TESTIMONIALS & SOCIAL PROOF              */}
        {/* ========================================================= */}
        <section id="testimonials-section" className="my-16 max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-[10px] font-mono tracking-widest text-blue-400 font-bold uppercase block mb-1">Success Stories</span>
            <h3 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Verified Pilot Creator Endorsements</h3>
            <p className="text-xs text-slate-400 mt-2">See how ContentPilot AI is changing consistency metrics during our private testing</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Sarah Jenkins",
                role: "Founder, Bloom&Co. E-Store",
                quote: "We spent 12 hours every week mapping social posts. ContentPilot generated 30 days of customized ideas in under a minute that actually match our physical boutique inventory.",
                rating: 5,
                tag: "E-Commerce"
              },
              {
                name: "Marcus Vance",
                role: "Creative Director, Velo Agency",
                quote: "Our marketing clients are ultra-niche. The web-scraping calibration perfectly extracted their unique brand voices. Highly recommended for busy, scaling agencies.",
                rating: 5,
                tag: "Agency Owner"
              },
              {
                name: "Dr. Arthur Chen",
                role: "Wellness Creator & Author",
                quote: "Explaining medical or deep topics simply on TikTok is tough. ContentPilot breaks down dense subjects into accessible hook-and-caption templates that boosted my engagement by 40%.",
                rating: 5,
                tag: "Personal Brand"
              }
            ].map((t, index) => (
              <div 
                key={index} 
                id={`testimonial-card-${index}`}
                className="bg-slate-900/30 border border-slate-850 p-6 rounded-2xl flex flex-col justify-between hover:border-slate-800 transition-all group animate-fade-in"
              >
                <div>
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs text-slate-350 leading-relaxed italic mb-4">
                    "{t.quote}"
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-slate-900/80 pt-3 mt-2">
                  <div>
                    <h5 className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">{t.name}</h5>
                    <span className="text-[10px] text-slate-500 font-mono">{t.role}</span>
                  </div>
                  <span className="text-[9px] bg-slate-950 px-2 py-0.5 rounded-full border border-slate-850 text-slate-400 font-mono">
                    {t.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================= */}
        {/* INTERACTIVE FAQ COLLAPSIBLE COMPONENT                     */}
        {/* ========================================================= */}
        <section id="faq-interactive" className="my-16 max-w-2xl mx-auto space-y-6">
          <div className="text-center">
            <h3 className="text-xl md:text-2xl font-bold text-white">Frequently Asked Questions</h3>
            <p className="text-xs text-slate-400 mt-1">Everything you need to verify about Phase 1 Market Validation</p>
          </div>

          <div className="divide-y divide-slate-900 border-t border-b border-slate-900">
            {[
              {
                q: "What is Phase 1 (Market Validation)?",
                a: "Market validation is the process of testing the interest of potential buyers before completing expensive coding pipelines. Creating this landing page and tracking email pain points allows us to customize product features to actual demand before writing final APIs."
              },
              {
                q: "How does ContentPilot AI calibrate the calendar?",
                a: "Unlike generic AI writers, we analyze your storefront URL, extract core offerings, target audience traits, and map them against 8 custom content types (such as behind-the-scenes, educational hooks, promo codes) to structure a perfect cyclic strategy."
              },
              {
                q: "When will subsequent phases (landing, AI calendar, Stripe) launch?",
                a: "Due to our technical roadmap, we validate the tier structure first. Once our target validation count is achieved, we unlock Phase 2 (Landing Page), Phase 4 (Member Dashboard), and Phase 6 (Live Gemini AI Generation)."
              }
            ].map((faq, i) => {
              return (
                <div key={i} className="py-4">
                  <span className="font-semibold text-white text-sm block mb-1.5">{faq.q}</span>
                  <p className="text-xs text-slate-400 leading-relaxed font-normal">{faq.a}</p>
                </div>
              );
            })}
          </div>
        </section>

      </main>

      {/* Modern High-End Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 px-4 py-8 md:px-8 mt-12 text-center text-xs text-slate-500 font-mono">
        <p className="mb-2">© 2026 ContentPilot AI. All rights reserved. Crafted by your Technical Co-Founder.</p>
        <p className="text-[10px] text-slate-600 bg-slate-900/60 inline-block px-3 py-1 rounded-full border border-slate-800">
          Vite • React 19 • Tailwind CSS 4.0 • Framer Motion
        </p>
      </footer>

      {/* ========================================================= */}
      {/* WATCH DEMO POPUP MODAL SIMULATOR: PHASE 2 CORE FEATURE    */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isDemoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            id="watch-demo-modal"
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-slate-900/95 border border-slate-800 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl my-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Window Header */}
              <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-xs font-mono rgb-text text-slate-400 font-semibold px-2 py-0.5 bg-slate-900 rounded border border-slate-800">
                    contentpilot-ai-v2.exe
                  </span>
                </div>
                <button
                  onClick={() => setIsDemoOpen(false)}
                  className="text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 p-1.5 rounded-lg border border-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 md:p-8 space-y-6">
                {/* Active Loading Pipelines */}
                {(demoStatus === 'scraping' || demoStatus === 'analyzing') && (
                  <div className="py-12 flex flex-col items-center justify-center text-center space-y-6 max-w-lg mx-auto">
                    <div className="relative w-16 h-16">
                      <div className="absolute inset-0 rounded-full border-2 border-cyan-500/10" />
                      <div className="absolute inset-0 rounded-full border-t-2 border-cyan-400 animate-spin" />
                      <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-cyan-400 animate-pulse" />
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-lg font-bold text-white tracking-tight">
                        {demoStatus === 'scraping' ? "Scraping Brand Storefront Parameters..." : "Parsing Semantic Audience Persona..."}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed font-mono">
                        Target URL: <span className="text-cyan-400 font-semibold">https://bloomandco.com</span> • Simulating 60-second strategy build
                      </p>
                    </div>

                    {/* Progress Indicator */}
                    <div className="w-full space-y-1.5 font-mono">
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Calibration Progress</span>
                        <span>{demoProgress}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-850 p-[1px]">
                        <div 
                          className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-100"
                          style={{ width: `${demoProgress}%` }}
                        />
                      </div>
                    </div>

                    {/* Terminal Code Log outputs */}
                    <div className="w-full bg-slate-950 border border-slate-850 rounded-xl p-4 text-left font-mono text-[10px] text-slate-400 leading-relaxed h-32 overflow-y-auto space-y-1.5">
                      <p className="text-cyan-400/90 font-semibold">&gt; node init-calibrator.js --target="bloomandco"</p>
                      <p className="text-slate-500">[SYSTEM] Launching sandboxed headless browser context...</p>
                      {demoProgress >= 15 && <p className="text-slate-350">[SCRAPE] Read 4 internal page assets. Metadata tags aligned.</p>}
                      {demoProgress >= 30 && <p className="text-slate-350">[SCRAPE] Core Industry detected: E-Commerce & Organic Goods</p>}
                      {demoProgress >= 40 && <p className="text-blue-400 font-semibold">[PROMPT] Injecting system archetype: Modern, high-value visual narrative...</p>}
                      {demoProgress >= 60 && <p className="text-amber-400">[AI-MODEL] Instantiating Gemini model endpoint connection established...</p>}
                      {demoProgress >= 80 && <p className="text-slate-350">[AI-MODEL] 7 Custom strategic cyclic posts formulated with hooks & CTAs.</p>}
                      {demoProgress >= 95 && <p className="text-emerald-400 font-semibold">[SYSTEM] Success! Serializing Day 1-30 dashboard coordinates...</p>}
                    </div>
                  </div>
                )}

                {/* Calibration Completed - Render Full Calendar Preview */}
                {demoStatus === 'completed' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          <h4 className="text-lg font-bold text-white tracking-tight">Active contentpilot-v2 Simulation Outputs</h4>
                        </div>
                        <p className="text-xs text-slate-400">
                          Custom Social Architecture aligned for <span className="text-cyan-300 font-semibold">Bloom&Co Storefront</span>
                        </p>
                      </div>

                      {/* Display View Tabs */}
                      <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 self-start sm:self-auto text-xs font-mono p-1">
                        <button
                          onClick={() => setActiveDemoTab('calendar')}
                          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                            activeDemoTab === 'calendar' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          7-Day Grid Matrix
                        </button>
                        <button
                          onClick={() => setActiveDemoTab('post-preview')}
                          className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                            activeDemoTab === 'post-preview' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          Raw Card Inspector
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      {/* Left: 7-Day interactive list */}
                      <div className="lg:col-span-4 space-y-2">
                        <span className="text-[10px] font-mono uppercase text-slate-500 font-bold tracking-wider block">7-Day Strategy Cycle</span>
                        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                          {MOCK_DEMO_DAYS.map((day) => {
                            const isSelected = selectedDemoDay === day.day;
                            const IconComp = day.icon;
                            return (
                              <button
                                key={day.day}
                                onClick={() => {
                                  setSelectedDemoDay(day.day);
                                  setActiveDemoTab('post-preview');
                                }}
                                className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                  isSelected 
                                    ? 'bg-blue-600/15 border-blue-500/80 text-white shadow-lg shadow-blue-500/5' 
                                    : 'bg-slate-950/50 border-slate-850 hover:border-slate-800 text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${day.color}`}>
                                    <IconComp className="w-4 h-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-white truncate">{day.title}</p>
                                    <p className="text-[10px] font-mono text-slate-500 capitalize">{day.platform}</p>
                                  </div>
                                </div>
                                <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Right: Tab content region */}
                      <div className="lg:col-span-8 bg-slate-950/40 border border-slate-800/80 rounded-2xl p-5 md:p-6 space-y-5">
                        {activeDemoTab === 'calendar' ? (
                          <div className="space-y-4">
                            <span className="text-[10px] font-mono uppercase text-slate-500 font-bold tracking-wider block">Weekly Strategy Distribution</span>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {MOCK_DEMO_DAYS.map((day) => {
                                const IconComp = day.icon;
                                return (
                                  <div 
                                    key={day.day}
                                    onClick={() => {
                                      setSelectedDemoDay(day.day);
                                      setActiveDemoTab('post-preview');
                                    }}
                                    className="bg-slate-950 border border-slate-850 p-3.5 rounded-xl hover:border-slate-700 transition-colors cursor-pointer text-left space-y-2.5 h-32 flex flex-col justify-between"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="text-[10px] font-mono text-slate-500 font-bold">DAY {day.day}</span>
                                      <div className={`p-1 rounded-md ${day.color}`}>
                                        <IconComp className="w-3.5 h-3.5" />
                                      </div>
                                    </div>
                                    <p className="text-[11px] font-bold text-slate-200 leading-snug line-clamp-2">{day.title.replace(/^\d\.\s/, '')}</p>
                                    <span className="text-[9px] text-cyan-400 font-mono uppercase font-semibold">{day.platform}</span>
                                  </div>
                                );
                              })}
                              
                              <div className="bg-slate-900/10 border border-dashed border-slate-800 p-3.5 rounded-xl flex flex-col items-center justify-center text-center text-xs text-slate-500 space-y-1 h-32">
                                <Plus className="w-4 h-4 text-slate-600" />
                                <span className="font-mono text-[9px] text-slate-600">DAYS 8-30 LOCKED</span>
                              </div>
                            </div>
                            <div className="p-3 bg-blue-500/5 border border-blue-500/15 rounded-xl text-[11px] text-slate-400 font-normal leading-relaxed">
                              💡 <strong>Calendar Logic:</strong> The strategic block alternates between value hooks (Storytelling, Pitfalls), socialproof insights, dynamic interactive CTA cards, and direct promotions to ensure absolute conversion stability instead of boring follower exhaustion.
                            </div>
                          </div>
                        ) : (
                          // Post Preview Inspector
                          <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
                              <div>
                                <span className="text-[10px] font-mono uppercase text-slate-500 font-bold tracking-wider block">Post Inspector</span>
                                <h5 className="text-sm font-bold text-white">
                                  {MOCK_DEMO_DAYS[selectedDemoDay - 1].title}
                                </h5>
                              </div>
                              <span className="text-xs bg-blue-600/15 border border-blue-500/35 text-blue-300 py-0.5 px-2.5 rounded-full capitalize font-mono">
                                {MOCK_DEMO_DAYS[selectedDemoDay - 1].platform}
                              </span>
                            </div>

                            <div className="space-y-3">
                              <div className="space-y-1">
                                <span className="text-[10px] font-mono text-slate-500 font-semibold block">THE HOOK</span>
                                <div className="p-3 bg-rose-500/5 border border-rose-500/15 rounded-xl text-xs text-rose-300 font-medium">
                                  "{MOCK_DEMO_DAYS[selectedDemoDay - 1].hook}"
                                </div>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[10px] font-mono text-slate-500 font-semibold block">PROPOSED CAPTION COPY</span>
                                <div className="p-3 bg-slate-950 rounded-xl text-xs text-slate-300 leading-relaxed font-normal">
                                  {MOCK_DEMO_DAYS[selectedDemoDay - 1].caption}
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                                <div className="space-y-1">
                                  <span className="text-[10px] font-mono text-slate-500 font-semibold block">CALL TO ACTION</span>
                                  <div className="p-2.5 bg-slate-950 rounded-xl text-xs text-cyan-300 font-medium border border-cyan-500/10">
                                    {MOCK_DEMO_DAYS[selectedDemoDay - 1].cta}
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <span className="text-[10px] font-mono text-slate-500 font-semibold block">AI HASHTAG CLUSTERS</span>
                                  <div className="p-2.5 bg-slate-950 rounded-xl text-xs text-slate-400 font-mono">
                                    {MOCK_DEMO_DAYS[selectedDemoDay - 1].hashtags}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footer conversion drive inside modal */}
                    <div className="border-t border-slate-800 pt-6 mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-950/20 p-4 rounded-xl border border-slate-850">
                      <div>
                        <h5 className="text-xs font-bold text-white">Unlock personalized campaign outputs</h5>
                        <p className="text-[11px] text-slate-400 mt-0.5">Register your business, scrape your site, and prepare Day 1-30 instantly.</p>
                      </div>
                      <button
                        onClick={() => {
                          setIsDemoOpen(false);
                          const el = document.getElementById("interest-survey-section");
                          if (el) {
                            el.scrollIntoView({ behavior: "smooth", block: "center" });
                          }
                        }}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                        <span>Calibrate My Brand Free</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
