import React from 'react';
import { UnifiedAuthScreen } from '@/features/auth/components/UnifiedAuthScreen';

export default function WelcomeScreen() {
  return <UnifiedAuthScreen initialMode="welcome" playIntroSplash />;
}
