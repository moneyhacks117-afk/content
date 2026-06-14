export interface WaitlistLead {
  id: string;
  email: string;
  businessName: string;
  industry: string;
  targetAudience: string;
  platforms: string[];
  pricingTier: 'free' | 'pro' | 'agency';
  painPoint: string;
  timestamp: string;
}

export type SurveyStep = 'intro' | 'business' | 'challenges' | 'platforms' | 'completion';
