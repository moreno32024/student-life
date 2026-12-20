import React from 'react';
import { UnifiedAuthScreen } from '@/features/auth/components/UnifiedAuthScreen';

export default function LoginScreen() {
  return <UnifiedAuthScreen initialMode="login" playIntroSplash={false} />;
}
